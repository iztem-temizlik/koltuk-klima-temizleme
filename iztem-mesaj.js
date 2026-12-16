/* İZTEM hazır WhatsApp mesajları. MESAJLAR YALNIZCA BU DOSYADAN DEĞİŞTİRİLİR.
   Bağlantı: <a data-mesaj="koltuk" data-nesne="yatağımı" href="https://wa.me/...">
   Sayfanın ilçesi: <body data-yer="Çiğli, Evka-5">. HTML'deki adresler JavaScript
   kapalıyken kullanılan aynı metnin kopyasıdır; açılışta bu dosyadan yenilenir.
   Fiyat hesaplayıcıları kendi mesajını seçimlere göre kurar. */
(function () {
  var TEL = '905438108096';
  var MESAJ = {
    genel: 'Merhaba İZTEM, hizmetleriniz hakkında fiyat ve randevu bilgisi almak istiyorum.',
    koltuk: 'Merhaba İZTEM, {nesne} yıkatmak istiyorum. Fotoğraflarını gönderiyorum. Fiyat ve randevu bilgisi alabilir miyim?{yer}',
    klima: 'Merhaba İZTEM, klima temizliği yaptırmak istiyorum. Fiyat ve randevu bilgisi alabilir miyim?{yer}',
    'klima-randevu': 'Merhaba İZTEM, klima temizliği için randevu almak istiyorum.\nİlçe/Mahalle: {ilce}\nKlima sayısı: \nUygun olduğum gün ve saat: ',
    'klima-toplu': 'Merhaba İZTEM, birden fazla klima için toplu fiyat almak istiyorum.\nİlçe/Mahalle: {ilce}\nEv / iş yeri: \nKlima sayısı ve tipleri: ',
    petek: 'Merhaba İZTEM, petek temizliği yaptırmak istiyorum.\nİlçe/Mahalle: {ilce}\nPetek sayısı: \nIsınma problemi: '
  };
  function metin(tur, yer, nesne) {
    return (MESAJ[tur] || MESAJ.genel)
      .replace('{nesne}', nesne || 'koltuklarımı')
      .replace('{yer}', yer ? '\nİlçe/Mahalle: ' + yer : '')
      .replace('{ilce}', yer || '');
  }
  window.iztemMesaj = metin;
  function uygula() {
    var yer = document.body.getAttribute('data-yer') || '';
    document.querySelectorAll('a[data-mesaj]').forEach(function (a) {
      a.href = 'https://wa.me/' + TEL + '?text=' +
        encodeURIComponent(metin(a.getAttribute('data-mesaj'), yer, a.getAttribute('data-nesne')));
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', uygula); else uygula();
})();
