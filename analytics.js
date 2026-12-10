(() => {
  'use strict';
  const config = window.depthAnalyticsConfig || {};
  // Campaign attribution works independently of the analytics script or blockers.
  if (/^\d+$/.test(config.appleProviderToken || '')) {
    document.querySelectorAll('a[data-app-store]').forEach(link => {
      const url = new URL(link.href);
      if (url.hostname !== 'apps.apple.com') return;
      url.searchParams.set('pt', config.appleProviderToken);
      url.searchParams.set('ct', config.appleCampaign);
      url.searchParams.set('mt', '8');
      link.href = url.href;
      // Keep origin referrer available to Apple's Web Referrer reporting.
      link.rel = 'noopener';
      link.referrerPolicy = 'strict-origin-when-cross-origin';
    });
    const banner = document.querySelector('meta[name="apple-itunes-app"]');
    if (banner) banner.content = 'app-id=6752625501, affiliate-data=' +
      new URLSearchParams({pt: config.appleProviderToken, ct: config.appleCampaign, mt: '8'});
  }

  // Fail closed until a real account is configured; do not send preview traffic.
  if (!['depth-app.tech', 'www.depth-app.tech'].includes(location.hostname)) return;
  if (!/^https:\/\/[a-z0-9-]+\.goatcounter\.com\/count$/.test(config.goatcounterEndpoint || '')) return;

  window.goatcounter = {
    // Drop query strings: they may contain arbitrary user-provided information.
    path: location.pathname === '/index.html' ? '/' : location.pathname,
    referrer: () => {
      const source = new URLSearchParams(location.search).get('utm_source');
      if (['tiktok', 'instagram', 'youtube', 'reddit', 'newsletter'].includes(source)) return source;
      try { return document.referrer ? new URL(document.referrer).origin : ''; }
      catch (_) { return ''; }
    }
  };
  const script = document.createElement('script');
  script.src = 'https://gc.zgo.at/count.js';
  script.async = true;
  script.dataset.goatcounter = config.goatcounterEndpoint;
  document.head.appendChild(script);
})();
