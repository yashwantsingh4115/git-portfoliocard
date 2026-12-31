const { valid, esc, client, THEMES } = require('./card');

// December mein current saal, warna pichhla saal
const defaultYear = (now = new Date()) => now.getUTCMonth() === 11 ? now.getUTCFullYear() : now.getUTCFullYear() - 1;

const top3 = map => Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 3);

async function fetchWrapped(username, { year, token, fetcher = fetch } = {}) {
  if (!valid(username)) throw new Error('Invalid GitHub username');
  const y = Number(year) || defaultYear();
  if (!Number.isInteger(y) || y < 2008 || y > new Date().getUTCFullYear()) throw new Error('Invalid year');
  const { get, graphql } = client({ token, fetcher });
  const user = await get(`/users/${username}`);
  const langs = {};
  let commits, best = null;

  if (token) {
    const data = await graphql(`query($u:String!,$from:DateTime!,$to:DateTime!){user(login:$u){contributionsCollection(from:$from,to:$to){
      commitContributionsByRepository(maxRepositories:100){contributions{totalCount}repository{name isPrivate primaryLanguage{name}}}}}}`,
      { u: username, from: `${y}-01-01T00:00:00Z`, to: `${y}-12-31T23:59:59Z` });
    // private repos card par kabhi nahi dikhne chahiye
    const list = data.user.contributionsCollection.commitContributionsByRepository.filter(x => !x.repository.isPrivate);
    commits = 0;
    for (const { contributions: c, repository: r } of list) {
      commits += c.totalCount;
      if (r.primaryLanguage) langs[r.primaryLanguage.name] = (langs[r.primaryLanguage.name] || 0) + c.totalCount;
      if (!best || c.totalCount > best.value) best = { name: r.name, value: c.totalCount, unit: 'commits' };
    }
  } else {
    const found = await get(`/search/commits?q=author:${username}+author-date:${y}-01-01..${y}-12-31&per_page=1`);
    commits = found.total_count;
    const repos = await get(`/users/${username}/repos?per_page=100&type=owner&sort=pushed`);
    const active = repos.filter(r => !r.fork && r.pushed_at >= `${y}-01-01` && r.created_at < `${y + 1}`);
    for (const r of active) {
      if (r.language) langs[r.language] = (langs[r.language] || 0) + 1;
      if (!best || r.stargazers_count > best.value) best = { name: r.name, value: r.stargazers_count, unit: 'stars' };
    }
  }
  const total = Object.values(langs).reduce((a, b) => a + b, 0);
  return { year: y, login: user.login, name: user.name || user.login, commits, best,
    languages: top3(langs).map(([n, v]) => [n, Math.round(v / total * 100)]) };
}

function renderWrapped(s, { theme, color } = {}) {
  const [bg, fg, base] = Object.hasOwn(THEMES, theme) ? THEMES[theme] : THEMES.light;
  const ac = /^[0-9a-f]{6}$/i.test(color || '') ? '#' + color : base;
  const t = (x, y, size, text, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" ${extra}>${esc(text)}</text>`;
  const bold = 'font-weight="700"';
  const rows = s.languages.map(([n, p], i) => {
    const y = 300 + i * 46;
    return t(36, y, 15, n) + t(444, y, 15, p + '%', 'text-anchor="end"') +
      `<rect x="36" y="${y + 10}" width="${Math.max(p * 4.08, 4)}" height="10" rx="5" fill="${ac}"/>`;
  }).join('') || t(36, 300, 15, 'No language data');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="600" viewBox="0 0 480 600" font-family="Segoe UI,Arial,sans-serif" fill="${fg}" role="img" aria-label="${esc(s.login)} GitHub ${s.year} Wrapped">
<rect width="480" height="600" rx="20" fill="${bg}"/>
<rect width="480" height="96" rx="20" fill="${ac}"/><rect y="70" width="480" height="26" fill="${ac}"/>
${t(36, 46, 28, `${s.year} Wrapped`, `${bold} fill="#fff"`)}${t(36, 76, 15, '@' + s.login, 'fill="#fff"')}
${t(36, 202, 84, s.commits, `${bold} fill="${ac}"`)}${t(36, 232, 16, `public commits in ${s.year}`)}
${t(36, 270, 18, 'Top languages', bold)}${rows}
${t(36, 470, 18, 'Best repo', bold)}${t(36, 508, 26, s.best ? s.best.name.slice(0, 30) : 'None yet', `${bold} fill="${ac}"`)}
${s.best ? t(36, 532, 14, `${s.best.value} ${s.best.unit}`) : ''}
${t(36, 576, 12, 'Made with Git-portfoliocard', 'opacity=".7"')}
</svg>`;
}
module.exports = { fetchWrapped, renderWrapped, defaultYear };
