![portfolio-card](images/banner.svg)

GitHub username se SVG stats card banata hai: stars, repos, forks, followers, top languages.

![Sample card](images/sample-card.svg)

## Use in your README
```md
![My stats](https://git-portfoliocard-api.vercel.app/api/card?username=yashwantsingh4115)
```
## CLI
```bash
npm install https://git-portfoliocard.vercel.app/portfolio-card.tgz
npx portfolio-card yashwantsingh4115 > card.svg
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

## Year Wrapped
```md
![My 2026](https://git-portfoliocard-api.vercel.app/api/wrapped?username=yashwantsingh4115&year=2026)
```
CLI (repo clone ke andar): `node bin/cli.js yashwantsingh4115 --wrapped 2026 > wrapped.svg`

Options: `year`, `theme`, `color`. `GITHUB_TOKEN` ke saath best repo commits se chunta hai, bina token stars se. Sirf public repos dikhte hain.
