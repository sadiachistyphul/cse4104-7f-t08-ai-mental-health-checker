const fs = require('fs');
const path = require('path');
const BASE = 'http://localhost:5000/api/v1';
const email = `apitest${Date.now()}@example.com`;
const password = `Test${Date.now()}a`;
const newPassword = `New${Date.now()}b`;
const lines = [];
let token, passed = 0, failed = 0;

async function test(name, method, url, expected, body, check, auth = true) {
  let status = 'no response', json = {}, ok = false;
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (auth && token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(BASE + url, { method, headers, body: body && JSON.stringify(body) });
    status = res.status;
    json = await res.json();
    ok = status === expected && (!check || Boolean(check(json.data || json)));
  } catch (e) { ok = false; }
  ok ? passed++ : failed++;
  const line = `${ok ? 'PASS' : 'FAIL'} | ${name} | ${method} ${url.replace(/[a-f0-9]{24}/g, ':id')} | expected ${expected}, got ${status}`;
  lines.push(line);
  console.log(line);
  return json.data || {};
}

(async () => {
  const user = { name: 'API Test', email, password, consentAccepted: true };
  await test('Health check', 'GET', '/health', 200);
  await test('Register', 'POST', '/auth/register', 201, user);
  await test('Duplicate email rejected', 'POST', '/auth/register', 409, user);
  await test('Weak password rejected', 'POST', '/auth/register', 400, { ...user, email: 'w' + email, password: 'abc' });
  await test('Consent required', 'POST', '/auth/register', 400, { ...user, email: 'c' + email, consentAccepted: false });
  await test('Wrong password rejected', 'POST', '/auth/login', 401, { email, password: 'Wrong12345' });
  token = (await test('Login', 'POST', '/auth/login', 200, { email, password }, (d) => d.token)).token;
  await test('No token blocked', 'GET', '/users/me', 401, undefined, null, false);
  await test('Get profile', 'GET', '/users/me', 200, undefined, (d) => d.user.email === email);
  await test('Update name', 'PUT', '/users/me', 200, { name: 'API Tester' });
  await test('Wrong current password', 'PUT', '/users/me/password', 400, { currentPassword: 'Wrong12345', newPassword });
  await test('Change password', 'PUT', '/users/me/password', 200, { currentPassword: password, newPassword });

  const list = (await test('List questionnaires', 'GET', '/questionnaires', 200, undefined, (d) => d.questionnaires.length >= 2)).questionnaires || [];
  for (const q of list) {
    const d = await test(`Get ${q.code}`, 'GET', `/questionnaires/${q.id}`, 200, undefined, (x) => x.questions.length === q.questionCount);
    const answers = (v) => (d.questions || []).map((x) => ({ questionId: x.id, value: v }));
    const send = (a) => ({ questionnaireId: q.id, answers: a });
    const a = await test(`${q.code} all zero scores 0`, 'POST', '/assessments', 201, send(answers(0)), (x) => x.assessment.totalScore === 0 && !x.crisis.triggered);
    await test(`${q.code} all three scores maximum`, 'POST', '/assessments', 201, send(answers(3)), (x) => x.assessment.totalScore === q.maxScore);
    await test(`${q.code} missing answers rejected`, 'POST', '/assessments', 400, send(answers(0).slice(1)));
    if (/PHQ/i.test(q.code)) {
      const one = (d.questions || []).map((x) => ({ questionId: x.id, value: x.orderNo === 9 ? 1 : 0 }));
      await test('PHQ-9 item 9 triggers crisis message', 'POST', '/assessments', 201, send(one), (x) => x.crisis.triggered);
    }
    if (a.assessment) await test(`${q.code} get result`, 'GET', `/assessments/${a.assessment.id}`, 200);
  }
  await test('Assessment history', 'GET', '/assessments', 200, undefined, (d) => d.assessments.length > 0);

  const mood = { moodLevel: 3, stressLevel: 2, sleepHours: 7, reflectionText: 'API test entry' };
  const m = await test('Create mood', 'POST', '/moods', 201, mood, (d) => !d.crisis.triggered);
  const id = m.entry && m.entry.id;
  await test('Invalid mood rejected', 'POST', '/moods', 400, { ...mood, moodLevel: 9 });
  await test('List moods', 'GET', '/moods', 200, undefined, (d) => d.count > 0);
  await test('Get mood', 'GET', `/moods/${id}`, 200);
  await test('Update mood', 'PUT', `/moods/${id}`, 200, { moodLevel: 4 }, (d) => d.entry.moodLevel === 4);
  await test('Crisis phrase triggers message', 'PUT', `/moods/${id}`, 200, { reflectionText: 'test: want to die' }, (d) => d.crisis.triggered);
  await test('Delete mood', 'DELETE', `/moods/${id}`, 200);
  await test('Deleted mood not found', 'GET', `/moods/${id}`, 404);

  const w = await test('List wellness', 'GET', '/wellness-resources', 200, undefined, (d) => d.count > 0);
  if (w.resources) await test('Get wellness item', 'GET', `/wellness-resources/${w.resources[0].id}`, 200);
  await test('Unknown category rejected', 'GET', '/wellness-resources?category=xyz', 400);
  await test('Crisis contacts', 'GET', '/crisis-contacts', 200, undefined, (d) => d.contacts.length > 0);
  for (const u of ['/admin/users', '/admin/stats', '/admin/logs']) await test('Normal user blocked from admin', 'GET', u, 403);
  await test('Unknown route', 'GET', '/nothing', 404);
  await test('Logout', 'POST', '/auth/logout', 200);
  await test('Delete needs correct password', 'DELETE', '/users/me', 400, { password: 'Wrong12345' });
  await test('Delete account and data', 'DELETE', '/users/me', 200, { password: newPassword });
  await test('Deleted user cannot log in', 'POST', '/auth/login', 401, { email, password: newPassword });

  const summary = `Total ${passed + failed} | Passed ${passed} | Failed ${failed}`;
  console.log(summary);
  fs.writeFileSync(path.join(__dirname, '../../documentation/backend-test-results.txt'), [...lines, summary].join('\n'));
})();
