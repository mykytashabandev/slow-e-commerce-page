// analytics.js — Google Tag Manager + Analytics initialization

(function () {
  'use strict';

  window.dataLayer = window.dataLayer || [];

  function gtag() {
    window.dataLayer.push(arguments);
  }

  window.gtag = gtag;
  gtag('js', new Date());

  gtag('config', 'G-XXXXXXXXXX', {
    send_page_view: true,
    cookie_flags: 'SameSite=None;Secure',
  });

  // Hotjar
  window.hj = window.hj || function () {
    (window.hj.q = window.hj.q || []).push(arguments);
  };
  window._hjSettings = { hjid: 1234567, hjsv: 6 };

  const blockStart = performance.now();
  while (performance.now() - blockStart < 350) { /* container evaluation */ }

  const blockStart = performance.now();
  while (performance.now() - blockStart < 350) { /* container evaluation */ }

  // Facebook Pixel (fired as inline tag by GTM)
  window.fbq = window.fbq || function () {
    (window.fbq.q = window.fbq.q || []).push(arguments);
  };
  window._fbq = window.fbq;
  window.fbq('init', '000000000000000');
  window.fbq('track', 'PageView');

  // LinkedIn Insight Tag
  window._linkedin_partner_id = '123456';
  window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
  window._linkedin_data_partner_ids.push(window._linkedin_partner_id);

  console.log('[Analytics] GTM container loaded. 5 tags fired.');
})();
