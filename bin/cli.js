#!/usr/bin/env node
const { fetchStats, renderCard } = require('../src/card');
const { fetchWrapped, renderWrapped } = require('../src/wrapped');
const args = process.argv.slice(2);
const wrapped = args.includes('--wrapped');
const [user, year] = args.filter(a => a !== '--wrapped');
if (!user) { console.error('Usage: portfolio-card <github-username> [--wrapped [year]] > card.svg'); process.exit(1); }
const opts = { token: process.env.GITHUB_TOKEN, year };
(wrapped ? fetchWrapped(user, opts).then(renderWrapped) : fetchStats(user, opts).then(s => renderCard(s)))
  .then(svg => console.log(svg))
  .catch(e => { console.error(e.message); process.exit(1); });
