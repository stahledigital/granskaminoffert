/* GMO shell (gmo-v30-utkast): en ren, självklar arbetsyta direkt i första skärmbilden.
   Samma skript driver /, /jamfor/ och /forkontroll/ med sömlös 3-flikars uppgiftsväxlare,
   Ståhle Digital-identitet och 100 % kompatibilitet med live-API:t (gmo-api-v149). */
(function () {
  'use strict';
  var G = window.GMO, $ = G.$, el = G.el;
  G.ENTRY = window.GMO_ENTRY || 'root';

  var INTRO = {
    free: {
      kicker: 'Gratis · Inget konto · Klart på under en minut',
      h1: ['Förstå din hantverkaroffert ', 'innan du skriver på.'],
      lead: 'Ladda upp PDF, ta ett foto eller klistra in text. Vi kontrollerar moms, ROT och räkning – och ger dig konkreta frågor att ställa.'
    },
    compare: {
      kicker: 'Engångsköp · 49 kr totalt inkl. moms · Betala efter kontroll',
      h1: ['Jämför 2–4 hantverkarofferter ', 'sida vid sida.'],
      lead: 'Lägg in offerterna för samma jobb. Se direkt vad som skiljer i omfattning, pris, moms, ROT och villkor innan du väljer.'
    },
    check: {
      kicker: 'För hantverkare · 49 kr per offert inkl. moms',
      h1: ['Kolla din egen offert ', 'innan du skickar den.'],
      lead: 'Kontrollera moms, ROT-underlag, pristyp och omfattning före utskick – få färdiga tilläggstexter och en PDF-bilaga till kunden.'
    }
  };

  function priceFromConfig(cfg) {
    try {
      var p = cfg && (cfg.priceLabel || cfg.priceText);
      if (typeof p === 'string' && p.trim()) return p.trim();
      var ore = cfg && cfg.offer && cfg.offer.priceOre;
      if (typeof ore === 'number' && isFinite(ore) && ore > 0) return Math.round(ore / 100) + ' kr';
      var sek = cfg && (cfg.priceSek || cfg.amountSek || (cfg.pricing && cfg.pricing.compareSek));
      if (typeof sek === 'number' && isFinite(sek) && sek > 0) return Math.round(sek) + ' kr';
    } catch (e) {}
    return '49 kr';
  }

  function brandMark() {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '22');
    svg.setAttribute('height', '22');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    var p1 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p1.setAttribute('d', 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z');
    var p2 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p2.setAttribute('d', 'M14 3v5h5');
    var p3 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p3.setAttribute('d', 'M9 14l2 2 4-4');
    svg.appendChild(p1); svg.appendChild(p2); svg.appendChild(p3);
    return svg;
  }

  function buildTopbar() {
    return el('header', { class: 'gmo-topbar' },
      el('a', { class: 'gmo-brand', href: '/', 'data-gmo-task': 'free' },
        brandMark(),
        el('span', { class: 'gmo-brand-name', text: 'Granska min offert' }),
        el('span', { class: 'gmo-brand-by', text: 'Ståhle Digital' })
      ),
      el('nav', { class: 'gmo-nav', 'aria-label': 'Huvudmeny' },
        el('a', { href: '/timpris-hantverkare/', text: 'Timpris 2027' }),
        el('a', { href: '/rot-avdrag/', text: 'ROT 2027' }),
        el('a', { href: '/vanliga-fel-i-hantverkaroffert/', text: 'Offertfällor' }),
        el('a', { href: '/checklista-hantverkaroffert/', text: 'Checklista' }),
        el('a', { href: '/faq/', text: 'Frågor' })
      )
    );
  }

  function buildTaskTabs() {
    var tabs = el('nav', { class: 'gmo-tabs', id: 'gmo-tabs', 'aria-label': 'Välj vad du vill göra' },
      el('a', { class: 'gmo-tab', href: '/', 'data-gmo-task': 'free', 'data-tab': 'free' },
        el('span', { class: 'gmo-tab-title', text: 'Granska 1 offert' }),
        el('span', { class: 'gmo-tab-badge', id: 'tab-badge-free', text: 'Gratis' })
      ),
      el('a', { class: 'gmo-tab', href: '/jamfor/', 'data-gmo-task': 'compare', 'data-tab': 'compare' },
        el('span', { class: 'gmo-tab-title', text: 'Jämför 2–4 offerter' }),
        el('span', { class: 'gmo-tab-badge', id: 'tab-badge-compare', text: '49 kr' })
      )
    );
    if (G.ENTRY === 'check') {
      tabs.classList.add('has-three');
      tabs.appendChild(el('a', { class: 'gmo-tab', href: '/forkontroll/', 'data-gmo-task': 'check', 'data-tab': 'check' },
        el('span', { class: 'gmo-tab-title', text: 'Kolla egen offert' }),
        el('span', { class: 'gmo-tab-badge', id: 'tab-badge-check', text: '49 kr' })
      ));
    }
    return tabs;
  }

  function skeleton() {
    var app = $('app');
    app.textContent = '';
    app.appendChild(buildTopbar());
    var intro = el('div', { class: 'intro', id: 'intro' },
      el('p', { class: 'intro-kicker', id: 'intro-kicker' }),
      el('h1', { id: 'task-heading', tabindex: '-1' }),
      el('p', { class: 'lead', id: 'lead' })
    );
    app.appendChild(intro);
    app.appendChild(buildTaskTabs());
    app.appendChild(el('div', { id: 'gmo-notice', class: 'warnbox hidden', role: 'status', 'aria-live': 'polite' }));
    app.appendChild(el('div', { id: 'chooser', class: 'hidden' }));
    app.appendChild(el('div', { id: 'task-root' }));
  }

  function setIntro(name) {
    var key = INTRO[name] ? name : 'free';
    var d = INTRO[key];
    var kicker = $('intro-kicker');
    if (kicker) kicker.textContent = d.kicker;
    var h = $('task-heading');
    if (h) {
      h.textContent = '';
      h.appendChild(document.createTextNode(d.h1[0]));
      if (d.h1[1]) {
        h.appendChild(document.createElement('br'));
        h.appendChild(el('em', { text: d.h1[1] }));
      }
    }
    var lead = $('lead');
    if (lead) lead.textContent = d.lead;

    var tabs = $('gmo-tabs');
    if (tabs) {
      var links = tabs.querySelectorAll('.gmo-tab');
      for (var i = 0; i < links.length; i++) {
        var active = links[i].getAttribute('data-tab') === key;
        links[i].classList.toggle('is-active', active);
        if (active) links[i].setAttribute('aria-current', 'page');
        else links[i].removeAttribute('aria-current');
      }
    }
  }

  function refreshLiveBadges() {
    if (G.config && G.config.load) {
      G.config.load().then(function (state) {
        var price = priceFromConfig(state && state.cfg);
        var bCmp = $('tab-badge-compare');
        if (bCmp) bCmp.textContent = price;
        var cmpPrices = document.querySelectorAll('[data-cmp-price]');
        for (var i = 0; i < cmpPrices.length; i++) cmpPrices[i].textContent = price;
      }).catch(function () {});
    }
    var url = (G.API_BASE || '').replace(/\/$/, '') + '/health';
    fetch(url, { headers: { accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || !j.freeGate) return;
        var bFree = $('tab-badge-free');
        if (bFree) bFree.textContent = j.freeGate.open ? 'Gratis' : 'Pausad';
      })
      .catch(function () {});
  }

  G.shell = {
    render: function (name) {
      setIntro(name);
    },
    renderChooser: function () {
      G.go('free', { reason: 'init', focus: false });
    }
  };

  function bootMode() {
    var h = new URLSearchParams(location.hash.replace(/^#/, ''));
    if (h.get('o') && h.get('r')) return 'readonly';
    if (h.get('o') && h.get('t')) return 'resume';
    var q = new URLSearchParams(location.search);
    if (/^o_[0-9a-f]{32}$/.test(q.get('order') || '')) return 'resume';
    return 'new';
  }

  function start() {
    skeleton();
    var name = G.routeOf(location);
    var mode = bootMode();
    G.measure.event('landing', { product: name, mode: mode });
    G.go(name, { reason: 'init', focus: false });
    refreshLiveBadges();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
