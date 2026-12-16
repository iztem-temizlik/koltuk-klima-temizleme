/* İZTEM klima temizliği fiyatları ve fiyat hesaplayıcı.
   KLİMA FİYATLARI YALNIZCA BU LİSTEDEN YÖNETİLİR. Sayfalardaki data-kf="..." yazıları ve
   hesaplayıcı buradan dolar. HTML'de yazılı rakamlar arama motorları ve JavaScript kapalı
   tarayıcılar içindir; liste değişince HTML'deki rakamlar ve llms.txt de aynı değere getirilmelidir.
   null = sitede yayımlanmış fiyat yok; hesaplayıcı bu durumda rakam uydurmaz, teklif ister.
   Kullanım: <div data-klima-hesapla data-ilce="Çiğli"></div> */
(function () {
  'use strict';
  var KLIMA_FIYAT = {
    yil: 2026,
    tek: 2000,          // split klima, 1 cihaz (başlangıç)
    tekBuyuk: 2250,     // 18.000–24.000 BTU, 1 cihaz (başlangıç)
    ikiKlima: 2750,     // aynı adreste 2 klima, toplam
    ucVeUstu: 1500,     // aynı adreste 3 ve üzeri, cihaz başı
    ozelTeklifUstu: 9   // bu sayıdan fazlası özel teklif
  };
  var KAPASITE = [
    ['k', '9.000–12.000 BTU', 'Oda tipi'],
    ['b', '18.000–24.000 BTU', 'Salon, büyük oda'],
    ['x', 'Bilmiyorum', 'Fotoğrafla belirlenir'],
    ['o', 'Salon tipi veya kaset', 'Fotoğrafla teklif']
  ];
  var ILCELER = [['Çiğli', 0], ['Karşıyaka', 0], ['Menemen', 0], ['Bayraklı', 0],
    ['Bornova', 1], ['Konak', 1], ['Foça', 1], ['Diğer ilçe', 1]];
  var TEL = '905438108096';
  window.KLIMA_FIYAT = KLIMA_FIYAT;

  function tl(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' TL'; }

  /* {tutar, tur}: tur = net (yayımlanan başlangıç fiyatı) | brut (toplu indirim öncesi) | teklif */
  function hesapla(adet, kap, ayni) {
    var F = KLIMA_FIYAT;
    if (kap === 'o' || adet > F.ozelTeklifUstu) return { tutar: 0, tur: 'teklif' };
    var birim = kap === 'b' && F.tekBuyuk ? F.tekBuyuk : F.tek;
    if (adet === 1) return { tutar: birim, tur: 'net' };
    if (ayni && adet === 2 && F.ikiKlima && kap !== 'b') return { tutar: F.ikiKlima, tur: 'net' };
    if (ayni && adet > 2 && F.ucVeUstu && kap !== 'b') return { tutar: adet * F.ucVeUstu, tur: 'net' };
    return { tutar: adet * birim, tur: ayni ? 'brut' : 'net' };
  }
  window.iztemKlimaHesapla = hesapla;

  function yazilar() {
    document.querySelectorAll('[data-kf]').forEach(function (el) {
      var v = KLIMA_FIYAT[el.getAttribute('data-kf')];
      if (v) el.textContent = el.getAttribute('data-kf') === 'yil' ? v : tl(v);
    });
  }

  function kur(kok, no) {
    var adet = 1, kap = 'k', ayni = true, olculdu = false, id = 'kh' + no;
    var varsayilan = kok.getAttribute('data-ilce') || '';
    kok.innerHTML = '<div class="kh">' +
      '<div class="kh-f"><span class="kh-l" id="' + id + 'a">Klima sayısı</span>' +
      '<div class="kh-step" role="group" aria-labelledby="' + id + 'a"><button type="button" data-d="-1" aria-label="Klima sayısını azalt">−</button>' +
      '<output aria-live="polite">1</output><button type="button" data-d="1" aria-label="Klima sayısını artır">+</button></div></div>' +
      '<label class="kh-ayni" hidden><input type="checkbox" checked> Klimaların hepsi aynı adreste</label>' +
      '<fieldset class="kh-f"><legend class="kh-l">Kapasite</legend><div class="kh-kap">' +
      KAPASITE.map(function (k, i) {
        return '<label><input type="radio" name="' + id + 'k" value="' + k[0] + '"' + (i ? '' : ' checked') + '><span><b>' + k[1] + '</b><small>' + k[2] + '</small></span></label>';
      }).join('') + '</div></fieldset>' +
      '<div class="kh-f"><label class="kh-l" for="' + id + 'i">İlçe</label><select id="' + id + 'i">' +
      (varsayilan ? '' : '<option value="">Seçiniz</option>') +
      ILCELER.map(function (x) { return '<option' + (x[0] === varsayilan ? ' selected' : '') + '>' + x[0] + '</option>'; }).join('') + '</select></div>' +
      '<div class="kh-sum" aria-live="polite"><span></span><b></b><small></small></div>' +
      '<a class="b b-wa b-lg" data-talep="teklif" href="https://wa.me/' + TEL + '" rel="noopener noreferrer" target="_blank">WhatsApp’tan Teklif İste</a>' +
      '<p class="kh-note"></p></div>';
    var q = function (s) { return kok.querySelector(s); };
    var out = q('output'), ust = q('.kh-sum span'), tutarEl = q('.kh-sum b'), alt = q('.kh-sum small');
    var not = q('.kh-note'), wa = q('a.b-wa'), ilceEl = q('select'), ayniKutu = q('.kh-ayni');

    function guncelle() {
      var F = KLIMA_FIYAT, cok = adet > F.ozelTeklifUstu, s = hesapla(adet, kap, ayni);
      var ad = cok ? F.ozelTeklifUstu + '’dan fazla' : String(adet);
      out.textContent = cok ? F.ozelTeklifUstu + '+' : adet;
      ayniKutu.hidden = adet < 2;
      ust.textContent = s.tur === 'teklif' ? 'Bu seçim için' : ad + ' klima için tahmini başlangıç tutarı';
      tutarEl.textContent = s.tur === 'teklif' ? 'Fotoğrafla teklif' : tl(s.tutar) + '’den';
      alt.textContent = s.tur === 'brut' ? 'Toplu indirim öncesi tutardır. Aynı adreste birden fazla klimada indirimli toplam, teklifte bildirilir.'
        : s.tur === 'teklif' ? 'Cihaz tipi ve sayısına göre ayrıca fiyat verilir.' : '';
      alt.hidden = !alt.textContent;
      var ilce = ilceEl.value, uzak = ILCELER.filter(function (x) { return x[0] === ilce; })[0];
      not.textContent = (kap === 'b' && !F.tekBuyuk ? 'Yüksek kapasiteli cihazlarda fiyat artabilir. ' : '') +
        'Kesin fiyat; cihazın fotoğrafına, kirlenmeye ve erişime göre işe başlamadan önce bildirilir.' +
        (uzak ? (uzak[1] ? ' Bu bölgede yol ücreti varsa teklifte ayrıca yazılır.' : ' ' + ilce + ' için yol ücreti alınmaz.') : '');
      var kapAd = KAPASITE.filter(function (k) { return k[0] === kap; })[0][1];
      var msg = 'Merhaba, İZTEM web sitenizden ulaşıyorum. Klima temizliği için fiyat almak istiyorum.\n\n' +
        'İlçe / mahalle: ' + (ilce === 'Diğer ilçe' ? '' : ilce) + '\n' +
        'Klima sayısı: ' + ad + (adet > 1 ? (ayni ? ' (aynı adreste)' : ' (farklı adreslerde)') : '') + '\n' +
        'Kapasite: ' + kapAd + '\n' +
        (s.tutar ? 'Sitedeki başlangıç tutarı: ' + tl(s.tutar) + (s.tur === 'brut' ? ' (toplu indirim öncesi)' : '') + '\n' : '') +
        '\nFiyat ve uygun randevu bilgisi alabilir miyim? İç ünitenin fotoğrafını da gönderiyorum.';
      wa.href = 'https://wa.me/' + TEL + '?text=' + encodeURIComponent(msg);
      wa.setAttribute('data-wa-message', msg);
      if (ilce) wa.setAttribute('data-district', ilce); else wa.removeAttribute('data-district');
      wa.setAttribute('data-klima', cok ? F.ozelTeklifUstu + '+' : String(adet));
    }
    function degisti() {
      guncelle();
      // Hesaplayıcı kullanımı sayfa başına bir kez ölçülür.
      if (!olculdu && window.iztemOlcum && window.iztemOlcum('fiyat_hesaplama', {})) olculdu = true;
    }
    kok.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-d]'); if (!b) return;
      adet = Math.min(KLIMA_FIYAT.ozelTeklifUstu + 1, Math.max(1, adet + Number(b.getAttribute('data-d'))));
      degisti();
    });
    kok.addEventListener('change', function (e) {
      if (e.target.type === 'radio') kap = e.target.value;
      if (e.target.type === 'checkbox') ayni = e.target.checked;
      degisti();
    });
    guncelle();
  }
  function basla() { yazilar(); document.querySelectorAll('[data-klima-hesapla]').forEach(kur); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
})();
