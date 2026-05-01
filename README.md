# TechMart — Web Vitals Demo

Demo e-commerce page with intentionally bad Core Web Vitals for a blog series on LCP, CLS, and INP optimization.

## Branches

| Branch | Description |
|--------|-------------|
| `main` | Broken state — bad LCP, CLS, INP |
| `improved/lcp` | LCP fixes applied |

## Run

```bash
node server.js
```

Open `http://localhost:3000`. Run Lighthouse in mobile mode (incognito).

The server adds a 600ms TTFB delay on `main` to simulate a slow server response. The delay is removed on `improved/lcp`. Adjust `TTFB_DELAY` in `server.js` to experiment.

## Requirements

Node.js (no dependencies).
