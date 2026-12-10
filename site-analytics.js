/* İZTEM GA4: consent-based page and contact-button measurement (v2).
 * v2: Google Ads click ids (gclid/gbraid/wbraid) are carried to internal links for the
 * session, WhatsApp messages from an ad visit end with "(G)", consent covers GA + Ads
 * storage, and withdrawing consent also removes _gcl_ cookies. No Ads (AW-) tag is added. */
(function () {
  'use strict';
  if (window.iztemMeasurementLoaded) return;
  window.iztemMeasurementLoaded = true;
  const measurementId = 'G-2502QCTWEQ';
  const storageKey = 'iztem.analytics-consent.v2';
  const clickKey = 'iztem.ad-click';
  const clickIds = ['gclid', 'gbraid', 'wbraid'];
  const adMark = ' (G)';
  const production = ['iztem.com.tr', 'www.iztem.com.tr'].includes(location.hostname);
  let choice = null;
  let started = false;
  let returnFocus = null;
  try { choice = localStorage.getItem(storageKey); } catch (_) { /* Site remains usable without storage. */ }
  const enabled = () => production && choice === 'granted';
  function gtag() { window.dataLayer.push(arguments); }
  const attributionParams = ['gclid', 'gbraid', 'wbraid', 'gad_source', 'gad_campaignid',
    'utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_term', 'utm_content'];
  function attributionLocation() {
    const kept = new URLSearchParams();
    try {
      const current = new URLSearchParams(location.search);
      attributionParams.forEach(function (name) {
        const value = current.get(name);
        if (value) kept.set(name, value.slice(0, 200));
      });
    } catch (_) { /* Fall back to the bare page address. */ }
    const query = kept.toString();
    return location.origin + location.pathname + (query ? '?' + query : '');
  }
  // Google Ads click ids: read from the landing address, kept for this tab session only.
  const adClick = new URLSearchParams();
  try {
    const current = new URLSearchParams(location.search);
    clickIds.forEach(function (name) {
      const value = current.get(name);
      if (value) adClick.set(name, value.slice(0, 200));
    });
    if (adClick.toString()) sessionStorage.setItem(clickKey, adClick.toString());
    else new URLSearchParams(sessionStorage.getItem(clickKey) || '').forEach(function (v, k) {
      if (clickIds.includes(k)) adClick.set(k, v.slice(0, 200));
    });
  } catch (_) { /* Without storage the id only lives on the landing page. */ }
  const fromAds = adClick.toString() !== '';
  function carryClickIds(anchor) {
    if (!fromAds) return;
    let url;
    try { url = new URL(anchor.href, location.href); } catch (_) { return; }
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
    if (/\.(?:jpe?g|png|webp|gif|svg|pdf|xml|txt|js|css)$/i.test(url.pathname)) return;
    let changed = false;
    adClick.forEach(function (value, name) {
      if (!url.searchParams.has(name)) { url.searchParams.set(name, value); changed = true; }
    });
    if (changed) anchor.href = url.toString();
  }
  function markText(text) {
    text = text || '';
    return text.trim().endsWith('(G)') ? text : text.replace(/\s+$/, '') + adMark;
  }
  function start() {
    if (!enabled() || started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = gtag;
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'granted',
      ad_user_data: 'granted', ad_personalization: 'denied'
    });
    gtag('js', new Date());
    // Do not attach neighbourhoods, message contents or form values. Only campaign
    // attribution parameters (Google Ads click ids and UTM tags) are kept, so GA4 can
    // credit paid and Business Profile visits to the right source.
    let referrer = '';
    try { const u = new URL(document.referrer); referrer = u.origin + u.pathname; } catch (_) {}
    gtag('config', measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: attributionLocation(),
      page_referrer: referrer
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.appendChild(tag);
  }
  function position(anchor) {
    if (anchor.id === 'quote-link') return 'quote_form';
    if (anchor.closest('.mobile-actions,.mobile-bar,.floating-wa,.zs-mbar')) return 'mobile_contact';
    if (anchor.closest('header')) return 'header';
    if (anchor.closest('footer')) return 'footer';
    if (anchor.closest('.hero,.service-hero,.hero-section')) return 'hero';
    return 'content';
  }
  document.addEventListener('click', function (event) {
    const anchor = event.target.closest && event.target.closest('a[href]');
    if (!anchor || event.defaultPrevented) return;
    let url;
    try { url = new URL(anchor.href, location.href); } catch (_) { return; }
    const whatsapp = url.protocol === 'https:' && ['wa.me', 'api.whatsapp.com'].includes(url.hostname);
    const phone = url.protocol === 'tel:';
    if (!whatsapp && !phone) { carryClickIds(anchor); return; }
    if (whatsapp && fromAds && !anchor.dataset.waMessage) {
      // Mark the prefilled message so the owner can see the customer came from an ad.
      url.searchParams.set('text', markText(url.searchParams.get('text')));
      anchor.href = url.toString();
    }
    if (enabled() && started) {
      const params = {
        send_to: measurementId,
        contact_position: position(anchor),
        contact_method: whatsapp ? 'whatsapp' : 'phone',
        page_path: location.pathname,
        transport_type: 'beacon'
      };
      // Optional service context from the page (<body data-service data-district>) or the
      // button itself. Only the district (ilçe) and a radiator count are sent; never a
      // neighbourhood, address or message text.
      const page = (document.body && document.body.dataset) || {};
      const service = anchor.dataset.service || page.service;
      const district = anchor.dataset.district || page.district;
      if (service) params.service = service;
      if (district) params.district = district;
      if (anchor.dataset.petek) params.petek_sayisi = anchor.dataset.petek;
      gtag('event', whatsapp ? 'whatsapp_click' : 'phone_click', params);
    }
    // Form messages stay outside href, so automatic outbound-link measurement cannot read them.
    if (whatsapp && anchor.dataset.waMessage && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      const message = fromAds ? markText(anchor.dataset.waMessage) : anchor.dataset.waMessage;
      window.open('https://wa.me/905438108096?text=' + encodeURIComponent(message), '_blank', 'noopener,noreferrer');
    }
  });
  function clearCookies() {
    document.cookie.split(';').forEach(function (part) {
      const name = part.split('=')[0].trim();
      if (!/^(?:_ga(?:_|$)|_gcl_)/.test(name)) return;
      ['', '; domain=iztem.com.tr', '; domain=.iztem.com.tr', '; domain=www.iztem.com.tr'].forEach(function (domain) {
        document.cookie = name + '=; Max-Age=0; path=/' + domain + '; SameSite=Lax';
      });
    });
  }
  function buildPreferences() {
    const style = document.createElement('style');
    style.textContent = '#iztem-consent{position:fixed;z-index:1000;left:16px;bottom:18px;width:370px;max-width:calc(100vw - 32px);padding:19px;background:#fff;color:#18211b;border:1px solid #ccd5cd;border-radius:16px;box-shadow:0 8px 35px #18211b26;font:14px/1.55 Arial,sans-serif}#iztem-consent[hidden]{display:none}#iztem-consent h2{font-size:18px;line-height:1.3;letter-spacing:normal;margin:0 0 9px}#iztem-consent p{color:#435047;font-size:13px;margin:0 0 14px}#iztem-consent .choices{display:flex;gap:10px}#iztem-consent button{flex:1;min-height:44px;background:#fff;color:#18211b;border:1px solid #a7b4a9;border-radius:9px;padding:9px;font:bold 13px Arial,sans-serif;cursor:pointer}#iztem-consent button:last-child{background:#ffd22f}#iztem-consent button:focus-visible,#iztem-measurement-settings:focus-visible{outline:3px solid #867000;outline-offset:3px}#iztem-measurement-settings{display:block;margin:18px auto;padding:8px 13px;min-height:44px;border:1px solid #d1d9d2;border-radius:8px;background:white;color:#33483a;font:13px Arial,sans-serif;cursor:pointer}#iztem-consent{width:auto;max-width:560px;padding:12px 14px;display:flex;align-items:center;gap:14px;border-radius:14px}#iztem-consent[hidden]{display:none}#iztem-consent h2,#iztem-consent .long{display:none}#iztem-consent .short{display:block;flex:1;font-size:13px;line-height:1.4;margin:0}#iztem-consent .choices{flex:0 0 auto;gap:8px}#iztem-consent button{min-height:40px;padding:6px 14px;font-size:13px;white-space:nowrap}@media(max-width:780px){#iztem-consent{left:8px;right:8px;bottom:calc(72px + env(safe-area-inset-bottom));max-width:none;padding:10px 12px;gap:10px;border-radius:12px}#iztem-consent .short{font-size:12px;line-height:1.35}#iztem-consent .choices{gap:6px}#iztem-consent button{min-height:38px;padding:6px 10px;font-size:12px}#iztem-measurement-settings{margin-bottom:105px}}';
    document.head.appendChild(style);
    const box = document.createElement('section');
    box.id = 'iztem-consent';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-labelledby', 'iztem-consent-title');
    box.innerHTML = '<h2 id="iztem-consent-title">Ziyaret ölçümü tercihiniz</h2><p class="long">Ziyaretleri ve iletişim düğmesi tıklamalarını Google Analytics ve Google Ads reklam ölçümü ile ölçmemize izin verir misiniz? Ölçüm çerezleri onayınızla kullanılır, kişiselleştirilmiş reklam için kullanılmaz. Mesaj içeriğiniz ölçüme eklenmez. Tercihinizi sayfanın altından değiştirebilirsiniz.</p><p class="short">Ziyaretleri Google Analytics ve Google Ads ile ölçmemize izin verir misiniz? Mesajlarınız ölçülmez.</p><div class="choices"><button type="button" data-choice="denied">İzin verme</button><button type="button" data-choice="granted">İzin ver</button></div>';
    box.hidden = choice === 'granted' || choice === 'denied';
    box.addEventListener('click', function (event) {
      const button = event.target.closest('button[data-choice]');
      if (!button) return;
      const wasStarted = started;
      choice = button.dataset.choice;
      try { localStorage.setItem(storageKey, choice); } catch (_) {}
      box.hidden = true;
      if (choice === 'granted') {
        window['ga-disable-' + measurementId] = false;
        if (started) gtag('consent', 'update', { analytics_storage: 'granted', ad_storage: 'granted', ad_user_data: 'granted' });
        start();
      } else {
        window['ga-disable-' + measurementId] = true;
        if (started) gtag('consent', 'update', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied' });
        clearCookies();
        // Unload the tag when withdrawing consent so it makes no further requests.
        if (wasStarted) { location.reload(); return; }
      }
      if (returnFocus) { returnFocus.focus(); returnFocus = null; }
    });
    document.body.appendChild(box);
    const settings = document.createElement('button');
    settings.id = 'iztem-measurement-settings';
    settings.type = 'button';
    settings.textContent = 'Ölçüm tercihleri';
    settings.addEventListener('click', function () {
      returnFocus = settings;
      box.hidden = false;
      box.querySelector('button').focus();
    });
    (document.querySelector('footer') || document.body).appendChild(settings);
  }
  start();
  function carryAll() { document.querySelectorAll('a[href]').forEach(carryClickIds); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', carryAll); else carryAll();
  buildPreferences();
})();
