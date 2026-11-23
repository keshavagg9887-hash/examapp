import http from 'k6/http';
import { check } from 'k6';
const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';
export default function () {
const joinCode = __ENV.JOIN_CODE;
if (!joinCode) {
  throw new Error('Set JOIN_CODE to the code from the published exam URL');
}
const response = http.get(`${BASE_URL}/api/student/exams/${joinCode}`);
check(response, {
  'published exam lookup returns 200': (r) => r.status === 200,
  'response contains the exam': (r) => Boolean(r.json('exam.title')),
});
}
