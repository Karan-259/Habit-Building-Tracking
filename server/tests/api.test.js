import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { ensureDemoUserSeeded } from '../src/utils/seedDemo.js';
import { addDays, formatDateKey } from '../src/utils/habitEngine.js';

let server;
let baseUrl;

test.before(async () => {
  await connectDB();
  await ensureDemoUserSeeded();
  const app = createApp();
  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
});

async function api(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
}

test('health and catalog endpoints return expected payloads', async () => {
  const health = await api('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.ok, true);

  const catalog = await api('/api/catalog');
  assert.equal(catalog.status, 200);
  assert.ok(catalog.data.templates.length >= 6);
});

test('demo login exposes seeded habits, streaks, badges, and reports', async () => {
  const demo = await api('/api/auth/demo', { method: 'POST' });
  assert.equal(demo.status, 200);
  assert.ok(demo.data.token);
  assert.equal(demo.data.user.name, 'Maya Lin');

  const habits = await api('/api/habits', { token: demo.data.token });
  assert.equal(habits.status, 200);
  assert.ok(habits.data.habits.length >= 6);
  assert.ok(habits.data.summary.longestStreak >= 14);
  assert.ok(habits.data.summary.unlockedBadgesCount >= 4);

  const overview = await api('/api/reports/overview', { token: demo.data.token });
  assert.equal(overview.status, 200);
  assert.equal(overview.data.trend7.length, 7);
  assert.equal(overview.data.trend28.length, 28);

  const weekly = await api('/api/reports/period?type=weekly', { token: demo.data.token });
  assert.equal(weekly.status, 200);
  assert.equal(weekly.data.dailySeries.length, 7);

  const monthly = await api('/api/reports/period?type=monthly', { token: demo.data.token });
  assert.equal(monthly.status, 200);
  assert.ok(monthly.data.dailySeries.length >= 28);
});

test('user registration, habit CRUD, streak computation, and badge unlocking', async () => {
  const reg = await api('/api/auth/register', {
    method: 'POST',
    body: {
      name: 'Alex Rivera',
      email: 'alex@example.com',
      password: 'password123',
      avatarEmoji: '🐼',
    },
  });
  assert.equal(reg.status, 201);
  const token = reg.data.token;

  const created = await api('/api/habits', {
    method: 'POST',
    token,
    body: {
      title: 'Morning Stretch',
      category: 'Fitness',
      icon: '🤸',
      color: 'mint',
      goalFrequency: 'daily',
      targetCount: 1,
      unit: 'session',
    },
  });
  assert.equal(created.status, 201);
  const habitId = created.data.habit._id;

  const today = formatDateKey();
  await api(`/api/habits/${habitId}/checkin`, {
    method: 'POST',
    token,
    body: { dateKey: addDays(today, -2), today, action: 'toggle' },
  });
  await api(`/api/habits/${habitId}/checkin`, {
    method: 'POST',
    token,
    body: { dateKey: addDays(today, -1), today, action: 'toggle' },
  });
  const third = await api(`/api/habits/${habitId}/checkin`, {
    method: 'POST',
    token,
    body: { dateKey: today, today, action: 'toggle' },
  });

  assert.equal(third.status, 200);
  const updatedHabit = third.data.habits.find((h) => h._id === habitId);
  assert.equal(updatedHabit.stats.currentStreak, 3);
  assert.equal(updatedHabit.stats.bestStreak, 3);
  assert.ok(third.data.badges.find((b) => b.id === 'three-day-spark')?.unlocked);
  assert.ok(third.data.badges.find((b) => b.id === 'perfect-day')?.unlocked);
});

test('individual user login with saved email and password isolates per-user data', async () => {
  const regA = await api('/api/auth/register', {
    method: 'POST',
    body: { name: 'User One', email: 'user1@test.com', password: 'secret123' },
  });
  assert.equal(regA.status, 201);

  const regB = await api('/api/auth/register', {
    method: 'POST',
    body: { name: 'User Two', email: 'user2@test.com', password: 'password456' },
  });
  assert.equal(regB.status, 201);

  await api('/api/habits', {
    method: 'POST',
    token: regA.data.token,
    body: { title: 'User One Reading', goalFrequency: 'daily', targetCount: 1 },
  });

  await api('/api/habits', {
    method: 'POST',
    token: regB.data.token,
    body: { title: 'User Two Running', goalFrequency: 'weekly', targetCount: 3 },
  });

  const badLogin = await api('/api/auth/login', {
    method: 'POST',
    body: { email: 'user1@test.com', password: 'wrongpassword' },
  });
  assert.equal(badLogin.status, 401);

  const loginA = await api('/api/auth/login', {
    method: 'POST',
    body: { email: 'user1@test.com', password: 'secret123' },
  });
  assert.equal(loginA.status, 200);
  const habitsA = await api('/api/habits', { token: loginA.data.token });
  assert.equal(habitsA.data.habits.length, 1);
  assert.equal(habitsA.data.habits[0].title, 'User One Reading');

  const loginB = await api('/api/auth/login', {
    method: 'POST',
    body: { email: 'user2@test.com', password: 'password456' },
  });
  assert.equal(loginB.status, 200);
  const habitsB = await api('/api/habits', { token: loginB.data.token });
  assert.equal(habitsB.data.habits.length, 1);
  assert.equal(habitsB.data.habits[0].title, 'User Two Running');
});
