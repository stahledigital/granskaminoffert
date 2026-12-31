/* GMO shell (gmo-v34 – Ritningsbord & Kontrollpenna, reviderad):
   - Rätt landing-mätning med bootMode() + product (godkänd av v149/measure.js).
   - Produktspecifika fakta (aldrig "sparas aldrig" på köpsidorna!).
   - Startsidans paradexempel (GM002: 13 h x 490 kr = 8 370 kr) matchar det riktiga regelmotorn fångar,
     ritat med enkel röd SVG-ring och handskriven marginalnotis ("6 370 kr?").
   - Mobil 390 px: uppladdningsrutan först, offertutklippet under.
   - Rätt flik på /forkontroll/ (G.ENTRY === 'forkontroll'), vanlig länk vid flikbyte utan utkast. */
(function () {
  'use strict';
  var G = window.GMO, $ = G.$, el = G.el;
  G.ENTRY = window.GMO_ENTRY || 'root';

  var INTRO = {
    free: {
      h1: 'Syna hantverkarofferten innan du säger ja.',
      lead: 'Lägg in offerten som ligger i mejlen eller på köksbordet. Se om timmar, moms och ROT stämmer – och få färdiga frågor att skicka.',
      facts: [
        'Gratis för 1 offert utan konto',
        'Offertfilen sparas inte; svar och logg raderas inom 24 timmar',
        'Timmar, moms och ROT kontrolleras mot fasta regler'
      ]
    },
    compare: {
      h1: 'Jämför 2–4 hantverkarofferter sida vid sida.',
      lead: 'För dig som tagit in flera offerter på samma jobb. Se direkt vad som skiljer i omfattning, pris, moms, ROT och villkor.',
      facts: [
        '49 kr totalt inkl. moms · engångsköp utan prenumeration',
        'Du betalar först efter att underlagen kontrollerats',
        'Filer och rapport sparas tillfälligt under ordern och raderas efter 24 timmar'
      ]
    },
    check: {
      h1: 'Kontrollera din egen offert före utskick.',
      lead: 'För dig som skriver offert och vill fånga otydligheter i moms, ROT-underlag, pristyp och omfattning innan kunden ser den.',
      facts: [
        '49 kr inkl. moms · engångsköp',
        'Färdiga tilläggstexter och en kundklar PDF-bilaga',
        'Filer och rapport sparas tillfälligt under ordern och raderas efter 24 timmar'
      ]
    }
  };

  function priceFromConfig(cfg) {
    try {
      var ore = cfg && cfg.offer && cfg.offer.priceOre;
      if (typeof ore === 'number' && isFinite(ore) && ore > 0) return Math.round(ore / 100) + '\u00A0kr';
      var p = cfg && (cfg.priceLabel || cfg.priceText);
      if (typeof p === 'string' && p.trim()) return p.trim();
    } catch (e) {}
    return '49\u00A0kr';
  }

  function bootMode() {
    var h = new URLSearchParams(location.hash.replace(/^#/, ''));
    if (h.get('o') && h.get('r')) return 'readonly';
    if (h.get('o') && h.get('t')) return 'resume';
    var q = new URLSearchParams(location.search);
    if (/^o_[0-9a-f]{32}$/.test(q.get('order') || '')) return 'resume';
    return 'new';
  }

  function buildTopbar() {
    return el('header', { class: 'gmo-topbar' },
      el('a', { class: 'gmo-brand', href: '/' },
        el('span', { class: 'gmo-brand-name', text: 'Granska min offert' }),
        el('span', { class: 'gmo-brand-by', text: 'Ståhle Digital' })
      ),
      el('nav', { class: 'gmo-nav', 'aria-label': 'Huvudmeny' },
        el('a', { href: '/timpris-hantverkare/', text: 'Timpris' }),
        el('a', { href: '/rot-avdrag/', text: 'ROT' }),
        el('a', { href: '/vanliga-fel-i-hantverkaroffert/', text: 'Offertfällor' }),
        el('a', { href: '/checklista-hantverkaroffert/', text: 'Checklista' }),
        el('a', { href: '/faq/', text: 'Frågor', target: '_blank', rel: 'noopener noreferrer' })
      )
    );
  }

  function sheetMarkup() {
    return (
      '<div class="sheet-head"><strong>Offertutklipp · Målning av hall</strong><span>Påhittat exempel</span></div>' +
      '<table class="sheet-table" aria-label="Exempelrader i en påhittad offert">' +
        '<tr class="sheet-mark"><td>Arbete, 13&nbsp;h à 490&nbsp;kr</td><td><span class="pen-wrap">8&nbsp;370&nbsp;kr' +
          '<svg class="pen-ring" viewBox="0 0 110 38" fill="none" aria-hidden="true">' +
            '<path d="M12 19C10 7 42 3 78 5C101 6 108 16 101 26C93 36 46 37 18 32C4 29 5 16 19 11" stroke="#c43228" stroke-width="2.2" stroke-linecap="round"/>' +
          '</svg></span></td></tr>' +
        '<tr><td>Material (färg, tejp, täckpapp)</td><td>1&nbsp;180&nbsp;kr</td></tr>' +
        '<tr><td>Resa / servicebil</td><td>300&nbsp;kr</td></tr>' +
        '<tr><td>Övrigt</td><td>0&nbsp;kr</td></tr>' +
        '<tr class="sheet-sum"><td>Summa inkl. moms</td><td>9&nbsp;850&nbsp;kr</td></tr>' +
      '</table>' +
      '<div class="pen-note"><span>13 timmar à 490&nbsp;kr blir 6&nbsp;370&nbsp;kr – arbetsraden är 2&nbsp;000&nbsp;kr för hög.</span><span class="pen-ink">6&nbsp;370&nbsp;kr?</span></div>' +
      '<div class="sheet-foot"><span>Fasta regler kollar timmar, moms och ROT.</span><button type="button" data-open-demo="1">Öppna exempelgranskning</button></div>'
    );
  }

  function buildHeroSheet(id) {
    var sheet = el('aside', { class: 'hero-sheet', id: id, 'aria-label': 'Exempel på räknefel i en påhittad offert' });
    sheet.innerHTML = sheetMarkup();
    return sheet;
  }

  function buildTaskTabs() {
    var tabs = el('nav', { class: 'gmo-tabs', id: 'gmo-tabs', 'aria-label': 'Välj uppgift' },
      el('a', { class: 'gmo-tab', href: '/', 'data-tab': 'free' },
        el('span', { class: 'gmo-tab-title', text: 'Granska 1 offert' }),
        el('span', { class: 'gmo-tab-badge', id: 'tab-badge-free', text: 'Gratis' })
      ),
      el('a', { class: 'gmo-tab', href: '/jamfor/', 'data-tab': 'compare' },
        el('span', { class: 'gmo-tab-title', text: 'Jämför 2–4 offerter' }),
        el('span', { class: 'gmo-tab-badge', id: 'tab-badge-compare', text: '49\u00A0kr' })
      )
    );
    if (G.ENTRY === 'forkontroll' || G.ENTRY === 'check') {
      tabs.appendChild(el('a', { class: 'gmo-tab', href: '/forkontroll/', 'data-tab': 'check' },
        el('span', { class: 'gmo-tab-title', text: 'Kolla egen offert' }),
        el('span', { class: 'gmo-tab-badge', id: 'tab-badge-check', text: '49\u00A0kr' })
      ));
    }
    return tabs;
  }

  function hasActiveDraft() {
    if (!G.ws) return false;
    var f = G.ws.free;
    if (f && (f.file || (f.text && f.text.trim()))) return true;
    var c = G.ws.compare;
    if (c && c.slots && c.slots.some(function (s) { return s && (s.file || (s.text && s.text.trim())); })) return true;
    var k = G.ws.check;
    if (k && (k.file || (k.text && k.text.trim()))) return true;
    return false;
  }

  function skeleton() {
    var app = $('app');
    app.textContent = '';
    app.appendChild(buildTopbar());

    var intro = el('div', { class: 'intro', id: 'intro' },
      el('h1', { id: 'task-heading', tabindex: '-1' }),
      el('p', { class: 'lead', id: 'lead' }),
      el('ul', { class: 'intro-facts', id: 'intro-facts' })
    );
    var stage = el('div', { class: 'hero-stage', id: 'hero-stage' }, intro, buildHeroSheet('hero-sheet'));
    app.appendChild(stage);
    app.appendChild(buildTaskTabs());
    app.appendChild(el('div', { id: 'gmo-notice', class: 'warnbox hidden', role: 'status', 'aria-live': 'polite' }));
    app.appendChild(el('div', { id: 'chooser', class: 'hidden' }));
    app.appendChild(el('div', { id: 'task-root' }));
    app.appendChild(el('div', { class: 'mobile-sheet-slot', id: 'mobile-sheet-slot' }, buildHeroSheet('hero-sheet-mobile')));
  }

  function setIntro(name) {
    var key = INTRO[name] ? name : 'free';
    var d = INTRO[key];
    var h = $('task-heading');
    if (h) h.textContent = d.h1;
    var lead = $('lead');
    if (lead) lead.textContent = d.lead;
    var facts = $('intro-facts');
    if (facts) {
      facts.textContent = '';
      d.facts.forEach(function (txt) { facts.appendChild(el('li', { text: txt })); });
    }
    var isFree = (key === 'free');
    var sheet = $('hero-sheet');
    if (sheet) sheet.hidden = !isFree;
    var mslot = $('mobile-sheet-slot');
    if (mslot) mslot.hidden = !isFree;
    var stage = $('hero-stage');
    if (stage) stage.classList.toggle('is-single', !isFree);
    // Håll canonical, snabbkoll och yttre #ftbuy i synk även vid SPA-byte med eget utkast.
    var quick = document.getElementById('snabbkoll');
    if (quick) quick.hidden = !isFree;
    var canon = document.querySelector('link[rel="canonical"]');
    if (canon) {
      var canonMap = { free: 'https://granskaminoffert.se/', compare: 'https://granskaminoffert.se/jamfor/', check: 'https://granskaminoffert.se/forkontroll/' };
      canon.setAttribute('href', canonMap[key] || canonMap.free);
    }
    var outerFootBuy = document.querySelector('footer.gmo-footer a[data-outer-ftbuy], footer.gmo-footer #ftbuy');
    if (outerFootBuy) {
      outerFootBuy.setAttribute('data-outer-ftbuy', '1');
      if (isFree) { outerFootBuy.id = 'ftbuy'; outerFootBuy.hidden = false; }
      else { outerFootBuy.removeAttribute('id'); outerFootBuy.hidden = true; }
    }
    document.querySelectorAll('#gmo-tabs .gmo-tab').forEach(function (a) {
      var active = a.dataset.tab === key;
      a.classList.toggle('is-active', active);
      if (active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function wireTabs() {
    document.querySelectorAll('#gmo-tabs .gmo-tab').forEach(function (a) {
      if (a.dataset.tabBound) return;
      a.dataset.tabBound = '1';
      a.addEventListener('click', function (ev) {
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button === 1) return;
        var target = a.dataset.tab;
        if (!target || !G.tasks[target]) return;
        if (G.current && G.current.name === target) { ev.preventDefault(); return; }
        // Utan eget påbörjat utkast: vanlig länk så rätt sida, canonical och sidfot laddas helt rent.
        if (!hasActiveDraft()) return;
        ev.preventDefault();
        G.go(target, { push: true, reason: 'user' });
      });
    });
    document.querySelectorAll('[data-open-demo]').forEach(function (btn) {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', function () {
        var d = $('demo');
        if (d) d.click();
      });
    });
  }

  G.shell = { render: function (name) { setIntro(name); wireTabs(); } };

  function boot() {
    skeleton();
    wireTabs();
    var target = G.routeOf(location);
    var mode = bootMode();
    G.measure.event('landing', { product: target, mode: mode });
    G.go(target, { push: false, reason: 'init', focus: false });
    G.config.subscribe(function (C) {
      var badge = $('tab-badge-compare');
      if (badge && C && C.cfg) badge.textContent = priceFromConfig(C.cfg);
    });
    G.config.load();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
