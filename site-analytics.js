/* İZTEM GA4: consent-based page and contact-button measurement (v2).
 * v2: Google Ads click ids (gclid/gbraid/wbraid) are carried to internal links for the
 * session, WhatsApp messages from an ad visit end with "(G)", consent covers GA + Ads
 * storage, and withdrawing consent also removes _gcl_ cookies. No Ads (AW-) tag is added. */
/* İZTEM çerez tercihleri ve ölçüm (v3, Aralık 2026).
 * Kategoriler: zorunlu (her zaman), analitik (Google Analytics 4), reklam (Google Ads
 * dönüşüm ölçümü). Ziyaretçi analitik veya reklam kategorisine izin vermeden Google
 * etiketi yüklenmez ve Google'a hiçbir istek gönderilmez. Tercih bu tarayıcıda
 * "iztem.cerez-tercihi.v3" anahtarıyla saklanır; izin geri çekilince Google çerezleri
 * silinir ve sayfa yeniden yüklenerek etiket kaldırılır. Ayrı bir Google Ads (AW-) etiketi yoktur. */
(function () {
  'use strict';
  if (window.iztemMeasurementLoaded) return;
  window.iztemMeasurementLoaded = true;
  const measurementId = 'G-2502QCTWEQ';
  const storageKey = 'iztem.cerez-tercihi.v3';
  const oldKeys = ['iztem.analytics-consent.v2'];
  const clickKey = 'iztem.ad-click';
  const clickIds = ['gclid', 'gbraid', 'wbraid'];
  const adMark = ' (G)';
  const production = ['iztem.com.tr', 'www.iztem.com.tr'].includes(location.hostname);
  let pref = null; // {analitik:bool, reklam:bool, t:ISO}
  let started = false;
  let returnFocus = null;
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) { const p = JSON.parse(raw); if (p && typeof p.analitik === 'boolean' && typeof p.reklam === 'boolean') pref = p; }
    // Eski tek seçenekli onay yeni kategorilerle yeniden sorulur.
    oldKeys.forEach(function (k) { localStorage.removeItem(k); });
  } catch (_) { /* Site remains usable without storage. */ }
  const allowA = () => !!(pref && pref.analitik);
  const allowR = () => !!(pref && pref.reklam);
  const enabled = () => production && (allowA() || allowR());
  function gtag() { window.dataLayer.push(arguments); }
  const attributionParams = ['gclid', 'gbraid', 'wbraid', 'gad_source', 'gad_campaignid',
    'utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_term', 'utm_content'];
  function attributionLocation() {
    const kept = new URLSearchParams();
    try {
      const current = new URLSearchParams(location.search);
      attributionParams.forEach(function (name) {
        if (!allowR() && clickIds.concat(['gad_source', 'gad_campaignid']).includes(name)) return;
        const value = current.get(name);
        if (value) kept.set(name, value.slice(0, 200));
      });
    } catch (_) { /* Fall back to the bare page address. */ }
    const query = kept.toString();
    return location.origin + location.pathname + (query ? '?' + query : '');
  }
  // Google Ads tıklama kimlikleri yalnızca reklam izniyle okunur ve bu sekme oturumunda tutulur.
  const adClick = new URLSearchParams();
  let fromAds = false;
  function captureClick() {
    if (!allowR()) return;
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
    fromAds = adClick.toString() !== '';
  }
  captureClick();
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
  function consentState() {
    return {
      analytics_storage: allowA() ? 'granted' : 'denied',
      ad_storage: allowR() ? 'granted' : 'denied',
      ad_user_data: allowR() ? 'granted' : 'denied',
      ad_personalization: 'denied'
    };
  }
  function start() {
    if (!enabled() || started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = gtag;
    gtag('consent', 'default', consentState());
    if (!allowR()) gtag('set', 'ads_data_redaction', true);
    gtag('js', new Date());
    // Do not attach neighbourhoods, message contents or form values. Only campaign
    // attribution parameters are kept; ad click ids only with advertising consent.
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
  // Hesaplayıcı (üç hizmet) ve klima videosu gibi dönüşüm sayılmayan etkileşimler. İzin yoksa
  // hiçbir şey gönderilmez (false döner). Adres, mahalle ve mesaj metni gönderilmez.
  window.iztemOlcum = function (name, extra) {
    if (!enabled() || !started || !['fiyat_hesaplama', 'video_izleme'].includes(name)) return false;
    const page = (document.body && document.body.dataset) || {};
    const params = { send_to: measurementId, page_path: location.pathname };
    if (page.service) params.service = page.service;
    if (page.district) params.district = page.district;
    gtag('event', name, Object.assign(params, extra || {}));
    return true;
  };
  let lastContact = { key: '', t: 0 };
  function position(anchor) {
    if (anchor.id === 'quote-link') return 'quote_form';
    if (anchor.closest('.mobile-actions,.mobile-bar,.floating-wa,.zs-mbar')) return 'mobile_contact';
    if (anchor.closest('header')) return 'header';
    if (anchor.closest('footer')) return 'footer';
    if (anchor.closest('.hero,.service-hero,.hero-section')) return 'hero';
    return 'content';
  }
  document.addEventListener('click', function (event) {
    const video = event.target.closest && event.target.closest('[data-yt]');
    if (video) {
      if (document.body.dataset.service === 'klima_temizligi') window.iztemOlcum('video_izleme', { video_id: video.dataset.yt });
      return;
    }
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
      let send = true;
      if (page.service === 'klima_temizligi') {
        // Tek tıklama = tek olay. Talep türü ayrı olay değil parametredir; çift dönüşüm oluşmaz.
        params.talep_turu = anchor.dataset.talep || 'genel';
        if (anchor.dataset.klima) params.klima_sayisi = anchor.dataset.klima;
      }
      // Aynı düğmeye 3 saniye içinde tekrar dokunmak yeni bir iletişim sayılmaz (bütün sayfalar).
      const key = params.contact_method + params.contact_position + (params.talep_turu || ''), now = Date.now();
      send = !(lastContact.key === key && now - lastContact.t < 3000);
      if (send) lastContact = { key: key, t: now };
      if (send) gtag('event', whatsapp ? 'whatsapp_click' : 'phone_click', params);
    }
    // Form messages stay outside href, so automatic outbound-link measurement cannot read them.
    if (whatsapp && anchor.dataset.waMessage && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      const message = fromAds ? markText(anchor.dataset.waMessage) : anchor.dataset.waMessage;
      window.open('https://wa.me/905438108096?text=' + encodeURIComponent(message), '_blank', 'noopener,noreferrer');
    }
  });
  function clearCookies(analytics, ads) {
    document.cookie.split(';').forEach(function (part) {
      const name = part.split('=')[0].trim();
      const isA = /^_ga(?:_|$)/.test(name), isR = /^_gcl_/.test(name);
      if (!((analytics && isA) || (ads && isR))) return;
      ['', '; domain=iztem.com.tr', '; domain=.iztem.com.tr', '; domain=www.iztem.com.tr'].forEach(function (domain) {
        document.cookie = name + '=; Max-Age=0; path=/' + domain + '; SameSite=Lax';
      });
    });
  }
  function save(analitik, reklam) {
    const before = { a: allowA(), r: allowR() };
    pref = { analitik: !!analitik, reklam: !!reklam, t: new Date().toISOString(), surum: 3 };
    try { localStorage.setItem(storageKey, JSON.stringify(pref)); } catch (_) {}
    banner.hidden = true; closeDialog();
    const lostA = before.a && !pref.analitik, lostR = before.r && !pref.reklam;
    if (lostR) { try { sessionStorage.removeItem(clickKey); } catch (_) {} }
    if (pref.reklam && !before.r) { captureClick(); carryAll(); }
    if (lostA || lostR) {
      window['ga-disable-' + measurementId] = !(pref.analitik || pref.reklam);
      if (started) gtag('consent', 'update', consentState());
      clearCookies(lostA, lostR);
      // İzin geri çekildiyse etiketi sayfadan kaldırmak için yeniden yükle.
      if (started) { location.reload(); return; }
    } else if (started) {
      gtag('consent', 'update', consentState());
    } else {
      start();
    }
    if (returnFocus) { returnFocus.focus(); returnFocus = null; }
  }
  const css = '#iz-cb,#iz-cd{font:14px/1.5 Figtree,"Segoe UI",Arial,sans-serif;color:#121417}' +
    '#iz-cb{position:fixed;z-index:1000;left:16px;bottom:18px;max-width:600px;padding:14px 16px;background:#fff;border:1px solid #d9d3c7;border-radius:14px;box-shadow:0 10px 35px #1214172e}' +
    '#iz-cb[hidden],#iz-cd[hidden]{display:none}#iz-cb .iz-s{display:none}' +
    '#iz-cb p{margin:0 0 10px;font-size:13.5px;color:#3d444b}#iz-cb a,#iz-cd a{color:#121417;text-decoration:underline}' +
    '.iz-cb-row{display:flex;flex-wrap:wrap;gap:8px}' +
    '#iz-cb button,#iz-cd button{min-height:42px;padding:8px 14px;border-radius:10px;font:700 13.5px Figtree,"Segoe UI",Arial,sans-serif;cursor:pointer;border:1.5px solid #121417;background:#121417;color:#fff}' +
    '#iz-cb .iz-ghost,#iz-cd .iz-ghost{background:#fff;color:#121417;border-color:#b9b2a5}' +
    '#iz-cb button:focus-visible,#iz-cd button:focus-visible,#iz-cd input:focus-visible{outline:3px solid #f2b300;outline-offset:2px}' +
    '#iz-cd{position:fixed;inset:0;z-index:1001;background:#12141799;display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.iz-cd-box{background:#fff;border-radius:18px;max-width:560px;width:100%;max-height:calc(100vh - 32px);overflow:auto;padding:22px}' +
    '.iz-cd-box h2{font:750 20px/1.25 "Bricolage Grotesque",Figtree,sans-serif;margin:0 0 8px}' +
    '.iz-cd-box>p{margin:0 0 14px;font-size:14px;color:#3d444b}' +
    '.iz-cat{border:1px solid #e4dfd5;border-radius:12px;padding:12px 14px;margin:0 0 10px}' +
    '.iz-cat label{display:flex;justify-content:space-between;align-items:center;gap:12px;font-weight:700;font-size:15px;cursor:pointer}' +
    '.iz-cat p{margin:6px 0 0;font-size:13px;color:#5a626a}' +
    '.iz-cat input{width:22px;height:22px;flex:none;accent-color:#121417}' +
    '.iz-cd-act{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.iz-cd-act button{flex:1 1 150px}' +
    '@media(max-width:700px){#iz-cb{left:8px;right:8px;bottom:calc(74px + env(safe-area-inset-bottom));max-width:none;padding:9px 10px;border-radius:12px}#iz-cb .iz-l{display:none}#iz-cb .iz-s{display:inline}' +
    '#iz-cb p{font-size:12.5px;line-height:1.4;margin-bottom:7px}.iz-cb-row{gap:6px;flex-wrap:nowrap}#iz-cb button{flex:1 1 0;min-height:38px;padding:5px 6px;font-size:12px;white-space:nowrap}' +
    '.iz-cd-box{padding:18px}}';
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const banner = document.createElement('section');
  banner.id = 'iz-cb';
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', 'Çerez tercihleri');
  banner.innerHTML = '<p><span class="iz-l">Sitenin çalışması için zorunlu olanlar dışında, ziyaret ölçümü (Google Analytics) ve reklam ölçümü (Google Ads) için çerez kullanmak istiyoruz. Bunlar yalnızca izninizle çalışır.</span><span class="iz-s">Ziyaret ve reklam ölçümü için izninizle çerez kullanıyoruz.</span> <a href="/cerez-politikasi/">Ayrıntılar</a></p>' +
    '<div class="iz-cb-row"><button type="button" class="iz-ghost" data-cb="ayar">Tercihleri Yönet</button><button type="button" data-cb="red">Tümünü Reddet</button><button type="button" data-cb="kabul">Tümünü Kabul Et</button></div>';
  banner.hidden = !!pref;
  const dialog = document.createElement('div');
  dialog.id = 'iz-cd'; dialog.hidden = true;
  dialog.innerHTML = '<div class="iz-cd-box" role="dialog" aria-modal="true" aria-labelledby="iz-cd-t">' +
    '<h2 id="iz-cd-t">Çerez Tercihleri</h2><p>Hangi çerez kategorilerine izin verdiğinizi seçin. Tercihinizi istediğiniz zaman sayfanın altındaki “Çerez Tercihleri” bağlantısından değiştirebilir veya geri alabilirsiniz. Ayrıntılar: <a href="/cerez-politikasi/">Çerez Politikası</a>.</p>' +
    '<div class="iz-cat"><label>Zorunlu<input type="checkbox" checked disabled></label><p>Sitenin çalışması ve çerez tercihinizin hatırlanması için gereklidir; kapatılamaz.</p></div>' +
    '<div class="iz-cat"><label for="iz-c-a">Analitik<input type="checkbox" id="iz-c-a"></label><p>Google Analytics 4 ile hangi sayfaların ziyaret edildiğini ve iletişim düğmelerine kaç kez tıklandığını ölçeriz. Google LLC tarafından sağlanır; veriler yurt dışında işlenir.</p></div>' +
    '<div class="iz-cat"><label for="iz-c-r">Reklam<input type="checkbox" id="iz-c-r"></label><p>Google Ads reklamlarından gelen ziyaretlerin WhatsApp veya telefonla iletişime dönüşüp dönüşmediğini ölçeriz. Kişiselleştirilmiş reklam için kullanılmaz. Google LLC tarafından sağlanır; veriler yurt dışında işlenir.</p></div>' +
    '<div class="iz-cd-act"><button type="button" data-cd="red">Tümünü Reddet</button><button type="button" class="iz-ghost" data-cd="kaydet">Seçimleri Kaydet</button><button type="button" data-cd="kabul">Tümünü Kabul Et</button></div></div>';
  function openDialog(from) {
    returnFocus = from || document.activeElement;
    dialog.querySelector('#iz-c-a').checked = allowA();
    dialog.querySelector('#iz-c-r').checked = allowR();
    dialog.hidden = false;
    dialog.querySelector('#iz-c-a').focus();
  }
  function closeDialog() { dialog.hidden = true; }
  banner.addEventListener('click', function (e) {
    const b = e.target.closest('button[data-cb]'); if (!b) return;
    if (b.dataset.cb === 'kabul') save(true, true);
    else if (b.dataset.cb === 'red') save(false, false);
    else openDialog(b);
  });
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) { closeDialog(); if (returnFocus) returnFocus.focus(); return; }
    const b = e.target.closest('button[data-cd]'); if (!b) return;
    if (b.dataset.cd === 'kabul') save(true, true);
    else if (b.dataset.cd === 'red') save(false, false);
    else save(dialog.querySelector('#iz-c-a').checked, dialog.querySelector('#iz-c-r').checked);
  });
  dialog.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeDialog(); if (returnFocus) returnFocus.focus(); } });
  // Sayfadaki "Çerez Tercihleri" bağlantıları (alt bilgi, çerez politikası sayfası).
  document.addEventListener('click', function (e) {
    const t = e.target.closest && e.target.closest('[data-cerez-tercihleri],a[href="#cerez-tercihleri"]');
    if (!t) return; e.preventDefault(); openDialog(t);
  });
  window.iztemCerezTercihleri = function () { openDialog(); };
  function mount() { document.body.appendChild(banner);
  // Telefonda çubuk, ilk ekrandaki ana WhatsApp/Ara düğmesinin üstüne gelecekse ilk kaydırmaya kadar bekler. İzin yokken ölçüm yine yapılmaz.
  if (!pref && window.innerWidth <= 700 && window.scrollY < 10) {
    const k = banner.getBoundingClientRect();
    const ortulen = [...document.querySelectorAll('main a[href*="wa.me"], main a[href^="tel:"]')].some(function (a) {
      const r = a.getBoundingClientRect(); return r.width && r.top < k.bottom && r.bottom > k.top;
    });
    if (ortulen) {
      banner.hidden = true;
      const goster = function () {
        if (window.scrollY < 120) return;
        window.removeEventListener('scroll', goster);
        if (!pref) banner.hidden = false;
      };
      window.addEventListener('scroll', goster, { passive: true });
    }
  } document.body.appendChild(dialog); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  start();
  function carryAll() { document.querySelectorAll('a[href]').forEach(carryClickIds); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', carryAll); else carryAll();
})();
