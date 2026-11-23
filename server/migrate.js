import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import pool from './conn.js';

const migrationsDir = fileURLToPath(new URL('./migrations/', import.meta.url));

try {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS public.schema_migrations (
      name TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const migrations = (await readdir(migrationsDir))
    .filter((name) => /^\d+_.+\.sql$/.test(name))
    .sort();

  for (const name of migrations) {
    const alreadyApplied = await pool.query(
      'SELECT 1 FROM public.schema_migrations WHERE name = $1', [name]
    );
    if (alreadyApplied.rowCount) continue;

    const sql = await readFile(path.join(migrationsDir, name), 'utf8');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('INSERT INTO public.schema_migrations (name) VALUES ($1)', [name]);
      await client.query('COMMIT');
      console.log(`[migrations] Applied ${name}`);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
} catch (error) {
  console.error('[migrations] Failed:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
