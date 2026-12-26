/* İZTEM kurulum, montaj ve tamir bölümü: "Birkaç işim var" seçimi.
   Seçim yalnızca WhatsApp taslağını hazırlar; saklanmaz ve hiçbir yere gönderilmez.
   Menü, alt çubuk ve çerez tercihleri /iztem.js ve /site-analytics.js dosyalarındadır. */
(function () {
  var kutu = document.getElementById('birkac-is');
  if (!kutu) return;
  var secim = kutu.querySelector('fieldset');
  var dugme = document.getElementById('cok-wa');
  var ozet = document.getElementById('cok-ozet');
  var bosAdres = dugme.href;
  var bosOzet = ozet.textContent;
  secim.hidden = false;

  function liste(a) {
    return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ve ' + a[a.length - 1];
  }
  function guncelle() {
    var isler = [].map.call(secim.querySelectorAll('input:checked'), function (x) { return x.value; });
    if (!isler.length) { dugme.href = bosAdres; ozet.textContent = bosOzet; return; }
    var metin = isler.length === 1
      ? 'Merhaba, ' + isler[0] + ' yaptırmak istiyorum. Fiyat ve uygun gün bilgisi alabilir miyim?'
      : 'Merhaba, aynı evde ' + liste(isler) + ' yaptırmak istiyorum. Toplam fiyat ve uygun gün bilgisi alabilir miyim?';
    dugme.href = bosAdres.split('?')[0] + '?text=' + encodeURIComponent(metin);
    ozet.textContent = 'Hazırlanan mesaj: “' + metin + '”';
  }
  secim.addEventListener('change', guncelle);
  guncelle();

  function ac() { if (location.hash === '#birkac-is') { kutu.open = true; kutu.scrollIntoView(); } }
  ac();
  addEventListener('hashchange', ac);
})();
