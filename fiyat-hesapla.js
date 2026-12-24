/* İZTEM fiyat hesaplama aracı – 2026 başlangıç fiyatları.
   Kullanım: <div data-fiyat-hesapla data-bolge="Çiğli" data-uzak="0"></div>
   Araç koltuğu: <div data-fiyat-hesapla data-tur="arac"></div>
   data-cubuk: telefonda sabit alt çubuktaki WhatsApp düğmesi seçimi ve toplamı taşır. */
(function () {
  var URUNLER = [
    ['tekli', 'Tekli koltuk / berjer', 800],
    ['uclu', 'Üçlü kanepe', 1250],
    ['ikili', 'İkili kanepe', 1250],
    ['cekyat', 'Çekyat', 1250],
    ['chester', 'Chester (kapitone) kanepe', 1750],
    ['l', 'L / köşe koltuk', 2250],
    ['lminder', 'Sırt minderli L / köşe koltuk', 2750],
    ['u', 'U köşe / büyük köşe takımı', 3500],
    ['takim', 'Koltuk takımı (3+3+1, 3+2+1)', 2500],
    ['takim4', 'Koltuk takımı (3+3+1+1, 3+2+1+1)', 3300], // takım 2.500 + tekli 800
    ['chtakim', 'Chester koltuk takımı', 3500],
    ['sandalye', 'Kumaş sandalye (koltukla birlikte)', 150],
    ['tekyatak', 'Tek kişilik yatak', 1000],
    ['ciftyatak', 'Çift kişilik yatak', 1500]
  ];
  var EKLER = [
    ['leke', 'Eski leke var'],
    ['hayvan', 'Evcil hayvan lekesi veya kokusu'],
    ['kumas', 'Kadife, keten, tay tüyü veya açık renk kumaş']
  ];
  var DIGER = ['chester', 'u', 'chtakim', 'sandalye', 'tekyatak', 'ciftyatak'];
  var TEL = '905438108096';
  var SANDALYE_MIN = 1500; // sadece sandalye işi: 10 adede kadar 1.500 TL
  // Tek tek seçilen parçalar standart takım (3+3+1 veya 3+2+1) ediyorsa kaç takım çıktığını bulur.
  // Takım: en az biri üçlü iki kanepe + bir tekli. Çekyat, chester, L ve minderli modeller takıma girmez.
  function takimSay(a) { return Math.min(a.tekli, Math.floor((a.uclu + a.ikili) / 2), a.uclu); }
  function fiyat(k) { for (var i = 0; i < URUNLER.length; i++) if (URUNLER[i][0] === k) return URUNLER[i][2]; return 0; }
  function hesapla(a, ayniTakim) {
    var top = 0, cesit = 0;
    URUNLER.forEach(function (u) { if (a[u[0]]) { top += a[u[0]] * u[2]; cesit++; } });
    var takim = takimSay(a), n = ayniTakim ? takim : 0;
    top -= n * (2 * fiyat('uclu') + fiyat('tekli') - fiyat('takim'));
    var sadeceSandalye = a.sandalye > 0 && cesit === 1;
    if (sadeceSandalye && top < SANDALYE_MIN) top = SANDALYE_MIN;
    return { toplam: top, takim: n, olasiTakim: takim, sadeceSandalye: sadeceSandalye };
  }
  window.iztemKoltukHesapla = hesapla;
  // Müşteriye gösterilen döküm: her satır [ad, adet, satır tutarı]. Satırların toplamı her zaman
  // hesapla() sonucuna eşittir; fiyat burada hesaplanmaz, yalnızca açıklanır.
  var KISA = { takim: 'Koltuk takımı', sandalye: 'Kumaş sandalye' };
  function dokum(a, h) {
    if (h.sadeceSandalye) {
      return [['Kumaş sandalye' + (h.toplam > a.sandalye * fiyat('sandalye') ? ' (en az iş bedeli)' : ''), a.sandalye, h.toplam]];
    }
    var kalan = {}, satir = [];
    URUNLER.forEach(function (u) { kalan[u[0]] = a[u[0]] || 0; });
    if (h.takim) {
      var ikiliTakim = Math.min(kalan.ikili, h.takim), ucluTakim = h.takim - ikiliTakim;
      kalan.tekli -= h.takim; kalan.ikili -= ikiliTakim; kalan.uclu -= ikiliTakim + 2 * ucluTakim;
      if (ucluTakim) satir.push(['Koltuk takımı (3+3+1)', ucluTakim, ucluTakim * fiyat('takim')]);
      if (ikiliTakim) satir.push(['Koltuk takımı (3+2+1)', ikiliTakim, ikiliTakim * fiyat('takim')]);
    }
    // 3+3+1+1 hazır seçeneği de takım ve ilave berjer olarak açıklanır.
    if (kalan.takim4) satir.push([KISA.takim, kalan.takim4, kalan.takim4 * fiyat('takim')],
      ['İlave berjer', kalan.takim4, kalan.takim4 * (fiyat('takim4') - fiyat('takim'))]);
    kalan.takim4 = 0;
    var takimVar = satir.length > 0;
    URUNLER.forEach(function (u) {
      var n = kalan[u[0]]; if (!n) return;
      var ad = KISA[u[0]] || u[1];
      if (takimVar && u[0] === 'tekli') ad = 'İlave berjer';
      else if (takimVar && (u[0] === 'uclu' || u[0] === 'ikili')) ad = 'İlave ' + kucuk(u[1]);
      satir.push([ad, n, n * u[2]]);
    });
    return satir;
  }
  window.iztemKoltukDokum = dokum;
  // Hesaplayıcı kullanımı sayfa başına bir kez ölçülür (dönüşüm değildir, izin yoksa gönderilmez).
  var olculdu = false;
  function olc() { if (!olculdu && window.iztemOlcum && window.iztemOlcum('fiyat_hesaplama', {})) olculdu = true; }
  function kucuk(t) { return t.toLocaleLowerCase('tr-TR').replace(/(^| )l \//, '$1L /').replace(/^u köşe/, 'U köşe').replace(' (koltukla birlikte)', ''); }
  function tl(n) { return n.toLocaleString('tr-TR') + ' TL'; }
  function css() {
    if (document.getElementById('fh-css')) return;
    var st = document.createElement('style'); st.id = 'fh-css';
    st.textContent =
      '.fh{background:#fff;border:1px solid #e4dfd5;border-radius:18px;padding:18px;margin:18px 0;max-width:820px;color:#121417}' +
      '.fh h3{margin:0 0 4px;font-size:1.2rem}.fh .fh-sub{margin:0 0 14px;opacity:.75;font-size:.95rem}' +
      '.fh-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid #f0ece4}' +
      '.fh-row span small{display:block;opacity:.65;font-size:.85rem}' +
      '.fh-step{display:flex;align-items:center;gap:6px;flex-shrink:0}' +
      '.fh-step button{width:44px;height:44px;border-radius:50%;border:1px solid #cfc8bb;background:#f7f4ee;font-size:20px;line-height:1;cursor:pointer;color:#121417}' +
      '.fh-step output{min-width:22px;text-align:center;font-weight:700}' +
      '.fh-ek{margin:14px 0 4px}.fh-ek label{display:flex;gap:8px;align-items:center;padding:5px 0;font-size:.95rem}' +
      '.fh-ek input{width:18px;height:18px}' +
      '.fh-sum{margin:16px 0 10px;padding:14px;border-radius:14px;background:#121417;color:#fff}' +
      '.fh-sum b{display:block;font-size:1.45rem;color:#F2B300;margin-top:2px}' +
      '.fh-sum small{display:block;margin-top:4px;font-size:.9rem;color:#c3cad0}.fh-dk[hidden],.fh-takim[hidden]{display:none}' +
      '.fh-dk{list-style:none;margin:0 0 10px;padding:0 0 10px;border-bottom:1px solid #ffffff2e;font-size:.95rem}.fh-dk li{display:flex;justify-content:space-between;gap:14px;padding:2px 0}.fh-dk span:last-child{white-space:nowrap;font-weight:700}' +
      '.fh-diger{border-bottom:1px solid #f0ece4}.fh-diger summary{padding:14px 0;font-weight:700;cursor:pointer}.fh-diger .fh-row:last-child{border-bottom:0}' +
      '.fh-takim{display:flex;gap:10px;align-items:flex-start;margin:14px 0 0;padding:12px 14px;border-radius:12px;background:#fbf3d9;font-weight:600;font-size:.95rem}.fh-takim input{width:20px;height:20px;flex:none;margin:1px 0 0}' +
      '.fh-note{font-size:.88rem;opacity:.75;margin:8px 0 0}' +
      '.fh .b{width:100%;justify-content:center;margin-top:6px}' +
      '@media(max-width:700px){.fh-sum{position:sticky;bottom:calc(76px + env(safe-area-inset-bottom));z-index:5;padding:11px 14px;box-shadow:0 0 0 4px #fff}.fh-sum b{font-size:1.3rem}body:has(#iz-cb:not([hidden])) .fh:not(dialog *) .fh-sum{bottom:calc(82px + 104px + env(safe-area-inset-bottom))}' +
      // data-cubuk: toplam alt çubukta göründüğü için kutu yerinde durur, seçeneklerin üstüne binmez.
      '.hes [data-cubuk] .fh:not(.fh-bos) .fh-sum{position:static;box-shadow:none}}' +
      '.mbar .fh-cb{display:block;line-height:1.2;text-align:left}.mbar .fh-cb small{display:block;font-size:12.5px;font-weight:600}';
    document.head.appendChild(st);
  }

  var ARAC = [
    ['2', '2 koltuk (ön koltuklar)', 1500],
    ['4', '4 koltuk', 1800],
    ['5', '5 koltuk (tam otomobil)', 2000],
    ['7', '7–8 koltuk (7 kişilik, minivan)', 3500],
    ['servis', 'Servis aracı, minibüs (9+ koltuk)', 0]
  ];
  var ARAC_EK = [['taban', 'Taban (paspas altı)'], ['tavan', 'Tavan döşemesi'], ['kapi', 'Kapı döşemeleri'], ['bagaj', 'Bagaj'], ['deri', 'Deri veya alcantara koltuk']];
  function buildArac(el) {
    var html = '<div class="fh"><h3>Araç Koltuğu Fiyat Hesapla</h3><p class="fh-sub">Koltuk sayısını ve istediğiniz ek alanları seçin, başlangıç fiyatını görün ve WhatsApp’tan fiyat isteyin.</p><div class="fh-ek" style="margin-top:0"><b>Yıkanacak koltuk sayısı:</b>';
    ARAC.forEach(function (a, i) {
      html += '<label><input type="radio" name="fh-arac" data-a="' + a[0] + '"' + (i === 2 ? ' checked' : '') + '> ' + a[1] + (a[2] ? ' — ' + tl(a[2]) + '’den' : ' — fotoğrafla, toplu işe indirimli') + '</label>';
    });
    html += '</div><div class="fh-ek"><b>Ek alanlar (isteğe bağlı):</b>';
    ARAC_EK.forEach(function (e) { html += '<label><input type="checkbox" data-e="' + e[0] + '"> ' + e[1] + '</label>'; });
    html += '</div><div class="fh-sum" aria-live="polite">Koltuklar için başlangıç fiyatı<b data-t>0 TL</b></div>' +
      '<a class="b b-wa b-lg" data-wa href="https://wa.me/' + TEL + '" rel="noopener noreferrer" target="_blank">WhatsApp’tan Fiyat İste</a>' +
      '<p class="fh-note">2026 başlangıç fiyatlarıdır. Taban, tavan, kapı ve bagaj ayrıca fiyatlanır; işin kapsamına göre toplam 1.500 TL ile 7.000 TL arasında değişir. Kesin fiyat koltukların ve aracın fotoğrafına göre bildirilir.</p></div>';
    el.innerHTML = html;
    function guncelle() {
      var sec = null;
      ARAC.forEach(function (a) { if (el.querySelector('[data-a="' + a[0] + '"]').checked) sec = a; });
      var ekler = [];
      ARAC_EK.forEach(function (e) { if (el.querySelector('[data-e="' + e[0] + '"]').checked) ekler.push(kucuk(e[1])); });
      el.querySelector('[data-t]').textContent = sec && sec[2] ? tl(sec[2]) + '’den' + (ekler.length ? ' + ek alanlar' : '') : 'Fotoğrafla teklif';
      var msg = 'Merhaba İZTEM, aracımın koltuklarını yıkatmak istiyorum.';
      if (sec) msg += '\nKoltuk: ' + kucuk(sec[1]);
      if (ekler.length) msg += '\nEk alanlar: ' + ekler.join(', ');
      if (sec && sec[2]) msg += '\nSitedeki başlangıç fiyatı: ' + tl(sec[2]) + (ekler.length ? ' + ek alanlar' : '');
      msg += '\nAraç modeli: \nİlçe/Mahalle: \nFotoğraflarını gönderiyorum.';
      el.querySelector('[data-wa]').href = 'https://wa.me/' + TEL + '?text=' + encodeURIComponent(msg);
    }
    el.addEventListener('change', function () { guncelle(); olc(); });
    guncelle();
  }
  function build(el) {
    if (el.getAttribute('data-tur') === 'arac') return buildArac(el);
    var bolge = el.getAttribute('data-bolge') || '';
    var uzak = el.getAttribute('data-uzak') === '1';
    var kisa = el.hasAttribute('data-kisa'); // az seçilen ürünler açılır listede durur
    var once = (el.getAttribute('data-once') || '').split(',').filter(Boolean); // yalnız bu ürünler açık listede durur
    var adet = {};
    var html = '<div class="fh"><h3>Fiyat Hesapla</h3><p class="fh-sub">Yıkatmak istediklerinizi seçin, başlangıç fiyatını görün ve tek dokunuşla WhatsApp’tan fiyat isteyin.</p>';
    var satir = { ana: '', diger: '' };
    var sira = URUNLER.slice().sort(function (a, b) { var x = once.indexOf(a[0]), y = once.indexOf(b[0]); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); });
    sira.forEach(function (u) {
      adet[u[0]] = 0;
      satir[(once.length ? once.indexOf(u[0]) < 0 : kisa && DIGER.indexOf(u[0]) > -1) ? 'diger' : 'ana'] += '<div class="fh-row"><span>' + u[1] + '<small>' + tl(u[2]) + '’den</small></span>' +
        '<span class="fh-step"><button type="button" data-k="' + u[0] + '" data-d="-1" aria-label="' + u[1] + ' azalt">−</button>' +
        '<output id="fh-' + u[0] + '-' + Math.random().toString(36).slice(2, 7) + '" data-o="' + u[0] + '">0</output>' +
        '<button type="button" data-k="' + u[0] + '" data-d="1" aria-label="' + u[1] + ' artır">+</button></span></div>';
    });
    html += satir.ana + (satir.diger ? '<details class="fh-diger"><summary>' + (once.length ? 'Diğer koltuk, sandalye ve yatakları ekle' : 'Chester, U köşe, sandalye ve yatak ekle') + '</summary>' + satir.diger + '</details>' : '');
    html += '<label class="fh-takim" data-tk hidden><input type="checkbox" checked data-ayni><span></span></label>';
    html += '<div class="fh-ek"><b>Varsa işaretleyin:</b>';
    EKLER.forEach(function (e) { html += '<label><input type="checkbox" data-e="' + e[0] + '"> ' + e[1] + '</label>'; });
    html += '</div><div class="fh-sum" aria-live="polite"><ul class="fh-dk" data-dk hidden></ul><span data-tb>Başlangıç toplamı</span><b data-t>0 TL</b></div>' +
      '<a class="b b-wa b-lg" data-wa href="https://wa.me/' + TEL + '" rel="noopener noreferrer" target="_blank">WhatsApp’tan Fiyat İste</a>' +
      '<p class="fh-note" data-sn style="display:none">Sadece sandalye yıkatılan işlerde başlangıç fiyatı 1.500 TL’dir (10 adede kadar). Koltuk veya yatakla birlikte sandalye adet başı 150 TL’den.</p>' +
      '<p class="fh-note">Bu tutar 2026 başlangıç fiyatıdır' + (bolge ? (uzak ? '; ' + bolge + ' için yol ücreti fiyat bildirilirken ayrıca yazılır' + (bolge === 'Bergama' ? '' : ', 4.000 TL ve üzeri işlerde alınmaz') : '; ' + bolge + ' için yol ücreti alınmaz') : '') +
      '. İşaretlediğiniz durumlar, minder sayısı ve kumaş fiyatı artırabilir. Kesin fiyat, göndereceğiniz fotoğraflara göre bildirilir.</p></div>';
    el.innerHTML = html;
    // Alt çubuktaki WhatsApp düğmesi: seçim varken bu mesajı, seçim yokken sayfanın hazır mesajını açar.
    var cubuk = el.hasAttribute('data-cubuk') ? document.querySelector('.mbar a[data-mesaj]') : null;
    var cubukYazi = cubuk ? cubuk.textContent.trim() : '', cubukSpan = null;
    function cubukYaz(top, adres) {
      if (!cubuk || (!top && !cubukSpan)) return;
      if (!cubukSpan) {
        cubukSpan = document.createElement('span'); cubukSpan.className = 'fh-cb';
        cubuk.replaceChild(cubukSpan, cubuk.lastChild);
      }
      cubukSpan.textContent = cubukYazi;
      if (top) {
        var k = document.createElement('small'); k.textContent = 'Seçiminiz: ' + tl(top) + '’den';
        cubukSpan.appendChild(k); cubuk.href = adres;
      } else if (window.iztemMesaj) {
        cubuk.href = 'https://wa.me/' + TEL + '?text=' + encodeURIComponent(window.iztemMesaj(
          cubuk.getAttribute('data-mesaj'), document.body.getAttribute('data-yer') || '', cubuk.getAttribute('data-nesne')));
      }
    }
    function guncelle() {
      var liste = [];
      var h = hesapla(adet, el.querySelector('[data-ayni]').checked), top = h.toplam;
      URUNLER.forEach(function (u) {
        var n = adet[u[0]]; if (n > 0) liste.push(n + ' ' + kucuk(u[1]));
        el.querySelector('[data-o="' + u[0] + '"]').textContent = n;
      });
      var tk = el.querySelector('[data-tk]'), dk = el.querySelector('[data-dk]');
      tk.hidden = !h.olasiTakim;
      tk.querySelector('span').textContent = 'Kanepeler ve tekli koltuk aynı takımın parçası (takım fiyatı uygulanır)';
      // Tek parçada döküm gereksiz; birden fazla parça, adet veya takım varsa satır satır gösterilir.
      var satirlar = dokum(adet, h);
      dk.hidden = !(satirlar.length > 1 || (satirlar[0] && (satirlar[0][1] > 1 || h.takim || h.sadeceSandalye)));
      dk.innerHTML = dk.hidden ? '' : satirlar.map(function (x) {
        return '<li><span>' + (x[1] > 1 ? x[1] + ' × ' : '') + x[0] + '</span><span>' + tl(x[2]) + '</span></li>';
      }).join('');
      var ekler = [];
      EKLER.forEach(function (e) { if (el.querySelector('[data-e="' + e[0] + '"]').checked) ekler.push(kucuk(e[1])); });
      el.querySelector('[data-t]').textContent = top ? tl(top) + '’den' : '0 TL';
      el.querySelector('.fh').classList.toggle('fh-bos', !top);
      el.querySelector('[data-sn]').style.display = h.sadeceSandalye ? '' : 'none';
      var yer = document.body.getAttribute('data-yer') || bolge;
      var msg = 'Merhaba İZTEM, koltuk yıkama için fiyat ve randevu bilgisi almak istiyorum.';
      if (yer) msg += '\nİlçe/Mahalle: ' + yer;
      if (liste.length) msg += '\nYıkanacaklar: ' + liste.join(', ') + (h.takim ? ' (aynı takım)' : '');
      if (ekler.length) msg += '\nDurum: ' + ekler.join(', ');
      if (top) msg += '\nSitedeki başlangıç toplamı: ' + tl(top);
      msg += '\nFotoğraflarını gönderiyorum.';
      var adres = 'https://wa.me/' + TEL + '?text=' + encodeURIComponent(msg);
      el.querySelector('[data-wa]').href = adres;
      cubukYaz(top, adres);
    }
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-k]'); if (!b) return;
      var k = b.getAttribute('data-k'); adet[k] = Math.max(0, Math.min(20, adet[k] + parseInt(b.getAttribute('data-d'), 10)));
      guncelle(); olc();
    });
    el.addEventListener('change', function () { guncelle(); olc(); });
    guncelle();
  }
  function init() { css(); var els = document.querySelectorAll('[data-fiyat-hesapla]'); for (var i = 0; i < els.length; i++) build(els[i]); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
