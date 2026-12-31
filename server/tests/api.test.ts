import assert from 'node:assert/strict';
import { after, test } from 'node:test';

process.env.START_DATE = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
const { app } = await import('../src/app.js');
const { db } = await import('../src/db.js');
const server = app.listen(0);
const base = `http://localhost:${(server.address() as { port: number }).port}/api`;
const username = `test_${Date.now()}`;

const call = async (method: string, path: string, body?: object, token = '') => {
  const res = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: body && JSON.stringify(body) });
  return { status: res.status, body: await res.json() };
};

after(async () => {
  await db('users').where({ username }).del();
  await db.destroy();
  server.close();
});

test('register, log today, read from a second login, block backfill', async () => {
  const account = { username, password: 'password123', mode: 'custom' };
  const reg = await call('POST', '/auth/register', account);
  assert.equal(reg.status, 201);
  assert.equal((await call('POST', '/auth/register', account)).status, 409);
  const date = process.env.START_DATE!;
  assert.equal((await call('PUT', '/entries/today', { date, amount: 25, physicalConfirmed: true }, reg.body.token)).status, 200);
  assert.equal((await call('PUT', '/entries/today', { date, amount: 40, physicalConfirmed: true }, reg.body.token)).status, 409);
  assert.equal((await call('PUT', '/entries/today', { date: '2000-01-01', amount: 1 }, reg.body.token)).status, 422);
  const login = await call('POST', '/auth/login', account);
  assert.equal((await call('GET', '/me', undefined, login.body.token)).body.data.entries[date].amount, 25);
  await call('POST', '/auth/logout', {}, login.body.token);
  assert.equal((await call('GET', '/me', undefined, login.body.token)).status, 401);
});
