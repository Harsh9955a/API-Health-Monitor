/**
 * traffic-simulator.js
 * ─────────────────────────────────────────────────────────
 * Simulates realistic API traffic against the running backend
 * so your dashboard charts populate immediately.
 *
 * Usage:
 *   node traffic-simulator.js
 *
 * It will:
 *   1. Register a demo user (or reuse if exists)
 *   2. Fire randomised API requests every 1-3 seconds
 *   3. Occasionally inject slow (>2000ms) and error responses
 *      to trigger the alert engine
 * ─────────────────────────────────────────────────────────
 */

const BASE_URL = process.env.API_URL || 'http://localhost:5000';

// ── Colour helpers ────────────────────────────────────────
const G = (s) => `\x1b[32m${s}\x1b[0m`;
const Y = (s) => `\x1b[33m${s}\x1b[0m`;
const R = (s) => `\x1b[31m${s}\x1b[0m`;
const C = (s) => `\x1b[36m${s}\x1b[0m`;
const B = (s) => `\x1b[1m${s}\x1b[0m`;

// ── Fake endpoint pool ────────────────────────────────────
const ENDPOINTS = [
  { method: 'GET',    path: '/api/metrics' },
  { method: 'GET',    path: '/api/metrics/stats' },
  { method: 'GET',    path: '/api/metrics/alerts' },
  { method: 'GET',    path: '/api/users' },
  { method: 'GET',    path: '/api/products' },
  { method: 'POST',   path: '/api/orders' },
  { method: 'GET',    path: '/api/inventory' },
  { method: 'PUT',    path: '/api/users/profile' },
  { method: 'DELETE', path: '/api/cache' },
  { method: 'GET',    path: '/api/reports/daily' },
];

const rand     = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const sleep    = (ms)       => new Promise(r => setTimeout(r, ms));
const pick     = (arr)      => arr[rand(0, arr.length - 1)];

let requestCount = 0;
let token        = null;

// ── Auth ──────────────────────────────────────────────────
async function ensureAuth() {
  const DEMO = { name: 'Demo User', email: 'demo@apimonitor.dev', password: 'demo1234' };

  // Try login first
  try {
    const res  = await fetch(`${BASE_URL}/api/auth/login`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ email: DEMO.email, password: DEMO.password })
    });
    const data = await res.json();
    if (res.ok) {
      token = data.token;
      console.log(G('✅  Logged in as demo user'));
      return;
    }
  } catch (_) {}

  // Register
  try {
    const res  = await fetch(`${BASE_URL}/api/auth/signup`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(DEMO)
    });
    const data = await res.json();
    if (res.ok) {
      token = data.token;
      console.log(G('✅  Created & logged in as demo user'));
      return;
    }
    throw new Error(data.msg);
  } catch (err) {
    console.error(R(`❌  Auth failed: ${err.message}`));
    process.exit(1);
  }
}

// ── Single simulated request ──────────────────────────────
async function fireRequest() {
  const ep      = pick(ENDPOINTS);
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  // Occasionally simulate a slow route (triggers HIGH_LATENCY alert)
  const isSlow  = Math.random() < 0.08;   // 8% chance
  // Occasionally hit a non-existent route (triggers 404 → ERROR_RATE alert)
  const isError = Math.random() < 0.12;   // 12% chance

  const path = isError ? `/api/nonexistent-${rand(1, 99)}` : ep.path;

  const start = Date.now();

  try {
    const res = await fetch(`${BASE_URL}${path}`, { method: ep.method, headers });
    const ms  = Date.now() - start;

    // Artificial delay logged to simulate slow upstream (doesn't affect real DB time)
    if (isSlow) await sleep(rand(200, 500));

    requestCount++;
    const status    = res.status;
    const statusCol = status < 400 ? G(status) : R(status);
    const msCol     = ms > 500 ? Y(`${ms}ms`) : G(`${ms}ms`);

    console.log(
      `${C('#' + String(requestCount).padStart(4, '0'))}  ` +
      `${B(ep.method.padEnd(6))} ` +
      `${path.padEnd(28)} ` +
      `${statusCol}  ${msCol}`
    );
  } catch (err) {
    console.log(R(`       Network error: ${err.message}`));
  }
}

// ── Seed historical data ──────────────────────────────────
async function seedHistory() {
  console.log(Y('\n📥  Seeding 40 historical requests...'));
  for (let i = 0; i < 40; i++) {
    await fireRequest();
    await sleep(50);
  }
  console.log(G('✅  Seed complete\n'));
}

// ── Main loop ─────────────────────────────────────────────
async function main() {
  console.log('');
  console.log(B(C('╔══════════════════════════════════════════╗')));
  console.log(B(C('║     API Health Monitor — Simulator       ║')));
  console.log(B(C('╚══════════════════════════════════════════╝')));
  console.log('');
  console.log(`  Target: ${C(BASE_URL)}`);
  console.log(`  Dashboard: ${C('http://localhost:5173')}`);
  console.log('');
  console.log(Y('  Connecting to backend...'));

  // Wait for backend to be ready
  let attempts = 0;
  while (attempts < 15) {
    try {
      await fetch(`${BASE_URL}/`);
      break;
    } catch (_) {
      attempts++;
      process.stdout.write('.');
      await sleep(1000);
    }
  }
  console.log('');

  await ensureAuth();
  await seedHistory();

  console.log(G('🔁  Live simulation started (Ctrl+C to stop)\n'));
  console.log(
    `${'Req'.padEnd(8)} ${'Method'.padEnd(6)} ${'Path'.padEnd(28)} Status  Latency`
  );
  console.log('─'.repeat(65));

  // Live loop: fire a request every 1–3 seconds
  while (true) {
    await fireRequest();
    await sleep(rand(800, 2500));
  }
}

main().catch(err => {
  console.error(R(`Fatal: ${err.message}`));
  process.exit(1);
});
