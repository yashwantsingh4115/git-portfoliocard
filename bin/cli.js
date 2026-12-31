#!/usr/bin/env node
const { fetchStats, renderCard } = require('../src/card');
const user = process.argv[2];
if (!user) { console.error('Usage: portfolio-card <github-username> > card.svg'); process.exit(1); }
fetchStats(user, { token: process.env.GITHUB_TOKEN })
  .then(s => console.log(renderCard(s)))
  .catch(e => { console.error(e.message); process.exit(1); });
