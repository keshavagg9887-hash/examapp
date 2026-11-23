# Manual Render setup

The PostgreSQL database and its data are already on Render. Create the API and two frontend static sites manually from the dashboard; do not use **New > Blueprint**.

## API web service

Create **New > Web Service**, connect the GitHub repository and select the branch containing this code. Set:

- Root Directory: `server`
- Runtime: Node
- Build Command: `npm ci`
- Start Command: `npm start`
- Plan: Free
- Region: same region as the Render database
- Health Check Path: `/api/health`

Add the values in `server/.env.example` to the service's Environment settings. Set `DATABASE_URL` to the database's **Internal Database URL**. Keep `RUN_MIGRATIONS=true`; because the database has already been restored, startup will apply the app's migrations and record them. Render supplies `PORT` automatically.

## Static sites

Create two **Static Sites** from the same repository and branch.

Teacher site:

- Root Directory: `frontend/teacher-portal`
- Build Command: `npm ci && npm run build`
- Publish Directory: `dist`
- Plan: Free
- Environment: `NODE_VERSION=22.14.0`, `VITE_API_URL=https://server-65nj.onrender.com`

Student site:

- Root Directory: `frontend/student-portal`
- Build Command: `npm ci && npm run build`
- Publish Directory: `dist`
- Plan: Free
- Environment: `NODE_VERSION=22.14.0`, `VITE_API_URL=https://server-65nj.onrender.com`

The `VITE_API_URL` value is embedded at build time, so redeploy each static site after setting or changing it.

For both static sites, add a rewrite in **Settings > Redirects/Rewrites**:

- Source: `/*`
- Destination: `/index.html`
- Action: Rewrite

Render's dashboard supports these rewrite rules for client-side routed apps. See [Static Site Redirects and Rewrites](https://render.com/docs/redirects-rewrites).

## Environment values for the URLs provided

In the API service, set:

```env
NODE_ENV=production
NODE_VERSION=22.14.0
RUN_MIGRATIONS=true
DATABASE_URL=PASTE_RENDER_INTERNAL_DATABASE_URL_HERE
SESSION_SECRET=REPLACE_WITH_A_LONG_RANDOM_SECRET
ALLOWED_ORIGINS=https://student-nsk2.onrender.com,https://examapp-oeqz.onrender.com
STUDENT_PORTAL_URL=https://student-nsk2.onrender.com
DB_POOL_MAX=10
```

In both static site services, set `NODE_VERSION=22.14.0` and `VITE_API_URL=https://server-65nj.onrender.com`. Set environment values in the Render Dashboard; `.env` files in this repository are examples for copying and must not be committed with secrets.

## Verify

After the API deploys, check `https://server-65nj.onrender.com/api/health`. Check API logs for migration messages, then open `https://examapp-oeqz.onrender.com`, sign in, publish or open an exam, and test its student link at `https://student-nsk2.onrender.com`.

Free Render web services can spin down while idle. Free Postgres expires after 30 days and has a 1 GB limit, so retain a separate database backup and monitor the expiry. See [Render free plan limits](https://render.com/docs/free).
