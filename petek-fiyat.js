/* İZTEM petek temizliği fiyatları ve fiyat hesaplayıcı.
   FİYATLAR YALNIZCA BU DOSYADAN DEĞİŞTİRİLİR. Sayfalardaki fiyat yazıları
   (data-pf="...") ve fiyat tabloları (data-pf-tablo) bu listeden doldurulur.
   Sayfaların HTML'indeki fiyatlar arama motorları ve JavaScript kapalı tarayıcılar
   içindir; bu dosyada değişiklik yapıldıktan sonra sayfalar petek-gen.py ile
   (Claude projesi: claude/2026-12-10-petek-gen.py) yeniden üretilirse HTML'deki
   rakamlar da güncellenir.

   Hesaplayıcı: <div data-petek-hesapla data-ilce="Çiğli"></div> */
(function () {
  var PETEK_FIYAT = {
    yil: 2026,
    dilimler: [
      // [en az petek, en çok petek, fiyat TL]
      [1, 4, 2000],
      [5, 6, 2500],
      [7, 8, 3000],
      [9, 10, 3500]
    ],
    // 10 petekten fazlası: özel teklif
    ozelTeklifUstu: 10
  };
  var ILCELER = [
    ['Çiğli', 0], ['Karşıyaka', 0], ['Menemen', 0], ['Bayraklı', 0],
    ['Bornova', 1], ['Diğer ilçe', 1]
  ];
  var SORUNLAR = [
    'Peteklerin altı soğuk kalıyor',
    'Bazı petekler hiç ısınmıyor',
    'Petekler geç ısınıyor',
    'Uzun süredir temizlenmedi, bakım amaçlı',
    'Başka bir sorun'
  ];
  var TEL = '905438108096';
  window.PETEK_FIYAT = PETEK_FIYAT;

  function tl(n) { return n.toLocaleString('tr-TR') + ' TL'; }
  function dilimAdi(d) { return d[0] === d[1] ? d[0] + ' petek' : d[0] + '–' + d[1] + ' petek'; }
  function fiyatBul(adet) {
    for (var i = 0; i < PETEK_FIYAT.dilimler.length; i++) {
      var d = PETEK_FIYAT.dilimler[i];
      if (adet >= d[0] && adet <= d[1]) return d[2];
    }
    return 0;
  }

  // Sayfadaki fiyat yazılarını merkezi listeden güncelle.
  function yazilariGuncelle() {
    document.querySelectorAll('[data-pf]').forEach(function (el) {
      var k = el.getAttribute('data-pf');
      if (k === 'min') el.textContent = tl(PETEK_FIYAT.dilimler[0][2]);
      else if (k === 'yil') el.textContent = PETEK_FIYAT.yil;
      else if (/^\d+$/.test(k) && PETEK_FIYAT.dilimler[+k]) el.textContent = tl(PETEK_FIYAT.dilimler[+k][2]);
    });
    document.querySelectorAll('[data-pf-tablo]').forEach(function (tb) {
      var A = '<td style="padding:12px 14px;border-bottom:1px solid #e4dfd5">';
      var B = '<td style="padding:12px 14px;border-bottom:1px solid #e4dfd5;text-align:right;font-weight:700;white-space:nowrap">';
      var h = '';
      PETEK_FIYAT.dilimler.forEach(function (d) {
        h += '<tr>' + A + dilimAdi(d) + '</td>' + B + tl(d[2]) + '</td></tr>';
      });
      h += '<tr>' + A + PETEK_FIYAT.ozelTeklifUstu + ' petekten fazla</td>' + B + 'Özel teklif</td></tr>';
      tb.innerHTML = h;
    });
  }

  function css() {
    if (document.getElementById('ph-css')) return;
    var st = document.createElement('style'); st.id = 'ph-css';
    st.textContent =
      '.phc{background:#fff;border:1px solid #e4dfd5;border-radius:18px;padding:20px;max-width:640px;color:#121417}' +
      '.phc h3{margin:0 0 4px;font-size:1.25rem}.phc .phc-sub{margin:0 0 16px;color:#5a626a;font-size:.95rem}' +
      '.phc label{display:block;font-weight:700;font-size:.95rem;margin:12px 0 6px}' +
      '.phc select{width:100%;min-height:48px;border:1px solid #cfc8bb;border-radius:12px;padding:0 12px;font:inherit;font-size:16px;background:#f7f4ee;color:#121417}' +
      '.phc-step{display:flex;align-items:center;gap:10px}' +
      '.phc-step button{width:48px;height:48px;border-radius:50%;border:1px solid #cfc8bb;background:#f7f4ee;font-size:22px;line-height:1;cursor:pointer;color:#121417}' +
      '.phc-step output{min-width:56px;text-align:center;font-weight:800;font-size:1.3rem}' +
      '.phc-sum{margin:18px 0 10px;padding:16px;border-radius:14px;background:#121417;color:#fff}' +
      '.phc-sum span{font-size:.95rem;color:#c3cad0}.phc-sum b{display:block;font-size:1.6rem;color:#F2B300;margin-top:2px}' +
      '.phc-note{font-size:.88rem;color:#5a626a;margin:8px 0 0}' +
      '.phc .b{width:100%;justify-content:center;margin-top:6px}';
    document.head.appendChild(st);
  }

  // Hesaplayıcı kullanımı sayfa başına bir kez ölçülür (dönüşüm değildir, izin yoksa gönderilmez).
  var olculdu = false;
  function olc() { if (!olculdu && window.iztemOlcum && window.iztemOlcum('fiyat_hesaplama', {})) olculdu = true; }

  function hesaplayici(kok) {
    css();
    var ilceVarsayilan = kok.getAttribute('data-ilce') || 'Çiğli';
    var adet = 5;
    var max = PETEK_FIYAT.ozelTeklifUstu + 1;
    var ilceSec = ILCELER.map(function (x) {
      return '<option' + (x[0] === ilceVarsayilan ? ' selected' : '') + '>' + x[0] + '</option>';
    }).join('');
    var sorunSec = '<option value="">Seçiniz (isteğe bağlı)</option>' + SORUNLAR.map(function (s) { return '<option>' + s + '</option>'; }).join('');
    kok.innerHTML =
      '<div class="phc"><h3>Petek temizliği fiyat hesaplama</h3>' +
      '<p class="phc-sub">İlçenizi ve evdeki petek sayısını seçin; tahmini fiyatı görün ve WhatsApp’tan randevu isteyin.</p>' +
      '<label for="phc-ilce">İlçe</label><select id="phc-ilce">' + ilceSec + '</select>' +
      '<label id="phc-adet-l">Petek sayısı (havlupan dahil)</label>' +
      '<div class="phc-step" role="group" aria-labelledby="phc-adet-l"><button type="button" data-d="-1" aria-label="Petek sayısını azalt">−</button><output aria-live="polite"></output><button type="button" data-d="1" aria-label="Petek sayısını artır">+</button></div>' +
      '<label for="phc-sorun">Yaşadığınız ısınma sorunu</label><select id="phc-sorun">' + sorunSec + '</select>' +
      '<div class="phc-sum" aria-live="polite"><span></span><b></b></div>' +
      '<a class="b b-wa b-lg" href="https://wa.me/' + TEL + '" rel="noopener noreferrer" target="_blank">WhatsApp’tan Randevu İste</a>' +
      '<p class="phc-note"></p></div>';
    var out = kok.querySelector('output'), sum = kok.querySelector('.phc-sum span'), fiyat = kok.querySelector('.phc-sum b');
    var not = kok.querySelector('.phc-note'), wa = kok.querySelector('a.b-wa');
    var ilceEl = kok.querySelector('#phc-ilce'), sorunEl = kok.querySelector('#phc-sorun');
    function guncelle() {
      var ozel = adet > PETEK_FIYAT.ozelTeklifUstu;
      out.textContent = ozel ? PETEK_FIYAT.ozelTeklifUstu + '+' : adet;
      sum.textContent = ozel ? PETEK_FIYAT.ozelTeklifUstu + ' petekten fazla' : adet + ' petek için tahmini fiyat';
      fiyat.textContent = ozel ? 'Özel teklif' : tl(fiyatBul(adet));
      var ilce = ilceEl.value;
      var uzak = ILCELER.filter(function (x) { return x[0] === ilce; })[0];
      not.textContent = 'Tesisatın yapısı ve durumuna göre kesin fiyat değişebilir; net fiyat randevu öncesinde bildirilir.' +
        (uzak && uzak[1] ? ' Bu bölgede yol ücreti fiyat bildirilirken ayrıca yazılır.' : ' Bu ilçede yol ücreti alınmaz.');
      var msg = 'Merhaba İZTEM, petek temizliği yaptırmak istiyorum.\n' +
        'İlçe/Mahalle: ' + (ilce === 'Diğer ilçe' ? '' : ilce) + '\n' +
        'Petek sayısı: ' + (ozel ? PETEK_FIYAT.ozelTeklifUstu + '’dan fazla' : adet) + '\n' +
        'Isınma problemi: ' + (sorunEl.value || '') +
        (ozel ? '' : '\nSitedeki tahmini fiyat: ' + tl(fiyatBul(adet))) +
        '\nFiyat ve randevu bilgisi alabilir miyim?';
      wa.href = 'https://wa.me/' + TEL + '?text=' + encodeURIComponent(msg);
      wa.setAttribute('data-wa-message', msg);
      wa.setAttribute('data-district', ilce);
      wa.setAttribute('data-petek', ozel ? PETEK_FIYAT.ozelTeklifUstu + '+' : String(adet));
    }
    kok.querySelectorAll('.phc-step button').forEach(function (b) {
      b.addEventListener('click', function () {
        adet = Math.min(max, Math.max(1, adet + Number(b.getAttribute('data-d'))));
        guncelle(); olc();
      });
    });
    ilceEl.addEventListener('change', function () { guncelle(); olc(); });
    sorunEl.addEventListener('change', function () { guncelle(); olc(); });
    guncelle();
  }

  function basla() {
    yazilariGuncelle();
    document.querySelectorAll('[data-petek-hesapla]').forEach(hesaplayici);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla);
  else basla();
})();
