const fs = require('fs');
const { renderCard } = require('../src/card');
fs.writeFileSync('images/sample-card.svg', renderCard({ name: 'Demo Developer', login: 'demo (sample data)', streak: 12, shares: [['JavaScript', 55], ['Python', 30], ['CSS', 15]], stars: 128, repos: 34, forks: 21, followers: 56, languages: ['JavaScript', 'Python', 'CSS'] }));
fs.writeFileSync('images/banner.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="360" font-family="Arial"><rect width="1200" height="360" fill="#D64A17"/><text x="80" y="180" font-size="80" font-weight="700" fill="#FAF9F6">portfolio-card</text><text x="82" y="240" font-size="30" fill="#FAF9F6">Your GitHub username, as an SVG stats card</text></svg>`);
