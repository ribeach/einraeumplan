/* Gemeinsames Skript für alle Seiten: Navigation, Checklisten, Fotoreihen, Druck. */
(function () {
  'use strict';

  /* Navigation zur aktiven Seite scrollen */
  var nav = document.querySelector('.topnav');
  var aktiv = nav && nav.querySelector('[aria-current="page"]');
  if (aktiv && nav.scrollWidth > nav.clientWidth) {
    nav.scrollLeft = aktiv.offsetLeft - (nav.clientWidth - aktiv.offsetWidth) / 2;
  }

  /* Checklisten: Jeder Container mit data-key speichert seine Häkchen auf diesem Gerät.
     Schlüssel je Häkchen: die ID der Checkbox, sonst ihre Position im Container.
     - Ohne ID: Punkte nur am Ende anfügen, keine IDs nachrüsten.
       Beim Umsortieren oder Löschen data-key hochzählen (-v2).
     - Ein gespeicherter Wert gewinnt, sonst gilt das Attribut checked im HTML.
     - Optional im Container: button.reset und ein Zähler mit data-fortschritt. */
  document.querySelectorAll('[data-key]').forEach(function (liste) {
    var name = liste.getAttribute('data-key');
    var boxen = liste.querySelectorAll('input[type="checkbox"]');
    var zaehler = liste.querySelector('[data-fortschritt]');
    var reset = liste.querySelector('button.reset');
    var stand = {};
    try { stand = JSON.parse(localStorage.getItem(name)); } catch (e) { /* gesperrt oder unlesbar */ }
    if (!stand || typeof stand !== 'object') stand = {};

    function speichern() {
      try { localStorage.setItem(name, JSON.stringify(stand)); } catch (e) { /* gesperrt oder voll */ }
    }
    function zaehlen() {
      if (!zaehler) return;
      var n = 0;
      boxen.forEach(function (b) { if (b.checked) n++; });
      zaehler.textContent = n + ' von ' + boxen.length;
    }

    boxen.forEach(function (b, i) {
      var k = b.id || i;
      b.checked = k in stand ? !!stand[k] : b.defaultChecked;
      b.addEventListener('change', function () { stand[k] = b.checked; speichern(); zaehlen(); });
    });
    if (reset) reset.addEventListener('click', function () {
      if (!confirm('Alle Häkchen zurücksetzen?')) return;
      stand = {};
      boxen.forEach(function (b) { b.checked = b.defaultChecked; });
      speichern();
      zaehlen();
    });
    zaehlen();
  });

  /* Fotoreihen: Pfeil zeigen, solange weitere Fotos folgen */
  document.querySelectorAll('.photos').forEach(function (reihe) {
    function pruefen() {
      reihe.classList.toggle('kann-wischen', reihe.scrollWidth > reihe.clientWidth + 1);
      reihe.classList.toggle('am-ende', reihe.scrollLeft + reihe.clientWidth >= reihe.scrollWidth - 2);
    }
    pruefen();
    reihe.addEventListener('scroll', pruefen, { passive: true });
    window.addEventListener('resize', pruefen);
    reihe.querySelectorAll('img').forEach(function (bild) { bild.addEventListener('load', pruefen); });
  });

  /* Druck: alles aufklappen, danach nur das selbst Geöffnete wieder schliessen */
  var geoeffnet = [];
  window.addEventListener('beforeprint', function () {
    document.querySelectorAll('details:not([open])').forEach(function (d) { d.open = true; geoeffnet.push(d); });
  });
  window.addEventListener('afterprint', function () {
    geoeffnet.forEach(function (d) { d.open = false; });
    geoeffnet = [];
  });
})();
