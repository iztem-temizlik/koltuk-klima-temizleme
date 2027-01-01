/* Baza tamiri sayfası: numaralı çizim ve soru arama. JavaScript kapalıyken bütün bilgiler açıkta kalır. */
(function () {
  var D = document, tum = function (s, k) { return [].slice.call((k || D).querySelectorAll(s)); };

  var grup = D.querySelector('.p-s'), liste = D.querySelector('.p-l');
  if (grup && liste) {
    var sec = function (n) {
      tum('.p-s [data-p]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.p === n ? 'true' : 'false'); });
      tum('.p-l>[data-p],.nk').forEach(function (x) { x.classList.toggle('sc', x.dataset.p === n); });
      tum('.bzc [data-g]').forEach(function (x) { x.classList.toggle('sc', x.dataset.g === n); });
    };
    grup.hidden = false; liste.classList.add('js'); sec('0');
    tum('.p-s [data-p],.nk').forEach(function (b) { b.addEventListener('click', function () { sec(b.dataset.p); }); });
  }

  /* #s-makas gibi bir bağlantı ilgili konuyu açar */
  function ac() {
    var k = location.hash && D.getElementById(location.hash.slice(1));
    if (k && k.classList.contains('kt')) { k.open = true; k.scrollIntoView(); }
  }
  tum('a[href^="#s-"]').forEach(function (a) { a.addEventListener('click', function () { var k = D.getElementById(a.getAttribute('href').slice(1)); if (k) k.open = true; }); });
  addEventListener('hashchange', ac); ac();

  var ara = D.getElementById('soru-ara');
  if (!ara) return;
  D.querySelector('.ab').hidden = false;
  var say = D.getElementById('soru-say'), yok = D.querySelector('.yok'), ilk = say.textContent;
  var sade = function (s) { return s.toLocaleLowerCase('tr').replace(/[çğıöşüâî]/g, function (c) { return { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i' }[c]; }); };
  var gruplar = tum('.kt').map(function (k) { return { k: k, acik: k.open, s: tum('.sr2', k).map(function (d) { return { d: d, m: sade(k.querySelector('h3').textContent + ' ' + d.textContent) }; }) }; });
  var arandi = false;
  ara.addEventListener('input', function () {
    var q = sade(ara.value).split(/\s+/).filter(function (x) { return x.length > 1; }).map(function (x) { return x.slice(0, 5); }), t = 0;
    if (!arandi && q.length) gruplar.forEach(function (g) { g.acik = g.k.open; });
    gruplar.forEach(function (g) {
      var n = 0;
      g.s.forEach(function (x) { var u = q.every(function (p) { return x.m.indexOf(p) > -1; }); x.d.hidden = !u; if (u) n++; });
      g.k.hidden = !n; g.k.open = q.length ? n > 0 : g.acik; t += n;
    });
    arandi = q.length > 0;
    yok.hidden = t > 0;
    say.textContent = q.length ? t + ' soru bulundu.' : ilk;
  });
})();
