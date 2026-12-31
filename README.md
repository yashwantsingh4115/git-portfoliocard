![portfolio-card](images/banner.svg)

GitHub username se SVG stats card banata hai: stars, repos, forks, followers, top languages.

![Sample card](images/sample-card.svg)

## Use in your README
```md
![My stats](https://YOUR-API.vercel.app/api/card?username=YOUR_USERNAME)
```
## CLI
```bash
npm install https://YOUR-SITE.vercel.app/portfolio-card.tgz
npx portfolio-card YOUR_USERNAME > card.svg
```
## Test
`npm test`

## Deploy
Import this repo in Vercel. Optional env var `GITHUB_TOKEN` raises the API rate limit.

## Dark theme
Add `&theme=dark` to the card URL.

## Options
- `theme=light|dark|midnight`
- `color=ff6600` (6 digit hex, without #)

Streak needs `GITHUB_TOKEN` and counts up to the last 12 months. Language % is by repo count.
