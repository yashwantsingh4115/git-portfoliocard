const test = require('node:test');
const assert = require('node:assert');
const { fetchStats, renderCard } = require('../src/card');
const fake = async url => ({ ok: true, status: 200, json: async () => url.includes('/repos')
  ? [{ fork: false, stargazers_count: 5, forks_count: 2, language: 'JavaScript' }, { fork: true, stargazers_count: 99, forks_count: 9 }]
  : { login: 'demo', name: '<Demo>', public_repos: 2, followers: 7 } });

test('counts only own repos', async () => {
  const s = await fetchStats('demo', { fetcher: fake });
  assert.strictEqual(s.stars, 5);
  assert.deepStrictEqual(s.languages, ['JavaScript']);
});
test('escapes text in SVG', async () => {
  assert.ok(!renderCard(await fetchStats('demo', { fetcher: fake })).includes('<Demo>'));
});
test('rejects bad username', () => assert.rejects(fetchStats('a/b', { fetcher: fake })));
test('reports missing user', () => assert.rejects(fetchStats('x', { fetcher: async () => ({ status: 404 }) }), /not found/));
test('supports dark theme', async () => {
  const s = await fetchStats('demo', { fetcher: fake });
  assert.ok(renderCard(s, { theme: 'dark' }).includes('#1f1612'));
});
test('computes streak and ignores bad colour', async () => {
  const f = async url => url.endsWith('graphql') ? { json: async () => ({ data: { user: { contributionsCollection: { contributionCalendar: { weeks: [{ contributionDays: [0, 1, 2, 0].map(n => ({ contributionCount: n })) }] } } } } }) } : fake(url);
  const s = await fetchStats('demo', { token: 't', fetcher: f });
  assert.strictEqual(s.streak, 2);
  assert.ok(!renderCard(s, { color: '"><x' }).includes('<x'));
});
