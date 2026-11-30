/* Mobile Version „Kurz“: sichtbar bleiben Hero, Generator, Material in einer Zeile und der Notfall.
   Alles andere liegt hinter „Mehr von Tomte“ und klappt auf Wunsch auf. Nichts wird gelöscht.
   Dazu ein Knopf „An andere Eltern schicken“, der nur tomtini.kids teilt, nie den Plan mit den Namen.
   Aktiv auf Handys (Fensterbreite bis 760 px, entschieden beim Laden, damit beim Drehen nichts springt).
   Zum Testen: ?kurz erzwingt die kurze, ?voll die lange Fassung. */
(function () {
  var q = location.search;
  var an = !/(^|[?&])voll\b/.test(q) && (/(^|[?&])kurz\b/.test(q) || matchMedia('(max-width: 760px)').matches);
  if (!an) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  document.documentElement.classList.add('kurz');

  /* 1. Material in einer Zeile */
  var mat = $('#material');
  if (mat) {
    var w = $('.wrap', mat);
    var zeile = document.createElement('div'); zeile.className = 'kurz-mat';
    zeile.innerHTML = '<h2>Was ihr dafür braucht.</h2>' +
      '<p class="sub">Eine Wichteltür, gekauft, ausgedruckt oder aus Klemmbausteinen. Dazu etwas Mehl, Papier und einen Drucker.</p>' +
      '<p class="kurz-wege"><span>Gekauft · ab etwa 8 Euro</span><a href="papierhaus/">Aus Papier · kostenlos</a><a href="tomtes-haus/">Aus Klemmbausteinen</a></p>';
    w.insertBefore(zeile, w.firstChild);
  }

  /* 2. Die Vertiefungen wandern hinter „Mehr von Tomte“ */
  var MEHR = [
    { id: 'wer', t: 'Wer bei euch einzieht', s: 'Tomte, Mimi und Rubi' },
    { id: 'geschichte', t: 'Die Geschichte', s: 'Zum Vorlesen vor dem 1. Dezember' },
    { id: 'brief', t: 'So klingt Tomte', s: 'Ein Brief zum Reinlesen' },
    { id: 'medien', t: 'Tomtes Werkstatt', s: 'Fenster, Töne und Bilder' },
    { id: 'streiche', t: 'Streiche', s: 'Kleine Frechheiten für jeden Abend' },
    { id: 'kodex', t: 'Wofür Tomte steht', s: 'Unsere Regeln für den Zauber' }
  ];
  var not = $('#notfall');
  var box = document.createElement('section'); box.className = 'block kurz-mehr'; box.id = 'mehr';
  box.innerHTML = '<div class="wrap"><h2>Mehr von Tomte</h2><p class="sub">Für alle, die tiefer eintauchen wollen. Nichts davon braucht ihr für den Plan.</p><div class="wahl kurz-kacheln"></div></div>';
  var kach = $('.kurz-kacheln', box);
  if (not) not.insertAdjacentElement('afterend', box); else document.getElementById('site').appendChild(box);
  MEHR.forEach(function (m) {
    var sec = document.getElementById(m.id); if (!sec) return;
    sec.classList.add('kurz-zu');
    var b = document.createElement('button'); b.type = 'button'; b.className = 'wahl-k kurz-kachel';
    b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', m.id);
    b.innerHTML = '<b>' + m.t + '</b><span>' + m.s + '</span><i class="wahl-plus" aria-hidden="true">+</i>';
    b.addEventListener('click', function () {
      var auf = sec.classList.toggle('kurz-zu') === false;
      b.setAttribute('aria-expanded', String(auf)); b.classList.toggle('auf', auf);
      if (auf) sec.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    });
    kach.appendChild(b);
  });
  /* aufgeklappte Teile erscheinen direkt unter der Kachelleiste, in fester Reihenfolge */
  var nach = box;
  MEHR.forEach(function (m) { var sec = document.getElementById(m.id); if (sec) { nach.insertAdjacentElement('afterend', sec); nach = sec; } });
  /* Links, die auf einen zugeklappten Teil zeigen (z. B. #geschichte im Plan), klappen ihn auf */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a) return;
    var sec = document.getElementById(a.getAttribute('href').slice(1));
    if (sec && sec.classList.contains('kurz-zu')) { var k = kach.querySelector('[aria-controls="' + sec.id + '"]'); if (k) k.click(); }
  }, true);
  /* Zeigt die Adresse beim Laden schon auf einen zugeklappten Teil (z. B. „← Tomtini" aus der
     Werkstatt führt auf „../#medien"), stand das Sprungziel bereits fest, bevor hier eingeklappt
     und umsortiert wurde – die Seite landete dadurch hinter der Navigationsleiste. Jetzt wird
     stattdessen aufgeklappt und neu an die richtige Stelle gescrollt. */
  var zielHash = (location.hash || '').slice(1);
  if (zielHash) {
    var zielKachel = kach.querySelector('[aria-controls="' + zielHash + '"]');
    if (zielKachel) zielKachel.click();
  }

  /* 3. Menü: Plan, Notfall, Mehr */
  var nav = $('#nav .nav-in');
  if (nav) {
    nav.querySelectorAll('a[href="#material"],a[href="#streiche"]').forEach(function (a) { a.remove(); });
    var mehrA = document.createElement('a'); mehrA.href = '#mehr'; mehrA.textContent = 'Mehr';
    var notA = nav.querySelector('a[href="#notfall"]'); if (notA) notA.insertAdjacentElement('afterend', mehrA);
    var gen = nav.querySelector('.to-gen'); if (gen) gen.textContent = 'Plan';
  }
  var ul = $('#menue ul');
  if (ul) ul.innerHTML = '<li><a class="ziel" href="#generator">Plan</a></li><li><a href="#notfall">Notfall</a></li><li><a href="#mehr">Mehr von Tomte</a></li>';

  /* 4. Teilen: nur die Startseite, nie der Plan-Link mit den Namen */
  var TEXT = 'Für eure Wichteltür: 24 Tage mit Brief, Streich und Kalender-Türchen. Kostenlos, ohne Anmeldung.';
  function teilen(knopf) {
    var url = 'https://tomtini.kids/';
    if (navigator.share) { navigator.share({ title: 'Tomtini', text: TEXT, url: url }).catch(function () {}); return; }
    var fertig = function () { var t = knopf.textContent; knopf.textContent = 'Link kopiert'; setTimeout(function () { knopf.textContent = t; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(TEXT + ' ' + url).then(fertig, fertig); else fertig();
  }
  function knopf() {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-ghost kurz-teilen'; b.textContent = 'An andere Eltern schicken';
    b.addEventListener('click', function () { teilen(b); }); return b;
  }
  var out = document.getElementById('out');
  function einsetzen() {
    var act = out && out.querySelector('.out-head .actions');
    if (act && !act.querySelector('.kurz-teilen')) act.appendChild(knopf());
    var md = document.querySelector('.muede-druck');
    if (md && !md.querySelector('.kurz-teilen')) md.appendChild(knopf());
  }
  einsetzen();
  if (out) new MutationObserver(einsetzen).observe(out, { childList: true });
  /* 5. Hero mobil schlank: ohne Rubi-Notiz, ohne Countdown-Tafel, ohne „Erst einen Brief lesen“ (per CSS unter html.kurz) */

  /* 6. Beim Scrollen gleiten die Elemente nacheinander von unten herein */
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    var SEL = '#site > section:not(.hero) h2, #site > section:not(.hero) h3, #site > section:not(.hero) .sub, .kurz-wege, .wahl-k, .notfall-grid > *';
    var warte = [], tick = null;
    var beob = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { beob.unobserve(e.target); warte.push(e.target); } });
      if (!tick) tick = requestAnimationFrame(function () {
        warte.sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top; });
        warte.forEach(function (el, i) { el.style.transitionDelay = Math.min(i * 90, 450) + 'ms'; el.classList.add('gleit-da'); });
        warte = []; tick = null;
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    var gleiter = function () {
      document.querySelectorAll(SEL).forEach(function (el) {
        if (el.classList.contains('gleit') || el.closest('#top')) return;
        el.classList.add('gleit'); beob.observe(el);
      });
    };
    gleiter();
    /* neu eingesetzte oder aufgeklappte Teile bekommen das auch */
    new MutationObserver(function () { gleiter(); }).observe(document.getElementById('site'), { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    document.addEventListener('transitionend', function (e) { if (e.target.classList && e.target.classList.contains('gleit-da')) e.target.style.transitionDelay = ''; });
  }
})();
