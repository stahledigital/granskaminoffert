/* GMO shell (gmo-v33 – Ritningsbord & Kontrollpenna):
   En ren arbetsyta + ett äkta offertutklipp med röd marginalanteckning som enda minnesvärda grepp.
   Noll pilar, noll små versaler, noll piller. Full kompatibilitet med live-API gmo-api-v149. */
(function () {
  'use strict';
  var G = window.GMO, $ = G.$, el = G.el;
  G.ENTRY = window.GMO_ENTRY || 'root';

  var INTRO = {
    free: {
      h1: 'Syna hantverkarofferten innan du säger ja.',
      lead: 'Lägg in offerten som ligger i mejlen eller på köksbordet. På under en minut ser du om timmar, moms och ROT stämmer – och får ett färdigt mejl att skicka.'
    },
    compare: {
      h1: 'Lägg 2–4 offerter bredvid varandra.',
      lead: 'För dig som tagit in flera offerter på samma jobb. Se direkt vad som skiljer i omfattning, pris, moms, ROT och villkor. 49 kr totalt inkl. moms.'
    },
    check: {
      h1: 'Kontrollera din egen offert före utskick.',
      lead: 'Gå igenom moms, ROT-underlag, pristyp och omfattning – och få färdiga tilläggstexter samt en PDF-bilaga. 49 kr inkl. moms.'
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

  function buildTopbar() {
    return el('header', { class: 'gmo-topbar' },
      el('a', { class: 'gmo-brand', href: '/', 'data-gmo-task': 'free' },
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

  function buildHeroSheet() {
    var sheet = el('aside', { class: 'hero-sheet', id: 'hero-sheet', 'aria-label': 'Exempel på räknefel i en påhittad offert' });
    sheet.innerHTML =
      '<div class="sheet-head"><strong>Offertutklipp · Målning av hall</strong><span>Påhittat exempel</span></div>' +
      '<table class="sheet-table" aria-label="Exempelrader i en offert">' +
        '<tr><td>Arbete, 33 h à 450 kr</td><td>14 850 kr</td></tr>' +
        '<tr class="sheet-mark"><td>Material (färg, tejp, täckpapp)</td><td>1 860 kr</td></tr>' +
        '<tr><td>Resa / servicebil</td><td>700 kr</td></tr>' +
        '<tr class="sheet-sum"><td>Angiven summa inkl. moms</td><td>19 270 kr</td></tr>' +
      '</table>' +
      '<p class="sheet-note"><strong>Kontrollpenna (+1 860 kr):</strong> Raderna blir 17 410 kr, inte 19 270 kr. Materialet kan ha räknats in två gånger i totalsumman.</p>' +
      '<div class="sheet-foot"><span>All räkning sker i fast kod, inte i AI.</span><button type="button" id="sheet-demo-btn">Öppna exempelgranskning</button></div>';
    return sheet;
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
      el('h1', { id: 'task-heading', tabindex: '-1' }),
      el('p', { class: 'lead', id: 'lead' }),
      el('ul', { class: 'intro-facts', id: 'intro-facts' },
        el('li', { text: 'Gratis för 1 offert, inget konto' }),
        el('li', { text: 'Offerten sparas aldrig hos oss' }),
        el('li', { text: 'ROT 2027 (30 %), moms och räkning i fast kod' })
      )
    );
    var stage = el('div', { class: 'hero-stage', id: 'hero-stage' }, intro, buildHeroSheet());
    app.appendChild(stage);
    app.appendChild(buildTaskTabs());
    app.appendChild(el('div', { id: 'gmo-notice', class: 'warnbox hidden', role: 'status', 'aria-live': 'polite' }));
    app.appendChild(el('div', { id: 'chooser', class: 'hidden' }));
    app.appendChild(el('div', { id: 'task-root' }));
  }

  function setIntro(name) {
    var key = INTRO[name] ? name : 'free';
    var d = INTRO[key];
    var h = $('task-heading');
    if (h) h.textContent = d.h1;
    var lead = $('lead');
    if (lead) lead.textContent = d.lead;
    var sheet = $('hero-sheet');
    if (sheet) sheet.hidden = (key !== 'free');
    var stage = $('hero-stage');
    if (stage) stage.style.gridTemplateColumns = key === 'free' ? '' : '1fr';
    document.querySelectorAll('#gmo-tabs .gmo-tab').forEach(function (a) {
      var active = a.dataset.tab === key;
      a.classList.toggle('is-active', active);
      if (active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function wireTabs() {
    document.querySelectorAll('[data-gmo-task]').forEach(function (a) {
      if (a.dataset.tabBound) return;
      a.dataset.tabBound = '1';
      a.addEventListener('click', function (ev) {
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button === 1) return;
        var target = a.dataset.gmoTask;
        if (!target || !G.tasks[target]) return;
        ev.preventDefault();
        if (G.current && G.current.name === target) return;
        G.go(target, { push: true, reason: 'tab' });
        setIntro(target);
      });
    });
    var sbtn = $('sheet-demo-btn');
    if (sbtn && !sbtn.dataset.bound) {
      sbtn.dataset.bound = '1';
      sbtn.addEventListener('click', function () {
        var d = $('demo');
        if (d) d.click();
      });
    }
  }

  var origGo = G.go;
  G.go = function (name, opts) {
    var res = origGo.call(G, name, opts);
    setIntro(name);
    wireTabs();
    return res;
  };

  function boot() {
    skeleton();
    wireTabs();
    var target = G.routeTask();
    G.measure.event('landing', {});
    G.go(target, { push: false, reason: 'initial' });
    G.config.subscribe(function (C) {
      var badge = $('tab-badge-compare');
      if (badge && C && C.cfg) badge.textContent = priceFromConfig(C.cfg);
    });
    G.config.load();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
