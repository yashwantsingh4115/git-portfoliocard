const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const valid = u => /^[a-z\d](?:[a-z\d-]{0,38})$/i.test(u || '');

function client({ token, fetcher }) {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-card' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const check = r => {
    if (r.status === 404) throw new Error('User not found');
    if (r.status === 403 || r.status === 429) throw new Error('GitHub rate limit, try later');
    if (!r.ok) throw new Error('GitHub API error ' + r.status);
    return r.json();
  };
  return {
    get: async path => check(await fetcher('https://api.github.com' + path, { headers })),
    graphql: async (query, variables) => {
      const body = await check(await fetcher('https://api.github.com/graphql', { method: 'POST', headers, body: JSON.stringify({ query, variables }) }));
      if (body.errors) throw new Error('GitHub API error');
      return body.data;
    }
  };
}

async function fetchStats(username, { token, fetcher = fetch } = {}) {
  if (!valid(username)) throw new Error('Invalid GitHub username');
  const { get } = client({ token, fetcher });
  const user = await get(`/users/${username}`);
  const repos = [];
  for (let page = 1; page <= 3; page++) {
    const batch = await get(`/users/${username}/repos?per_page=100&type=owner&page=${page}`);
    repos.push(...batch);
    if (batch.length < 100) break;
  }
  const own = repos.filter(r => !r.fork);
  const langs = {};
  own.forEach(r => r.language && (langs[r.language] = (langs[r.language] || 0) + 1));
  const total = Object.values(langs).reduce((a, b) => a + b, 0);
  let streak = null;
  if (token) try {
    const r = await fetcher('https://api.github.com/graphql', { method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'User-Agent': 'portfolio-card' },
      body: JSON.stringify({ query: 'query($u:String!){user(login:$u){contributionsCollection{contributionCalendar{weeks{contributionDays{contributionCount}}}}}}', variables: { u: username } }) });
    const days = (await r.json()).data.user.contributionsCollection.contributionCalendar.weeks.flatMap(w => w.contributionDays).reverse();
    if (days[0] && !days[0].contributionCount) days.shift(); // today is not over yet
    const end = days.findIndex(d => !d.contributionCount);
    streak = end < 0 ? days.length : end;
  } catch { streak = null; }
  return {
    streak,
    shares: Object.entries(langs).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n, v]) => [n, Math.round(v / total * 100)]),
    name: user.name || user.login, login: user.login,
    repos: user.public_repos, followers: user.followers,
    stars: own.reduce((n, r) => n + r.stargazers_count, 0),
    forks: own.reduce((n, r) => n + r.forks_count, 0),
    languages: Object.entries(langs).sort((a, b) => b[1] - a[1]).slice(0, 3).map(l => l[0])
  };
}

const THEMES = { light: ['#FAF9F6', '#3a2a22', '#D64A17'], dark: ['#1f1612', '#FAF9F6', '#D64A17'], midnight: ['#0f172a', '#e2e8f0', '#38bdf8'] };

function renderCard(s, { theme, color } = {}) {
  const [bg, fg, base] = Object.hasOwn(THEMES, theme) ? THEMES[theme] : THEMES.light;
  const ac = /^[0-9a-f]{6}$/i.test(color || '') ? '#' + color : base;
  const stats = [['Stars', s.stars], ['Repos', s.repos], ['Forks', s.forks], ['Followers', s.followers]]
    .map(([k, v], i) => `<g class="f" style="animation-delay:${i * 0.15}s" transform="translate(${32 + i * 110} 0)"><text y="122" font-size="30" font-weight="700" fill="${ac}">${esc(v)}</text><text y="144" font-size="13">${k}</text></g>`).join('');
  let x = 32;
  const bar = (s.shares || []).map(([, p], i) => { const w = p * 4.16; const r = `<rect x="${x}" y="204" width="${w}" height="10" fill="${ac}" opacity="${1 - i * 0.3}"/>`; x += w; return r; }).join('');
  const legend = (s.shares || []).map(([n, p]) => `${n} ${p}%`).join(', ') || 'None yet';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="260" viewBox="0 0 480 260" font-family="Segoe UI,Arial,sans-serif" fill="${fg}" role="img" aria-label="GitHub stats of ${esc(s.login)}">
<style>.f{animation:in .6s both}@keyframes in{from{opacity:0}to{opacity:1}}</style>
<rect x="1" y="1" width="478" height="258" rx="14" fill="${bg}" stroke="${ac}" stroke-width="2"/>
<text x="32" y="46" font-size="22" font-weight="700">${esc(s.name.slice(0, 32))}</text>
<text x="32" y="68" font-size="14" fill="${ac}">@${esc(s.login)}</text>
${stats}
<text x="32" y="178" font-size="13">Current streak: ${s.streak == null ? 'not available' : esc(s.streak) + ' days'}</text>
<text x="32" y="196" font-size="11">Languages by repo count</text>
<rect x="32" y="204" width="416" height="10" fill="${fg}" opacity=".15"/>${bar}
<text x="32" y="236" font-size="12">${esc(legend)}</text>
</svg>`;
}
module.exports = { fetchStats, renderCard, valid, esc, client, THEMES };
