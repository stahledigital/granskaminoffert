/* Snabbkoll: Timpris, projektpris och ROT 2027 (gmo-v33 – rak fakturatabell och måttstock,
   inga piller, inga sifferkort, inga små versaler, inga pilar).
   Siffror direkt från worker/src/reference.json (2026-10-09) och Skatteverket 2027. */
(function(){
'use strict';

const HOURLY = {
  snickare:     { label:'Snickare',     floor:380, lo:550, hi:800,  mid:707, defRate:690, defHours:24, src:'Byggahus.se mars 2026 och SCB lönestatistik' },
  elektriker:   { label:'Elektriker',   floor:310, lo:650, hi:950,  mid:835, defRate:820, defHours:12, src:'Byggahus.se maj 2026 och SCB lönestatistik' },
  vvs:          { label:'VVS-montör',   floor:380, lo:700, hi:1050, mid:851, defRate:850, defHours:14, src:'Byggahus.se sommar 2026 och SCB lönestatistik' },
  malare:       { label:'Målare',       floor:360, lo:480, hi:750,  mid:600, defRate:600, defHours:20, src:'Hantverkskollen 2026, Byggahus.se och SCB' },
  plattsattare: { label:'Plattsättare', floor:450, lo:580, hi:900,  mid:690, defRate:690, defHours:20, src:'Hantverkskollen 2026, Byggahus.se och SCB' }
};

const PROJECTS = {
  altan:     { label:'Altan / trall',     unit:'m²',  defQty:30,  lo:2500,   hi:6000,   basis:'total inkl. material', note:'Tryckimpregnerat ca 2 200–3 800, komposit ca 3 800–6 200 kr/m².', src:'BraByggare 2026', mrUrl:'https://materialraknaren.se/trall', mrTxt:'Räkna virke, reglar och skruv i Materialräknaren' },
  badrum:    { label:'Badrumsrenovering', unit:'m²',  defQty:6,   lo:35000,  hi:40000,  basis:'totalrenovering inkl. material', note:'Grov referens per m² (4–6 m² ligger ofta kring 185 000–225 000 kr totalt).', src:'HelpHero, Byggstart, BraByggare 2026', mrUrl:'https://materialraknaren.se/kakel', mrTxt:'Räkna kakel, klinker och fix i Materialräknaren' },
  tak:       { label:'Takomläggning',     unit:'m²',  defQty:120, lo:1200,   hi:3000,   basis:'total inkl. material', note:'Typiskt kring 1 500 kr/m² beroende på taktyp och underlag.', src:'Byggstart 2026', mrUrl:'https://materialraknaren.se/tak', mrTxt:'Räkna pannor, läkt och papp i Materialräknaren' },
  malning:   { label:'Invändig målning',  unit:'m²',  defQty:60,  lo:390,    hi:780,    basis:'arbetskostnad', note:'Väggar 390–520 kr/m², med spackling 520–720, tak 450–780 kr/m².', src:'Hantverkskollen 2026 (147 firmor)', mrUrl:'https://materialraknaren.se/farg', mrTxt:'Räkna färgåtgång i Materialräknaren' },
  fasad:     { label:'Fasadmålning',      unit:'m²',  defQty:140, lo:350,    hi:900,    basis:'arbetskostnad', note:'Träfasad 400–900 kr/m², puts 350–750 kr/m² (arbete).', src:'Hantverkskollen 2026', mrUrl:'https://materialraknaren.se/fasad', mrTxt:'Räkna panel och färg i Materialräknaren' },
  kakel:     { label:'Kakel och klinker', unit:'m²',  defQty:20,  lo:400,    hi:1200,   basis:'arbetskostnad', note:'Endast arbete; inklusive material ofta 800–3 500 kr/m².', src:'Hantverkskollen 2026 (48 firmor)', mrUrl:'https://materialraknaren.se/kakel', mrTxt:'Räkna plattor, fix och fog i Materialräknaren' },
  fonster:   { label:'Fönsterbyte',       unit:'st',  defQty:8,   lo:5000,   hi:18000,  basis:'per fönster inkl. montering', note:'Enbart montering ligger ofta på 2 000–7 000 kr/st.', src:'Hantverkskollen 2026 (75 firmor)', mrUrl:null, mrTxt:null },
  bergvarme: { label:'Bergvärme',         unit:'fast',defQty:1,   lo:100000, hi:250000, basis:'totalpris (pump, borrning och installation)', note:'Schablon för ROT i småhus: 35 % av totalpriset räknas som arbete.', src:'Offerta 2026 och Skatteverket', mrUrl:null, mrTxt:null },
  elcentral: { label:'Byte av elcentral', unit:'fast',defQty:1,   lo:6000,   hi:15000,  basis:'totalpris', note:'Avser normalt byte av standardcentral i villa eller lägenhet.', src:'Elektriker.se och Dorunner 2026', mrUrl:null, mrTxt:null }
};

const kr = n => Math.round(n).toLocaleString('sv-SE') + ' kr';
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function init(){
  const host = document.getElementById('snabbkoll-root');
  if(!host) return;

  const onlyMode = host.dataset.mode || 'both';
  let mode = onlyMode === 'project' ? 'project' : 'hourly';
  let trade = 'snickare';
  let proj = 'altan';

  const heading = host.dataset.title || (onlyMode === 'rot' ? 'Räkna ut ROT-avdraget för 2027' : onlyMode === 'hourly' ? 'Testa timpriset i din offert' : 'Snabbkoll på timpris, projektpris och ROT 2027');
  const sub = host.dataset.sub || (onlyMode === 'rot' ? 'Fyll i timpris, timmar och antal delägare så ser du avdraget och summan att betala.' : 'Ingen fil behövs. Välj yrke eller jobb och se var beloppet hamnar mot öppna källor.');
  const showTabs = onlyMode === 'both';

  host.innerHTML = `
    <div class="quick-head">
      <div>
        <h2>${heading}</h2>
        <p>${sub}</p>
      </div>
      ${showTabs ? `<div class="quick-mode" role="tablist" aria-label="Välj typ av snabbkoll">
        <button type="button" role="tab" id="qm-hourly" aria-selected="true">Timpris och ROT</button>
        <button type="button" role="tab" id="qm-project" aria-selected="false">Projektpris</button>
      </div>` : ''}
    </div>

    <div id="qk-hourly-pane">
      <div class="quick-choices" id="qk-trades" role="group" aria-label="Välj yrke">
        ${Object.keys(HOURLY).map(k => `<button type="button" class="quick-choice" data-trade="${k}" aria-pressed="${k===trade?'true':'false'}">${HOURLY[k].label}</button>`).join('')}
      </div>
      <div class="quick-inputs">
        <div class="qfield">
          <label for="qk-rate">Timpris (kr/h inkl. moms)</label>
          <input type="number" id="qk-rate" min="100" max="5000" step="10" value="${HOURLY[trade].defRate}" inputmode="numeric">
          <span class="qhint">Före ROT-avdrag</span>
        </div>
        <div class="qfield">
          <label for="qk-hours">Antal arbetstimmar</label>
          <input type="number" id="qk-hours" min="1" max="2000" step="1" value="${HOURLY[trade].defHours}" inputmode="numeric">
          <span class="qhint">Underlag för ROT</span>
        </div>
        <div class="qfield">
          <label for="qk-owners">Delägare som söker ROT</label>
          <select id="qk-owners">
            <option value="1">1 person (max 50 000 kr/år)</option>
            <option value="2">2 personer (max 100 000 kr/år)</option>
          </select>
          <span class="qhint">30 % enligt Skatteverket 2027</span>
        </div>
      </div>
    </div>

    <div id="qk-project-pane" class="hidden">
      <div class="quick-choices" id="qk-projects" role="group" aria-label="Välj typ av projekt">
        ${Object.keys(PROJECTS).map(k => `<button type="button" class="quick-choice" data-proj="${k}" aria-pressed="${k===proj?'true':'false'}">${PROJECTS[k].label}</button>`).join('')}
      </div>
      <div class="quick-inputs">
        <div class="qfield" id="qk-qty-wrap">
          <label for="qk-qty" id="qk-qty-lbl">Yta (m²)</label>
          <input type="number" id="qk-qty" min="1" max="2000" step="1" value="${PROJECTS[proj].defQty}" inputmode="numeric">
          <span class="qhint">Räknar om riktmärket efter storlek</span>
        </div>
        <div class="qfield">
          <label for="qk-total">Offertens pris (kr inkl. moms)</label>
          <input type="number" id="qk-total" min="0" max="5000000" step="500" placeholder="Valfritt – lämna tomt för spann" inputmode="numeric">
          <span class="qhint">Före ROT-avdrag</span>
        </div>
        <div class="qfield">
          <label for="qk-pbasis">Riktmärket avser</label>
          <input type="text" id="qk-pbasis" value="${PROJECTS[proj].basis}" readonly tabindex="-1">
          <span class="qhint">Grov marknadsreferens</span>
        </div>
      </div>
    </div>

    <div class="quick-out" id="qk-out" aria-live="polite"></div>
  `;

  const $ = id => document.getElementById(id);
  const out = $('qk-out');

  function renderHourly(){
    const d = HOURLY[trade];
    const rate = Math.max(0, Number($('qk-rate').value) || 0);
    const hours = Math.max(0, Number($('qk-hours').value) || 0);
    const owners = Number($('qk-owners').value) === 2 ? 2 : 1;

    const minScale = 200;
    const maxScale = Math.max(Math.round(d.hi * 1.45), rate ? Math.round(rate * 1.15) : 1300);
    const span = maxScale - minScale;
    const pct = v => clamp(((v - minScale) / span) * 100, 0, 100);

    let cls = 'ok', statusTxt = 'Inom vanligt spann', pinCls = '', verdict = '';
    if(!rate){
      cls = 'info'; statusTxt = 'Fyll i ett timpris';
      verdict = `Vanligt timpris för ${d.label.toLowerCase()} ligger på ${kr(d.lo)}–${kr(d.hi)}/h inkl. moms (snitt ca ${kr(d.mid)}/h).`;
    } else if(rate < d.floor){
      cls = 'bad'; statusTxt = 'Under arbetsgivarens lönekostnad'; pinCls = 'bad';
      verdict = `${kr(rate)}/h ligger under vad en anställd ${d.label.toLowerCase()} normalt kostar per arbetad timme (~${kr(d.floor)}/h inkl. moms). Kontrollera F-skatt, försäkring och vad som ingår.`;
    } else if(rate < d.lo){
      cls = 'warn'; statusTxt = 'Under vanligt spann'; pinCls = 'warn';
      verdict = `${kr(rate)}/h ligger under vanligt spann (${kr(d.lo)}–${kr(d.hi)}/h inkl. moms). Fråga om framkörning, material eller bortforsling debiteras separat.`;
    } else if(rate > d.hi){
      cls = 'warn'; statusTxt = 'Över vanligt spann'; pinCls = 'warn';
      verdict = `${kr(rate)}/h ligger över vanligt spann (${kr(d.lo)}–${kr(d.hi)}/h inkl. moms). Specialkompetens, kort uppdrag eller längre resor kan förklara skillnaden.`;
    } else {
      verdict = `${kr(rate)}/h ligger inom det vanliga spannet för ${d.label.toLowerCase()} (${kr(d.lo)}–${kr(d.hi)}/h inkl. moms, snitt ca ${kr(d.mid)}/h).`;
    }

    const labor = rate * hours;
    const rawRot = labor * 0.30;
    const cap = owners * 50000;
    const rot = Math.min(rawRot, cap);
    const toPay = Math.max(0, labor - rot);
    const hitCap = rawRot > cap;
    const onRoot = location.pathname === '/';

    out.innerHTML = `
      <div class="qmeter-top">
        <span class="qstatus ${cls}">${statusTxt}</span>
        <span class="qrange-txt">Spann: <strong>${kr(d.lo)}–${kr(d.hi)}/h</strong> · Lönekostnadsgolv ca ${kr(d.floor)}/h</span>
      </div>
      <div class="qbar" aria-hidden="true">
        <div class="qbar-band" style="left:${pct(d.lo)}%;width:${Math.max(4, pct(d.hi) - pct(d.lo))}%"></div>
        <div class="qbar-floor" style="left:${pct(d.floor)}%"></div>
        ${rate ? `<div class="qbar-pin ${pinCls}" style="left:${pct(rate)}%"></div>` : ''}
      </div>
      <div class="qbar-scale">
        <span>Golv ${kr(d.floor)}</span>
        <span>Normalt ${kr(d.lo)}–${kr(d.hi)}/h</span>
        <span>${kr(maxScale)}</span>
      </div>
      <p class="qverdict">${verdict}<small>Källa: ${d.src}. Öppna riktmärken, inget facit.</small></p>
      <table class="qrot-ledger" aria-label="ROT-uträkning 2027">
        <tr><td>Arbetskostnad (${hours} timmar à ${kr(rate)})</td><td>${kr(labor)}</td></tr>
        <tr><td>Preliminärt ROT-avdrag 2027 (30 %)</td><td>−${kr(rot)}</td></tr>
        <tr class="qrot-total"><td>Att betala för arbetet efter ROT</td><td>${kr(toPay)}</td></tr>
      </table>
      ${hitCap ? `<p class="qrot-cap">Avdraget når taket på ${kr(cap)} för ${owners===2?'2 delägare':'1 person'} (30 % hade annars varit ${kr(rawRot)}). Material och resor ger inte ROT.</p>` : ''}
      <div class="quick-bridge">
        <span>Vill du kontrollera hela offerten mot moms, ROT och villkor?</span>
        <a href="${onRoot ? '#app' : '/'}">${onRoot ? 'Lägg in offerten högst upp' : 'Granska din offert gratis'}</a>
      </div>
    `;
  }

  function renderProject(){
    const d = PROJECTS[proj];
    const isFixed = d.unit === 'fast';
    const qty = isFixed ? 1 : Math.max(1, Number($('qk-qty').value) || d.defQty);
    const total = Math.max(0, Number($('qk-total').value) || 0);
    const loTot = d.lo * qty;
    const hiTot = d.hi * qty;

    const maxScale = Math.max(Math.round(hiTot * 1.45), total ? Math.round(total * 1.15) : hiTot * 1.45);
    const pct = v => clamp((v / Math.max(1, maxScale)) * 100, 0, 100);

    let cls = 'info', statusTxt = 'Riktmärke för din storlek', pinCls = '', verdict = '';
    const sizeLabel = isFixed ? d.label.toLowerCase() : `${qty} ${d.unit} ${d.label.toLowerCase()}`;
    if(!total){
      verdict = `För ${sizeLabel} anger publika prisguider normalt ${kr(loTot)}–${kr(hiTot)} inkl. moms före ROT (${d.basis}). ${d.note}`;
    } else if(total < loTot){
      cls = 'warn'; statusTxt = 'Under grovt riktmärke'; pinCls = 'warn';
      verdict = `${kr(total)} ligger under riktmärket (${kr(loTot)}–${kr(hiTot)}) för ${sizeLabel}. Dubbelkolla att rivning, material, bortforsling och moms verkligen ingår.`;
    } else if(total > hiTot){
      cls = 'warn'; statusTxt = 'Över grovt riktmärke'; pinCls = 'warn';
      verdict = `${kr(total)} ligger över riktmärket (${kr(loTot)}–${kr(hiTot)}) för ${sizeLabel}. Materialval, underlag eller extra arbeten kan förklara det – be om uppdelning.`;
    } else {
      cls = 'ok'; statusTxt = 'Inom grovt riktmärke';
      verdict = `${kr(total)} ligger inom riktmärket (${kr(loTot)}–${kr(hiTot)}) för ${sizeLabel}. ${d.note}`;
    }

    const mrBridge = d.mrUrl
      ? `<div class="quick-bridge"><span>Vill du se normal materialåtgång för ${isFixed?'jobbet':qty+' '+d.unit}?</span><a href="${d.mrUrl}" rel="noopener">${d.mrTxt}</a></div>`
      : '';
    const onRoot = location.pathname === '/';

    out.innerHTML = `
      <div class="qmeter-top">
        <span class="qstatus ${cls}">${statusTxt}</span>
        <span class="qrange-txt">Riktmärke: <strong>${kr(loTot)}–${kr(hiTot)}</strong></span>
      </div>
      <div class="qbar" aria-hidden="true">
        <div class="qbar-band" style="left:${pct(loTot)}%;width:${Math.max(5, pct(hiTot) - pct(loTot))}%"></div>
        ${total ? `<div class="qbar-pin ${pinCls}" style="left:${pct(total)}%"></div>` : ''}
      </div>
      <div class="qbar-scale">
        <span>0 kr</span>
        <span>${kr(loTot)} – ${kr(hiTot)}</span>
        <span>${kr(maxScale)}</span>
      </div>
      <p class="qverdict">${verdict}<small>Källa: ${d.src}. Publika prisguider är grova referenser.</small></p>
      ${mrBridge}
      <div class="quick-bridge">
        <span>Vill du kontrollera moms, ROT, rabatter och det finstilta i dokumentet?</span>
        <a href="${onRoot ? '#app' : '/'}">${onRoot ? 'Lägg in offerten högst upp' : 'Granska din offert gratis'}</a>
      </div>
    `;
  }

  function syncProjectFields(){
    const d = PROJECTS[proj];
    const fixed = d.unit === 'fast';
    $('qk-qty-wrap').classList.toggle('hidden', fixed);
    $('qk-qty-lbl').textContent = d.unit === 'st' ? 'Antal (st)' : 'Yta (m²)';
    $('qk-qty').value = d.defQty;
    $('qk-pbasis').value = d.basis;
  }

  function setMode(m){
    mode = m;
    if($('qm-hourly')) $('qm-hourly').setAttribute('aria-selected', m === 'hourly' ? 'true' : 'false');
    if($('qm-project')) $('qm-project').setAttribute('aria-selected', m === 'project' ? 'true' : 'false');
    $('qk-hourly-pane').classList.toggle('hidden', m !== 'hourly');
    $('qk-project-pane').classList.toggle('hidden', m !== 'project');
    if(m === 'hourly') renderHourly(); else renderProject();
  }

  if($('qm-hourly')) $('qm-hourly').addEventListener('click', () => setMode('hourly'));
  if($('qm-project')) $('qm-project').addEventListener('click', () => setMode('project'));

  $('qk-trades').addEventListener('click', ev => {
    const b = ev.target.closest('[data-trade]');
    if(!b) return;
    trade = b.dataset.trade;
    $('qk-trades').querySelectorAll('[data-trade]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    $('qk-rate').value = HOURLY[trade].defRate;
    $('qk-hours').value = HOURLY[trade].defHours;
    renderHourly();
  });

  $('qk-projects').addEventListener('click', ev => {
    const b = ev.target.closest('[data-proj]');
    if(!b) return;
    proj = b.dataset.proj;
    $('qk-projects').querySelectorAll('[data-proj]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    syncProjectFields();
    renderProject();
  });

  ['qk-rate','qk-hours','qk-owners'].forEach(id => $(id).addEventListener('input', renderHourly));
  ['qk-qty','qk-total'].forEach(id => $(id).addEventListener('input', renderProject));

  renderHourly();
}

if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();
