const { fetchWrapped, renderWrapped } = require('../src/wrapped');
module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  try {
    const s = await fetchWrapped(req.query.username, { year: req.query.year, token: process.env.GITHUB_TOKEN });
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate');
    res.status(200).send(renderWrapped(s, { theme: req.query.theme, color: req.query.color }));
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(400).send(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="80"><rect width="480" height="80" fill="#FAF9F6"/><text x="20" y="46" fill="#D64A17" font-family="Arial">${e.message.replace(/[<&]/g, '')}</text></svg>`);
  }
};
