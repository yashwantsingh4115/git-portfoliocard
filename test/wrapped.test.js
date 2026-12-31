const test = require('node:test');
const assert = require('node:assert');
const { fetchWrapped, renderWrapped, defaultYear } = require('../src/wrapped');
const res = body => ({ ok: true, status: 200, json: async () => body });
const repo = (name, isPrivate, n) => ({ contributions: { totalCount: n }, repository: { name, isPrivate, primaryLanguage: { name: 'Go' } } });

test('token path hides private repos', async () => {
  const f = async url => res(url.endsWith('graphql')
    ? { data: { user: { contributionsCollection: { commitContributionsByRepository: [repo('open', false, 3), repo('secret', true, 50)] } } } }
    : { login: 'demo' });
  const s = await fetchWrapped('demo', { year: 2026, token: 't', fetcher: f });
  assert.strictEqual(s.commits, 3);
  assert.ok(!renderWrapped(s).includes('secret'));
});
test('works without token', async () => {
  const f = async url => res(url.includes('/search/') ? { total_count: 12 } : url.includes('/repos')
    ? [{ name: 'a', fork: false, language: 'JavaScript', stargazers_count: 1, pushed_at: '2026-05-01', created_at: '2025-01-01' }]
    : { login: 'demo' });
  const s = await fetchWrapped('demo', { year: 2026, fetcher: f });
  assert.strictEqual(s.commits, 12);
  assert.strictEqual(s.best.name, 'a');
});
test('default year', () => {
  assert.strictEqual(defaultYear(new Date('2026-12-31')), 2026);
  assert.strictEqual(defaultYear(new Date('2027-01-01')), 2026);
});
