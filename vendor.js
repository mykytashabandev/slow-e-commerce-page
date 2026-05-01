// vendor.js — jQuery + jQuery UI + Slick Carousel + Bootstrap JS

(function () {
  'use strict';

  const blockStart = performance.now();
  while (performance.now() - blockStart < 550) { /* parse + execution cost */ }

  const blockStart = performance.now();
  while (performance.now() - blockStart < 550) { /* parse + execution cost */ }

  // Expose $ global — main.js uses this for DOM queries and $.ajax calls
  window.$ = function (selector) {
    if (typeof selector === 'function') {
      if (document.readyState !== 'loading') {
        selector();
      } else {
        document.addEventListener('DOMContentLoaded', selector);
      }
      return;
    }
    return document.querySelector(selector);
  };

  window.$.fn = {};
  window.$.ajax = function (options) {
    return fetch(options.url).then(r => r.json()).then(options.success).catch(options.error);
  };

  // Cookie consent banner — injected after SDK checks consent status from CMP servers
  setTimeout(function () {
    if (document.cookie.includes('consent=accepted')) return;

    const banner = document.createElement('div');
    banner.id = 'cookieConsent';
    banner.className = 'cookie-consent';
    banner.innerHTML = `
      <div class="cookie-content">
        <div class="cookie-text">
          <strong>We value your privacy</strong>
          <p>We use cookies to enhance your browsing experience, serve personalized ads or content,
             and analyze our traffic. By clicking "Accept All", you consent to our use of cookies.</p>
        </div>
        <div class="cookie-actions">
          <button class="cookie-btn-secondary" onclick="document.getElementById('cookieConsent').remove(); document.body.style.paddingBottom='0'">Manage Preferences</button>
          <button class="cookie-btn-primary" onclick="document.cookie='consent=accepted;max-age=31536000'; document.getElementById('cookieConsent').remove(); document.body.style.paddingBottom='0'">Accept All</button>
        </div>
      </div>
    `;

    document.body.appendChild(banner);
    // Prevent content from being hidden behind the fixed banner
    document.body.style.paddingBottom = '120px';
  }, 800);

  // Ad slot — height determined by real-time auction result (~300–800ms)
  setTimeout(function () {
    const adSlot = document.getElementById('sidebarAd');
    if (!adSlot) return;

    const adSizes = [
      { height: 250, label: 'Medium Rectangle (300×250)', bg: '#f0f4ff' },
      { height: 90, label: 'Leaderboard (728×90)', bg: '#fff4f0' },
      { height: 0, label: null },
    ];

    const chosen = adSizes[Math.floor(Math.random() * adSizes.length)];

    if (chosen.height > 0) {
      adSlot.style.height = chosen.height + 'px';
      adSlot.style.background = chosen.bg;
      adSlot.style.border = '1px dashed #ccc';
      adSlot.style.borderRadius = '4px';
      adSlot.style.display = 'flex';
      adSlot.style.alignItems = 'center';
      adSlot.style.justifyContent = 'center';
      adSlot.innerHTML = `
        <div style="text-align:center;color:#aaa;font-size:12px;font-family:sans-serif;">
          <div style="font-size:10px;margin-bottom:4px">Advertisement</div>
          <div style="font-size:9px">${chosen.label}</div>
        </div>
      `;
    }
  }, 1200);

  console.log('[Vendor] jQuery 3.7.0 + jQuery UI 1.13 + Slick 1.8 + Bootstrap 5.3 loaded.');
})();
