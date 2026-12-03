// Smoke test for a deployed CampusConnect.
// Usage: node smoke-test.mjs API_URL ML_URL WEB_URL
const [API, ML, WEB] = process.argv.slice(2).map((u) => (u ? u.replace(/\/+$/, '') : u));
if (!API || !ML || !WEB) {
  console.log('Usage: node smoke-test.mjs API_URL ML_URL WEB_URL');
  process.exit(1);
}

const WEB_ORIGIN = new URL(WEB).origin;
const call = (url, options = {}) => fetch(url, { signal: AbortSignal.timeout(90_000), ...options });
const GOOD = { cgpa: 8.2, internships: 2, projects: 4, coding_score: 75 };

let failed = 0;
async function check(name, fn) {
  const start = performance.now();
  try {
    const detail = await fn();
    const ms = Math.round(performance.now() - start);
    console.log(`PASS ${name.padEnd(44)} ${String(ms).padStart(6)} ms ${detail || ''}`);
  } catch (err) {
    failed++;
    console.log(`FAIL ${name.padEnd(44)} ${err.message}`);
  }
}
const expect = (condition, message) => {
  if (!condition) throw new Error(message);
};

console.log('Waking up the services (free hosting can need up to a minute)...\n');

await check('All three URLs use https', async () => {
  for (const u of [API, ML, WEB]) {
    const { protocol, hostname } = new URL(u);
    expect(protocol === 'https:' || hostname === 'localhost', `${u} is not https`);
  }
});
await check('API: /healthz is up', async () => {
  const r = await call(`${API}/healthz`);
  expect(r.status === 200, `status ${r.status}`);
});
await check('API: /health can reach the database', async () => {
  const r = await call(`${API}/health`);
  expect(r.status === 200, `status ${r.status} (check DATABASE_URL)`);
});
await check('API: GET /events returns JSON', async () => {
  const r = await call(`${API}/events`);
  expect(r.status === 200, `status ${r.status}`);
  await r.json();
});
await check('API: CORS allows your website', async () => {
  const r = await call(`${API}/healthz`, { headers: { Origin: WEB_ORIGIN } });
  expect(
    r.headers.get('access-control-allow-origin') === WEB_ORIGIN,
    `allow-origin is ${r.headers.get('access-control-allow-origin')} (set CORS_ORIGIN on the API)`,
  );
});
await check('API: CORS blocks other websites', async () => {
  const r = await call(`${API}/healthz`, { headers: { Origin: 'https://evil.example' } });
  expect(
    r.headers.get('access-control-allow-origin') === null,
    'any website is allowed (CORS_ORIGIN not set?)',
  );
});
await check('ML: /health is up', async () => {
  const r = await call(`${ML}/health`);
  expect(r.status === 200, `status ${r.status}`);
  const body = await r.json();
  return `model ${body.model_version}`;
});
await check('ML: CORS allows your website', async () => {
  const r = await call(`${ML}/health`, { headers: { Origin: WEB_ORIGIN } });
  expect(
    r.headers.get('access-control-allow-origin') === WEB_ORIGIN,
    `allow-origin is ${r.headers.get('access-control-allow-origin')} (set CORS_ORIGINS on the ML service)`,
  );
});
await check('ML: /predict returns a probability', async () => {
  const r = await call(`${ML}/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(GOOD),
  });
  expect(r.status === 200, `status ${r.status}`);
  const body = await r.json();
  expect(
    body.placed_probability >= 0 && body.placed_probability <= 1,
    'probability is not between 0 and 1',
  );
  return `probability ${body.placed_probability}`;
});
await check('ML: bad input is rejected with 422', async () => {
  const r = await call(`${ML}/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...GOOD, cgpa: 15 }),
  });
  expect(r.status === 422, `status ${r.status}`);
});
await check('Website: home page loads', async () => {
  const r = await call(WEB);
  expect(r.status === 200, `status ${r.status}`);
  expect((await r.text()).includes('id="root"'), 'no React root element found');
});
await check('Website: refreshing a deep link works', async () => {
  const r = await call(`${WEB}/events`);
  expect(r.status === 200, `status ${r.status} (add the rewrite rule /* to /index.html)`);
});

console.log(
  failed === 0
    ? '\nAll checks passed. Your app is live.'
    : `\n${failed} check(s) failed. Fix them and run again.`,
);
process.exit(failed === 0 ? 0 : 1);
