// server.js — TechMart dev server with simulated slow TTFB
//
// Simulates: WordPress page with uncached Woocommerce query,
//   cold serverless function, or slow database response.
//
// Usage:
//   node server.js
//   Open http://localhost:3000
//
// Adjust TTFB_DELAY to experiment. Real-world poor TTFB: 600ms–2s.
// Web Vitals good threshold: TTFB < 800ms.

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const TTFB_DELAY = 600; // ms — delay on the main HTML document only

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.md': 'text/markdown',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

http
  .createServer(function (req, res) {
    const urlPath = req.url.split('?')[0];
    const filePath = path.join(
      __dirname,
      urlPath === '/' ? 'index.html' : urlPath,
    );
    const ext = path.extname(filePath).toLowerCase();
    const isHTML = ext === '.html' || urlPath === '/';

    // Only the main HTML document gets the TTFB delay.
    // Sub-resources (JS, CSS, images) are served immediately.
    // This accurately simulates server-side processing time: the browser
    // has connected and sent the request, but the server hasn't responded yet.
    const delay = isHTML ? TTFB_DELAY : 0;

    setTimeout(function () {
      fs.readFile(filePath, function (err, data) {
        if (err) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }

        res.writeHead(200, {
          'Content-Type': MIME[ext] || 'application/octet-stream',
          // No-cache so Lighthouse always measures a cold load
          'Cache-Control': 'no-store',
        });
        res.end(data);
      });
    }, delay);
  })
  .listen(PORT, function () {
    console.log(`TechMart dev server running at http://localhost:${PORT}`);
    console.log(
      `TTFB delay: ${TTFB_DELAY}ms (edit TTFB_DELAY in server.js to adjust)`,
    );
  });
