/* Snabbkoll & kalkylatorer: Timpris, projektpris, ROT 2027 och 15 %-regeln (gmo-v38)
   - Exakt heltalsaritmetik för 15 %-tak (offR * 115 + 50) / 100 och ROT 30 % / värmepumpsschablon (0 flyttalsfel mot worker/src/rules.js).
   - Arbetskostnadsprojekt (målning, kakel) varnar aldrig om material.
   - Mejlmall för 15 %-regeln anger ostridigt grundbelopp (offert + ÄTA) utan att ge bort +15 %-påslag före specifikation (36, 38, 40, 41 §).
   - Svensk decimalformatering, validering av 0/negativa tal, kollisionsfri mätarskale-etikett och clipboard-fallback. */
(function(){
'use strict';

const HOURLY = {
  snickare:     { label:'Snickare',     floor:380, lo:550, hi:800,  mid:'snitt ca 707\u00A0kr/h',  defRate:690, defHours:24, src:'Byggahus.se mars 2026 och SCB lönestatistik 2025' },
  elektriker:   { label:'Elektriker',   floor:310, lo:650, hi:950,  mid:'snitt ca 835\u00A0kr/h',  defRate:820, defHours:12, src:'Byggahus.se maj 2026 och SCB lönestatistik 2025' },
  vvs:          { label:'VVS-montör',   floor:380, lo:700, hi:1050, mid:'snitt ca 851\u00A0kr/h',  defRate:850, defHours:14, src:'Byggahus.se jun–aug 2026 och SCB lönestatistik 2025' },
  malare:       { label:'Målare',       floor:360, lo:480, hi:750,  mid:'median ca 600\u00A0kr/h', defRate:600, defHours:20, src:'Hantverkskollen 2026 (147 företag), Byggahus.se 2024 och SCB' },
  plattsattare: { label:'Plattsättare', floor:450, lo:580, hi:900,  mid:'median ca 690\u00A0kr/h', defRate:690, defHours:20, src:'Hantverkskollen 2026 (48 företag), Byggahus.se 2024 och SCB' }
};

const PROJECTS = {
  altan:     { label:'Altan / trall',     unit:'m²',  defQty:30,  lo:2500,   hi:6000,   basis:'total inkl. material (plintgrund)', inputLbl:'Offertens totalpris (kr inkl. moms)', note:'Tryckimpregnerat på plint ca 2 200–3 800, komposit ca 3 800–6 200 kr/m².', src:'BraByggare maj 2026', mrUrl:'https://materialraknaren.se/trall', mrTxt:'Räkna trall, reglar och skruv i Materialräknaren' },
  badrum:    { label:'Badrumsrenovering', unit:'m²',  defQty:5,   lo:185000, hi:225000, fixedRange:true, scopeArea:[4,6], basis:'totalrenovering 4–6 m² inkl. material', inputLbl:'Offertens totalpris (kr inkl. moms)', note:'Referensunderlaget gäller endast totalrenovering på 4–6 m². För andra ytor görs ingen bedömning.', src:'HelpHero, Byggstart, BraByggare, Badrumsexperter 2026', mrUrl:'https://materialraknaren.se/kakel-klinker', mrTxt:'Räkna kakel, klinker och fix i Materialräknaren' },
  tak:       { label:'Takomläggning',     unit:'m²',  defQty:120, lo:1200,   hi:3000,   basis:'total inkl. material (takyta, inte boyta)', inputLbl:'Offertens totalpris (kr inkl. moms)', note:'Typiskt kring 1 500 kr/m² beroende på taktyp och underlag.', src:'Byggstart 2026', mrUrl:'https://materialraknaren.se/takpannor', mrTxt:'Räkna takpannor, läkt och papp i Materialräknaren' },
  malning:   { label:'Invändig målning',  unit:'m²',  defQty:60,  lo:390,    hi:780,    laborOnly:true, basis:'arbetskostnad på behandlad yta', inputLbl:'Arbetskostnad i offerten (kr inkl. moms)', note:'Väggar 390–520, med spackling 520–720, tak 450–780 kr/m² (endast arbete).', src:'Hantverkskollen 2026 (147 företag)', mrUrl:'https://materialraknaren.se/farg', mrTxt:'Räkna färgåtgång i Materialräknaren' },
  kakel:     { label:'Kakel och klinker', unit:'m²',  defQty:20,  lo:400,    hi:1200,   laborOnly:true, basis:'arbetskostnad på plattsatt yta', inputLbl:'Arbetskostnad i offerten (kr inkl. moms)', note:'Gäller endast arbetskostnaden – be om uppdelning om offerten bara visar totalpris.', src:'Hantverkskollen 2026 (48 företag)', mrUrl:'https://materialraknaren.se/kakel-klinker', mrTxt:'Räkna plattor, fix och fog i Materialräknaren' },
  fonster:   { label:'Fönsterbyte',       unit:'st',  defQty:8,   lo:5000,   hi:18000,  intOnly:true, basis:'per fönster inkl. montering', inputLbl:'Offertens totalpris (kr inkl. moms)', note:'Priset beror starkt på fönstertyp och karm; enbart montering ofta 2 000–7 000 kr/st.', src:'Hantverkskollen 2026 (75 företag)', mrUrl:null, mrTxt:null },
  bergvarme: { label:'Bergvärme',         unit:'fast',defQty:1,   lo:100000, hi:250000, basis:'totalpris (pump, borrning och installation)', inputLbl:'Offertens totalpris (kr inkl. moms)', note:'Avser komplett installation (inte enbart pumpbyte). ROT-schablon i småhus: 35 % arbete.', src:'Offerta aug 2026', mrUrl:null, mrTxt:null },
  elcentral: { label:'Byte av elcentral', unit:'fast',defQty:1,   lo:6000,   hi:15000,  basis:'grovt totalpris för standardbyte', inputLbl:'Offertens totalpris (kr inkl. moms)', note:'Grov referens från publika prisguider utan redovisad metod – se den som utgångspunkt.', src:'Elektriker.se och Dorunner 2026', mrUrl:null, mrTxt:null }
};

const kr = n => Math.round(n).toLocaleString('sv-SE').replace(/ /g, '\u00A0') + '\u00A0kr';
const fmtNum = n => Number(n).toLocaleString('sv-SE', { maximumFractionDigits: 2 });
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const parsePos = raw => {
  const s = String(raw == null ? '' : raw).trim().replace(/\s+/g, '').replace(',', '.');
  if(!s) return null;
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? n : NaN;
};
const parseNonNeg = raw => {
  const s = String(raw == null ? '' : raw).trim().replace(/\s+/g, '').replace(',', '.');
  if(!s) return 0;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? n : NaN;
};

function copyText(text, btn, idleLabel){
  const done = () => { btn.textContent = 'Kopierat!'; setTimeout(() => { btn.textContent = idleLabel; }, 1800); };
  const fail = () => { btn.textContent = 'Markera och kopiera manuellt'; setTimeout(() => { btn.textContent = idleLabel; }, 2400); };
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done, () => {
      try{
        const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly','');
        ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
        const ok = document.execCommand('copy'); document.body.removeChild(ta);
        if(ok) done(); else fail();
      }catch(_){ fail(); }
    });
    return;
  }
  try{
    const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly','');
    ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy'); document.body.removeChild(ta);
    if(ok) done(); else fail();
  }catch(_){ fail(); }
}

function init(){
  const host = document.getElementById('snabbkoll-root');
  if(!host) return;

  const onlyMode = host.dataset.mode || 'both'; // 'both' | 'hourly' | 'rot' | 'invoice' | 'project'

  // ---- Eget läge för /faktura-hogre-an-offert/ (15 %-regeln enligt 36 § konsumenttjänstlagen) ----
  if(onlyMode === 'invoice'){
    let pType = 'ungefarligt'; // 'ungefarligt' | 'fast' | 'lopande'

    host.innerHTML = `
      <div class="quick-head">
        <div>
          <h2>${esc(host.dataset.title || 'Kolla om fakturan bryter mot 15\u00A0%-regeln')}</h2>
          <p>${esc(host.dataset.sub || 'Fyll i beloppen inkl. moms. Räknas lokalt i din webbläsare utan att något skickas vidare.')}</p>
        </div>
        <div class="quick-mode" role="group" aria-label="Prisform i offerten">
          <button type="button" id="iv-ung" aria-pressed="true">Ungefärligt pris</button>
          <button type="button" id="iv-fast" aria-pressed="false">Fast pris</button>
          <button type="button" id="iv-lop" aria-pressed="false">Löpande räkning</button>
        </div>
      </div>
      <div class="quick-inputs">
        <div class="qfield" id="iv-off-wrap">
          <label for="iv-off">Offertbelopp (kr inkl. moms)</label>
          <input type="number" id="iv-off" min="0" max="10000000" step="500" value="80000" inputmode="numeric">
          <span class="qhint">Ursprungligt pris i offerten</span>
        </div>
        <div class="qfield">
          <label for="iv-inv">Fakturabelopp (kr inkl. moms)</label>
          <input type="number" id="iv-inv" min="0" max="10000000" step="500" value="102000" inputmode="numeric">
          <span class="qhint">Summan på fakturan före ROT</span>
        </div>
        <div class="qfield" id="iv-ata-wrap">
          <label for="iv-ata">Godkända tillägg / ÄTA (valfritt)</label>
          <input type="text" id="iv-ata" value="0" inputmode="numeric" autocomplete="off">
          <span class="qhint">Extrajobb ni avtalat om i efterhand (kr)</span>
        </div>
      </div>
      <div class="quick-out" id="qk-out" aria-live="polite"></div>
    `;

    const $ = id => document.getElementById(id);
    function renderInv(){
      const offer = parsePos($('iv-off').value);
      const inv = parsePos($('iv-inv').value);
      const ataVal = parseNonNeg($('iv-ata').value);

      if(pType === 'lopande'){
        if(inv === null || Number.isNaN(inv)){
          $('qk-out').innerHTML = '<p class="qverdict">Fyll i ett fakturabelopp större än 0\u00A0kr för att få en färdig mejlmall för specificerad räkning.</p>';
          return;
        }
        const invR = Math.round(inv);
        const mailTxt = `Hej!\n\nJag har fått fakturan på ${kr(invR)}. Eftersom vi avtalat om löpande räkning vill jag enligt 40 § konsumenttjänstlagen be om en specificerad räkning som visar hur priset har beräknats (arbetade timmar, timpris, material och eventuella tillägg), så att jag kan stämma av beloppet. Enligt 41 § konsumenttjänstlagen inväntar jag specifikationen innan betalning.\n\nVänliga hälsningar`;
        $('qk-out').innerHTML = `
          <div class="qmeter-top"><span class="qstatus info">Ingen 15\u00A0%-gräns vid löpande räkning</span></div>
          <p class="qverdict">Vid ren löpande räkning utan takpris finns ingen fast 15\u00A0%-gräns. Enligt 36\u00A0§ konsumenttjänstlagen ska priset ändå vara <strong>skäligt</strong>. Enligt 40\u00A0§ har du rätt till en <strong>specificerad räkning</strong> som visar hur priset har beräknats, och enligt 41\u00A0§ behöver du inte betala förrän du fått den om du begär den i tid.</p>
          <div class="trap-ask"><b>Färdigt mejl – begär specificerad faktura</b><pre style="white-space:pre-wrap;font:14.5px/1.5 'Source Sans 3',sans-serif;margin:6px 0 8px;color:var(--ink)">${esc(mailTxt)}</pre><button type="button" class="btn sec" id="iv-copy">Kopiera mejlmall</button></div>
        `;
        const b = $('iv-copy');
        if(b) b.addEventListener('click', () => copyText(mailTxt, b, 'Kopiera mejlmall'));
        return;
      }

      if(offer === null || Number.isNaN(offer) || inv === null || Number.isNaN(inv)){
        $('qk-out').innerHTML = '<p class="qverdict">Fyll i både offertbelopp och fakturabelopp (större än 0\u00A0kr) för att räkna ut skillnaden.</p>';
        return;
      }
      if(Number.isNaN(ataVal)){
        $('qk-out').innerHTML = '<p class="qverdict">Ange godkända tillägg (ÄTA) som 0 eller ett positivt belopp i kronor.</p>';
        return;
      }

      const offR = Math.round(offer);
      const invR = Math.round(inv);
      const ata = Math.round(ataVal);
      const basePlusAta = offR + ata;
      // Exakt heltalsaritmetik för +15 % (undviker IEEE-754-fel som 10250 * 1.15 = 11787.499999999998)
      const cap15 = Math.floor((offR * 115 + 50) / 100);
      const maxAllowed = pType === 'ungefarligt' ? cap15 + ata : basePlusAta;
      const diff = invR - basePlusAta;
      const pctOnOffer = (diff / offR) * 100;
      const excess = Math.max(0, invR - maxAllowed);
      const pctSignStr = (excess > 0 && pctOnOffer <= 15.05) ? '>15,0' : '+' + pctOnOffer.toFixed(1).replace('.', ',');

      let cls = 'ok', statusTxt = '', verdict = '', mailTxt = '';
      if(excess > 0){
        cls = 'bad';
        statusTxt = pType === 'ungefarligt'
          ? `Över 15\u00A0%-gränsen (${pctSignStr}\u00A0%${ata ? ' utöver offert och ÄTA' : ' mot offert'})`
          : `Över avtalat fast pris (+${kr(excess)})`;
        verdict = pType === 'ungefarligt'
          ? `Fakturan (${kr(invR)}) ligger <strong>${kr(excess)} över högsta tillåtna belopp (${kr(maxAllowed)})</strong> vid ungefärligt pris (${kr(offR)} + 15\u00A0%${ata ? ' + ' + kr(ata) + ' i godkända tillägg' : ''}). Enligt 36\u00A0§ konsumenttjänstlagen får ett ungefärligt pris överskridas med högst 15\u00A0% om inget annat avtalats (utöver rätt till pristillägg enligt 38\u00A0§) – och även en ökning inom 15\u00A0% måste vara motiverad.`
          : `Fakturan (${kr(invR)}) är <strong>${kr(excess)} högre än det fasta priset</strong>${ata ? ' inklusive godkända tillägg' : ''} (${kr(maxAllowed)}). Ett fast pris får inte överskridas utan avtalade tilläggsarbeten eller rätt till pristillägg enligt 38\u00A0§ konsumenttjänstlagen.`;
        if(pType === 'ungefarligt'){
          const lawLine = `Vår offert gällde ett ungefärligt pris på ${kr(offR)}${ata ? ` (plus godkända tillägg på ${kr(ata)}, totalt ${kr(basePlusAta)})` : ''}. Enligt 36 § konsumenttjänstlagen får ett ungefärligt pris överskridas med högst 15 % (${kr(maxAllowed)}) om inget annat avtalats (utöver eventuell rätt till pristillägg enligt 38 §), och varje ökning utöver uppskattningen måste motiveras.`;
          mailTxt = `Hej!\n\nJag har fått fakturan på ${kr(invR)}. ${lawLine}\n\nJag vill enligt 40 § konsumenttjänstlagen be om en specificerad räkning som visar hur beloppet har beräknats och vad ökningen på ${kr(diff)} avser. Tills vi rett ut specifikationen betalar jag det ostridiga grundbeloppet (${kr(basePlusAta)}) och håller inne / bestrider mellanskillnaden på ${kr(diff)} (varav ${kr(excess)} dessutom överstiger 15 %-gränsen), med hänvisning till 40–41 §§ konsumenttjänstlagen.\n\nVänliga hälsningar`;
        } else {
          const lawLine = ata
            ? `Vår offert gällde ett fast pris på ${kr(offR)} plus godkända tillägg på ${kr(ata)}, totalt ${kr(basePlusAta)}.`
            : `Vår offert gällde ett fast pris på ${kr(offR)}.`;
          mailTxt = `Hej!\n\nJag har fått fakturan på ${kr(invR)}. ${lawLine}\n\nJag vill enligt 40 § konsumenttjänstlagen be om en specifikation som visar vad tillägget på ${kr(excess)} avser och hur det har beräknats. Tills vi rett ut det betalar jag det ostridiga avtalade beloppet (${kr(basePlusAta)}) och bestrider överskjutande ${kr(excess)} (40–41 §§ konsumenttjänstlagen).\n\nVänliga hälsningar`;
        }
      } else if(diff > 0 && pType === 'ungefarligt'){
        cls = 'warn';
        statusTxt = `Inom 15\u00A0%-gränsen (${pctSignStr}\u00A0%${ata ? ' utöver offert och ÄTA' : ''})`;
        verdict = `Fakturan (${kr(invR)}) ligger inom 15\u00A0%-taket (${kr(maxAllowed)}), men är <strong>${kr(diff)} högre än offerten${ata ? ' inklusive godkända tillägg' : ''}</strong>. Kom ihåg att 15\u00A0% är ett maxtak – inte ett fritt påslag. Du har enligt 40\u00A0§ rätt att begära en specificerad räkning som visar hur priset har beräknats innan du betalar (41\u00A0§).`;
        mailTxt = `Hej!\n\nJag har fått fakturan på ${kr(invR)}, vilket är ${kr(diff)} högre än det ungefärliga priset i offerten (${kr(offR)}${ata ? ` plus godkända tillägg på ${kr(ata)}` : ''}). Kan ni enligt 40 § konsumenttjänstlagen skicka en specificerad räkning som visar arbetade timmar, material och vad ökningen beror på?\n\nVänliga hälsningar`;
      } else {
        cls = 'ok';
        statusTxt = diff < 0 ? `Lägre än offerten (${kr(diff)})` : 'Stämmer med offerten';
        verdict = `Fakturabeloppet (${kr(invR)}) överstiger inte ${pType === 'fast' ? 'det fasta priset' : 'det ungefärliga priset'}${ata ? ' inklusive godkända tillägg' : ''} (${kr(basePlusAta)}).`;
      }

      const maxRowLabel = pType === 'ungefarligt'
        ? (ata ? 'Högsta belopp vid +15\u00A0% inkl. ÄTA (36\u00A0§)' : 'Högsta belopp vid +15\u00A0% (36\u00A0§)')
        : (ata ? 'Avtalat fast pris inkl. tillägg' : 'Avtalat fast pris');
      const bottomLabel = excess > 0
        ? 'Över lagens gräns (att bestrida)'
        : (diff > 0 ? 'Ökning inom 15\u00A0%-gränsen (kräver motivering)' : 'Skillnad mot offert' + (ata ? ' + ÄTA' : ''));
      const bottomVal = excess > 0
        ? '+' + kr(excess)
        : (diff > 0 ? '+' + kr(diff) : (diff < 0 ? '−' + kr(Math.abs(diff)) : '0\u00A0kr'));

      $('qk-out').innerHTML = `
        <div class="qmeter-top"><span class="qstatus ${cls}">${statusTxt}</span></div>
        <table class="qrot-ledger" aria-label="Jämförelse mellan offert och faktura">
          <tr><td>Offertbelopp inkl. moms</td><td>${kr(offR)}</td></tr>
          ${ata ? `<tr><td>Godkända tillägg / ÄTA</td><td>+${kr(ata)}</td></tr>` : ''}
          <tr><td>${maxRowLabel}</td><td>${kr(maxAllowed)}</td></tr>
          <tr><td>Fakturabelopp inkl. moms</td><td>${kr(invR)}</td></tr>
          <tr class="qrot-total"><td>${bottomLabel}</td><td>${bottomVal}</td></tr>
        </table>
        <p class="qverdict" style="margin-top:12px">${verdict}<small>Vägledning utifrån konsumenttjänstlagen (1985:716), inte juridisk rådgivning i ett enskilt fall.</small></p>
        ${mailTxt ? `<div class="trap-ask"><b>Färdigt mejl att kopiera och anpassa</b><pre style="white-space:pre-wrap;font:14.5px/1.5 'Source Sans 3',sans-serif;margin:6px 0 8px;color:var(--ink)">${esc(mailTxt)}</pre><button type="button" class="btn sec" id="iv-copy">Kopiera mejlmall</button></div>` : ''}
        <div class="quick-bridge">
          <span>Ska du beställa ett nytt jobb snart?</span>
          <a href="/">Granska nästa hantverkaroffert gratis innan du skriver på</a>
        </div>
      `;
      const b = $('iv-copy');
      if(b) b.addEventListener('click', () => copyText(mailTxt, b, 'Kopiera mejlmall'));
    }

    [['iv-ung','ungefarligt'],['iv-fast','fast'],['iv-lop','lopande']].forEach(([id, val]) => {
      $(id).addEventListener('click', () => {
        pType = val;
        ['iv-ung','iv-fast','iv-lop'].forEach(x => $(x).setAttribute('aria-pressed', x===id?'true':'false'));
        $('iv-off-wrap').classList.toggle('hidden', val === 'lopande');
        $('iv-ata-wrap').classList.toggle('hidden', val === 'lopande');
        renderInv();
      });
    });
    ['iv-off','iv-inv','iv-ata'].forEach(id => $(id).addEventListener('input', renderInv));
    renderInv();
    return;
  }

  // ---- Eget direkt-läge för ROT-sidan (arbetskostnad direkt eller värmepumpsschablon) ----
  if(onlyMode === 'rot'){
    let rotType = 'arbete';

    host.innerHTML = `
      <div class="quick-head">
        <div>
          <h2>${esc(host.dataset.title || 'Räkna ut preliminärt ROT-avdrag')}</h2>
          <p>${esc(host.dataset.sub || 'Skriv in arbetskostnaden från offerten (eller totalpriset vid värmepump på fast totalentreprenad).')}</p>
        </div>
        <div class="quick-mode" role="group" aria-label="Typ av ROT-uträkning">
          <button type="button" id="rt-arb" aria-pressed="true">Arbetskostnad</button>
          <button type="button" id="rt-vp35" aria-pressed="false">Bergvärme (35\u00A0%)</button>
          <button type="button" id="rt-vp30" aria-pressed="false">Luft-/frånluftspump (30\u00A0%)</button>
        </div>
      </div>
      <div class="quick-inputs">
        <div class="qfield">
          <label for="rt-amt" id="rt-amt-lbl">Arbetskostnad (kr inkl. moms)</label>
          <input type="number" id="rt-amt" min="0" max="5000000" step="100" value="50000" inputmode="numeric">
          <span class="qhint" id="rt-amt-hint">Endast arbete – inte material eller resor</span>
        </div>
        <div class="qfield">
          <label for="rt-owners">Delägare som söker ROT</label>
          <select id="rt-owners">
            <option value="1" selected>1 person (högst 50 000 kr/år)</option>
            <option value="2">2 personer (högst 100 000 kr/år)</option>
          </select>
          <span class="qhint">Förutsätter fullt kvarvarande ROT- och RUT-utrymme</span>
        </div>
      </div>
      <div class="quick-out" id="qk-out" aria-live="polite"></div>
    `;

    const $ = id => document.getElementById(id);
    function renderRot(){
      const amt = parsePos($('rt-amt').value);
      const owners = $('rt-owners').value === '2' ? 2 : 1;

      if(amt === null || Number.isNaN(amt)){
        $('qk-out').innerHTML = '<p class="qverdict">Fyll i ett belopp större än 0\u00A0kr för att räkna ut preliminärt ROT-avdrag.</p>';
        return;
      }
      const total = Math.round(amt);
      const sharePct = rotType === 'vp35' ? 35 : rotType === 'vp30' ? 30 : 100;
      // Exakt enkel avrundning synkad med worker/src/rules.js (0 kr dubbelavrundningsfel)
      const laborBase = Math.floor((total * sharePct + 50) / 100);
      const rawRotNumerator = total * sharePct * 30; // divideras med 10000
      const rawRot = Math.floor((rawRotNumerator + 5000) / 10000);
      const maxRotCap = owners * 50000;
      const hitCap = rawRotNumerator > maxRotCap * 10000;
      const rot = hitCap ? maxRotCap : rawRot;
      const toPay = total - rot;

      $('qk-out').innerHTML = `
        <table class="qrot-ledger" aria-label="Preliminär ROT-uträkning">
          ${rotType !== 'arbete' ? `<tr><td>Totalpris (fast totalentreprenad i småhus)</td><td>${kr(total)}</td></tr>
          <tr><td>Schabloniserad arbetsdel (${sharePct}\u00A0%)</td><td>${kr(laborBase)}</td></tr>` :
          `<tr><td>Arbetskostnad inkl. moms</td><td>${kr(total)}</td></tr>`}
          <tr><td>Högsta möjliga ROT-avdrag (30\u00A0% på arbete)</td><td>−${kr(rot)}</td></tr>
          <tr class="qrot-total"><td>Att betala efter ROT</td><td>${kr(toPay)}</td></tr>
        </table>
        ${hitCap ? `<p class="qrot-cap">Avdraget når ROT-taket på ${kr(maxRotCap)} för ${owners===2?'2 delägare':'1 person'} (30\u00A0% hade annars varit ${kr(rawRot)}).</p>` : ''}
        <p class="qrot-note">Högsta teoretiska avdrag enligt Skatteverkets regler (kontrollerat 2026-12-31), förutsatt att du har fullt ROT- och RUT-utrymme kvar och tillräcklig skatt att räkna av. Ditt exakta kvarvarande utrymme ser du i Skatteverkets e-tjänst Mina skattereduktioner.</p>
        <div class="quick-bridge">
          <span>Har du fått en offert med ROT?</span>
          <a href="/">Kontrollera ROT i din riktiga offert gratis</a>
        </div>
      `;
    }

    [['rt-arb','arbete'],['rt-vp35','vp35'],['rt-vp30','vp30']].forEach(([id, val]) => {
      $(id).addEventListener('click', () => {
        rotType = val;
        ['rt-arb','rt-vp35','rt-vp30'].forEach(x => $(x).setAttribute('aria-pressed', x===id?'true':'false'));
        $('rt-amt-lbl').textContent = val==='arbete' ? 'Arbetskostnad (kr inkl. moms)' : 'Totalpris värmepump (kr inkl. moms)';
        $('rt-amt-hint').textContent = val==='arbete' ? 'Endast arbete – inte material eller resor' : 'Avser fast totalpris i småhus';
        renderRot();
      });
    });
    ['rt-amt','rt-owners'].forEach(id => $(id).addEventListener('input', renderRot));
    renderRot();
    return;
  }

  // ---- Startsidan & Timprissidan ----
  let mode = onlyMode === 'project' ? 'project' : 'hourly';
  let trade = 'snickare';
  let proj = 'altan';
  let userEditedHours = false;
  let userEditedRate = false;

  const heading = host.dataset.title || (onlyMode === 'hourly' ? 'Testa timpriset i din offert' : 'Snabbkoll på timpris, projektpris och ROT');
  const sub = host.dataset.sub || 'Räknas lokalt i din webbläsare utan filuppladdning. Förifyllda siffror är ett räkneexempel – byt till dina egna.';
  const showTabs = onlyMode === 'both';

  host.innerHTML = `
    <div class="quick-head">
      <div>
        <h2>${esc(heading)}</h2>
        <p>${esc(sub)}</p>
      </div>
      ${showTabs ? `<div class="quick-mode" role="group" aria-label="Välj typ av snabbkoll">
        <button type="button" id="qm-hourly" aria-pressed="${mode==='hourly'}">Timpris och ROT</button>
        <button type="button" id="qm-project" aria-pressed="${mode==='project'}">Projektpris</button>
      </div>` : ''}
    </div>

    <div id="qk-hourly-pane" class="${mode==='hourly'?'':'hidden'}">
      <div class="quick-choices" id="qk-trades" role="group" aria-label="Välj yrke">
        ${Object.keys(HOURLY).map(k => `<button type="button" class="quick-choice" data-trade="${k}" aria-pressed="${k===trade?'true':'false'}">${HOURLY[k].label}</button>`).join('')}
      </div>
      <div class="quick-inputs">
        <div class="qfield">
          <label for="qk-rate">Timpris (kr/h inkl. moms)</label>
          <input type="number" id="qk-rate" min="0" max="5000" step="10" value="${HOURLY[trade].defRate}" inputmode="numeric">
          <span class="qhint">Inklusive moms, före ROT</span>
        </div>
        <div class="qfield">
          <label for="qk-hours">Antal arbetstimmar</label>
          <input type="text" id="qk-hours" value="${HOURLY[trade].defHours}" inputmode="decimal" autocomplete="off">
          <span class="qhint">Underlag för ROT-raden (t.ex. 8 eller 12,5)</span>
        </div>
        <div class="qfield">
          <label for="qk-owners">Delägare som söker ROT</label>
          <select id="qk-owners">
            <option value="1" selected>1 person (max 50 000 kr/år)</option>
            <option value="2">2 personer (max 100 000 kr/år)</option>
          </select>
          <span class="qhint">Högst 30 %, fullt utrymme antas</span>
        </div>
      </div>
    </div>

    <div id="qk-project-pane" class="${mode==='project'?'':'hidden'}">
      <div class="quick-choices" id="qk-projects" role="group" aria-label="Välj typ av projekt">
        ${Object.keys(PROJECTS).map(k => `<button type="button" class="quick-choice" data-proj="${k}" aria-pressed="${k===proj?'true':'false'}">${PROJECTS[k].label}</button>`).join('')}
      </div>
      <div class="quick-inputs">
        <div class="qfield" id="qk-qty-wrap">
          <label for="qk-qty" id="qk-qty-lbl">Yta (m²)</label>
          <input type="text" id="qk-qty" value="${PROJECTS[proj].defQty}" inputmode="decimal" autocomplete="off">
          <span class="qhint" id="qk-qty-hint">Anpassar riktmärket till din storlek</span>
        </div>
        <div class="qfield">
          <label for="qk-total" id="qk-total-lbl">${PROJECTS[proj].inputLbl}</label>
          <input type="number" id="qk-total" min="0" max="5000000" step="500" placeholder="Valfritt – lämna tomt för spann" inputmode="numeric">
          <span class="qhint">Före ROT-avdrag</span>
        </div>
        <div class="qfield">
          <label for="qk-pbasis">Riktmärket avser</label>
          <input type="text" id="qk-pbasis" value="${PROJECTS[proj].basis}" readonly tabindex="-1">
          <span class="qhint">Prisunderlag från 2026</span>
        </div>
      </div>
    </div>

    <div class="quick-out" id="qk-out" aria-live="polite"></div>
  `;

  const $ = id => document.getElementById(id);
  const out = $('qk-out');

  function renderHourly(){
    const d = HOURLY[trade];
    const rateRaw = parsePos($('qk-rate').value);
    const hoursRaw = $('qk-hours').value;
    const hours = parsePos(hoursRaw);
    const owners = $('qk-owners').value === '2' ? 2 : 1;

    if(rateRaw === null || Number.isNaN(rateRaw)){
      out.innerHTML = `<p class="qverdict">Fyll i ett timpris större än 0\u00A0kr (inkl. moms) för att jämföra mot intervallet för ${d.label.toLowerCase()} (${kr(d.lo)}–${kr(d.hi)}/h, ${d.mid}).<small>Källa: ${d.src}.</small></p>`;
      return;
    }

    const rate = Math.round(rateRaw);
    const minScale = rate < 200 ? 0 : 200;
    const maxScale = Math.max(Math.round(d.hi * 1.45), Math.round(rate * 1.15));
    const span = maxScale - minScale;
    const pct = v => clamp(((v - minScale) / span) * 100, 0, 100);
    const floorPct = pct(d.floor);
    // Visa bara golvetiketten under skalan när den inte krockar med vänster/höger tick (t.ex. på 390 px eller extrema belopp)
    const showFloorTick = floorPct >= 22 && floorPct <= 78;

    let cls = 'ok', statusTxt = 'Inom vanligt spann (underlag 2026)', pinCls = '', verdict = '';
    if(rate < d.floor){
      cls = 'bad'; statusTxt = 'Under uppskattat lönekostnadsgolv'; pinCls = 'bad';
      verdict = `Timpriset ${kr(rate)}/h ligger under vad en anställd ${d.label.toLowerCase()} kostar arbetsgivaren per arbetad timme, även med en lön bland de lägsta tio procenten i yrket (referensgolv ca ${kr(d.floor)}/h inkl. moms, härlett från SCB:s lönestatistik och Skatteverkets arbetsgivaravgift). Fråga vad som ingår och kontrollera F-skatt och försäkring.`;
    } else if(rate < d.lo){
      cls = 'warn'; statusTxt = 'Under vanligt spann'; pinCls = 'warn';
      verdict = `${kr(rate)}/h ligger under intervallet för ${d.label.toLowerCase()} (${kr(d.lo)}–${kr(d.hi)}/h inkl. moms). Lågt pris kan bero på låga omkostnader eller att framkörning, material och bortforsling debiteras separat.`;
    } else if(rate > d.hi){
      cls = 'warn'; statusTxt = 'Över vanligt spann'; pinCls = 'warn';
      verdict = `${kr(rate)}/h ligger över intervallet för ${d.label.toLowerCase()} (${kr(d.lo)}–${kr(d.hi)}/h inkl. moms). Be om motivering – specialkompetens, kort uppdrag eller resor kan förklara skillnaden.`;
    } else {
      verdict = `${kr(rate)}/h ligger inom det vanliga spannet för ${d.label.toLowerCase()} (${kr(d.lo)}–${kr(d.hi)}/h inkl. moms, ${d.mid}).`;
    }

    const hasH = hours !== null && !Number.isNaN(hours);
    const badH = hoursRaw.trim() !== '' && Number.isNaN(hours);
    const labor = hasH ? Math.round(rate * hours) : 0;
    const cap = owners * 50000;
    const hitCap = hasH && (labor * 30 > cap * 100);
    const rawRot = hasH ? Math.floor((labor * 30 + 50) / 100) : 0;
    const rot = hitCap ? cap : rawRot;
    const toPay = labor - rot;
    const onRoot = location.pathname === '/';
    const hourWord = hours === 1 ? 'timme' : 'timmar';

    out.innerHTML = `
      <div class="qmeter-top">
        <span class="qstatus ${cls}">${statusTxt}</span>
        <span class="qrange-txt">Spann: <strong>${kr(d.lo)}–${kr(d.hi)}/h</strong> · Referensgolv ca ${kr(d.floor)}/h</span>
      </div>
      <div class="qbar" aria-hidden="true">
        <div class="qbar-band" style="left:${pct(d.lo)}%;width:${Math.max(4, pct(d.hi) - pct(d.lo))}%"></div>
        <div class="qbar-floor" style="left:${floorPct}%"></div>
        <div class="qbar-pin ${pinCls}" style="left:${pct(rate)}%"></div>
        <span class="qbar-tick left">${kr(minScale)}</span>
        ${showFloorTick ? `<span class="qbar-tick" style="left:${floorPct}%">Golv ${kr(d.floor)}</span>` : ''}
        <span class="qbar-tick right">${kr(maxScale)}</span>
      </div>
      <p class="qverdict">${verdict}<small>Källa: ${d.src}. Öppna riktmärken, inget facit.</small></p>
      ${hasH ? `<table class="qrot-ledger" aria-label="Preliminär ROT-uträkning">
        <tr><td>Arbetskostnad (${fmtNum(hours)}\u00A0${hourWord} à ${kr(rate)})</td><td>${kr(labor)}</td></tr>
        <tr><td>Högsta möjliga ROT-avdrag (30\u00A0%)</td><td>−${kr(rot)}</td></tr>
        <tr class="qrot-total"><td>Att betala för arbetet efter ROT</td><td>${kr(toPay)}</td></tr>
      </table>
      ${hitCap ? `<p class="qrot-cap">Avdraget når taket på ${kr(cap)} för ${owners===2?'2 delägare':'1 person'} (30\u00A0% hade annars varit ${kr(rawRot)}). Material och resor ger inte ROT.</p>` : ''}
      <p class="qrot-note">Högsta teoretiska avdrag under förutsättning att villkoren är uppfyllda och hela ROT/RUT-utrymmet finns kvar.</p>`
      : `<p class="qrot-note">${badH ? 'Ange antal arbetstimmar som ett tal större än 0 (t.ex. 8 eller 12,5).' : 'Fyll i antal arbetstimmar för att räkna ut preliminärt ROT-avdrag.'}</p>`}
      <div class="quick-bridge">
        <span>Vill du kontrollera hela offerten – moms, summering och villkor?</span>
        <a href="${onRoot ? '#drop' : '/'}">${onRoot ? 'Lägg in offerten högst upp' : 'Granska din offert gratis'}</a>
      </div>
    `;
  }

  function renderProject(){
    const d = PROJECTS[proj];
    const isFixed = d.unit === 'fast';
    const rawQty = parsePos($('qk-qty').value);
    const totalRawStr = $('qk-total').value;
    const total = parsePos(totalRawStr);
    const onRoot = location.pathname === '/';

    if(!isFixed && (rawQty === null || Number.isNaN(rawQty))){
      out.innerHTML = `<p class="qverdict">Fyll i ${d.unit==='st'?'antal fönster (heltal större än 0)':'yta i m² (större än 0)'} för att se riktmärket för ${d.label.toLowerCase()}.</p>`;
      return;
    }
    if(d.intOnly && !Number.isInteger(rawQty)){
      out.innerHTML = '<p class="qverdict">Ange ett helt antal fönster (till exempel 6 eller 8).</p>';
      return;
    }
    if(d.scopeArea && (rawQty < d.scopeArea[0] || rawQty > d.scopeArea[1])){
      out.innerHTML = `
        <div class="qmeter-top"><span class="qstatus info">Utanför referensytan (${d.scopeArea[0]}–${d.scopeArea[1]}\u00A0m²)</span></div>
        <p class="qverdict">Vårt prisunderlag för badrumsrenovering gäller bara totalrenovering av normalstora badrum på <strong>${d.scopeArea[0]}–${d.scopeArea[1]}\u00A0m²</strong> (${kr(d.lo)}–${kr(d.hi)} inkl. material och moms före ROT). För ${fmtNum(rawQty)}\u00A0m² gör vi ingen prisbedömning – lägg in din offert högst upp eller jämför flera offerter på samma ritning.<small>Källa: ${d.src}.</small></p>
        <div class="quick-bridge">
          ${d.mrUrl ? `<a href="${d.mrUrl}" target="_blank" rel="noopener">${d.mrTxt} →</a>` : '<span>Jämför hellre offerter på samma omfattning.</span>'}
          <a href="/jamfor/">Jämför 2–4 offerter (49\u00A0kr)</a>
        </div>
      `;
      return;
    }
    if(totalRawStr.trim() !== '' && Number.isNaN(total)){
      out.innerHTML = '<p class="qverdict">Ange offertbeloppet som ett tal större än 0\u00A0kr (eller lämna fältet tomt för att bara se riktmärket).</p>';
      return;
    }

    const qty = isFixed ? 1 : rawQty;
    const loTot = d.fixedRange ? d.lo : Math.round(d.lo * qty);
    const hiTot = d.fixedRange ? d.hi : Math.round(d.hi * qty);
    const maxScale = Math.max(Math.round(hiTot * 1.45), total && !Number.isNaN(total) ? Math.round(total * 1.15) : hiTot * 1.45);
    const pct = v => clamp((v / maxScale) * 100, 0, 100);
    const sizeLabel = isFixed ? d.label : (d.unit==='st' ? `${qty}\u00A0fönster` : `${fmtNum(qty)}\u00A0m² ${d.label.toLowerCase()}`);

    let cls = 'info', statusTxt = 'Grovt riktmärke (underlag 2026)', pinCls = '', verdict = '';
    if(total === null){
      verdict = `För ${sizeLabel} hamnar öppna riktmärken ofta kring <strong>${kr(loTot)}–${kr(hiTot)}</strong> före ROT (${d.basis}). ${d.note}`;
    } else if(total < loTot){
      cls = 'warn'; statusTxt = 'Under grovt riktmärke'; pinCls = 'warn';
      const checkWhat = d.laborOnly
        ? 'Dubbelkolla att alla arbetsmoment (t.ex. underarbete och spackling) samt moms ingår – material räknas separat.'
        : 'Dubbelkolla att allt ingår – rivning, material, bortforsling och moms.';
      verdict = `${kr(total)} ligger under riktmärket för ${sizeLabel} (${kr(loTot)}–${kr(hiTot)} före ROT, ${d.basis}). ${checkWhat} ${d.note}`;
    } else if(total > hiTot){
      cls = 'warn'; statusTxt = 'Över grovt riktmärke'; pinCls = 'warn';
      verdict = `${kr(total)} ligger över riktmärket för ${sizeLabel} (${kr(loTot)}–${kr(hiTot)} före ROT, ${d.basis}). Be om uppdelning på arbete och material – speciallösningar, trångt montage eller materialval kan förklara skillnaden. ${d.note}`;
    } else {
      cls = 'ok'; statusTxt = 'Inom grovt riktmärke';
      verdict = `${kr(total)} ligger inom riktmärket för ${sizeLabel} (${kr(loTot)}–${kr(hiTot)} före ROT, ${d.basis}). ${d.note}`;
    }

    const midPct = pct((loTot + hiTot) / 2);
    const showMidTick = midPct >= 26 && midPct <= 74;

    out.innerHTML = `
      <div class="qmeter-top">
        <span class="qstatus ${cls}">${statusTxt}</span>
        <span class="qrange-txt">Spann: <strong>${kr(loTot)}–${kr(hiTot)}</strong> (${d.basis})</span>
      </div>
      <div class="qbar" aria-hidden="true">
        <div class="qbar-band" style="left:${pct(loTot)}%;width:${Math.max(4, pct(hiTot) - pct(loTot))}%"></div>
        ${total !== null ? `<div class="qbar-pin ${pinCls}" style="left:${pct(total)}%"></div>` : ''}
        <span class="qbar-tick left">0\u00A0kr</span>
        ${showMidTick ? `<span class="qbar-tick" style="left:${midPct}%">${kr(loTot)}–${kr(hiTot)}</span>` : ''}
        <span class="qbar-tick right">${kr(maxScale)}</span>
      </div>
      <p class="qverdict">${verdict}<small>Källa: ${d.src}. Öppna riktmärken, inget facit.</small></p>
      <div class="quick-bridge">
        ${d.mrUrl ? `<a href="${d.mrUrl}" target="_blank" rel="noopener">${d.mrTxt} →</a>` : '<span>Har du fått en offert på projektet?</span>'}
        <a href="${onRoot ? '#drop' : '/'}">${onRoot ? 'Lägg in offerten högst upp' : 'Granska din offert gratis'}</a>
      </div>
    `;
  }

  function syncProjectFields(){
    const d = PROJECTS[proj];
    const isFixed = d.unit === 'fast';
    $('qk-qty-wrap').classList.toggle('hidden', isFixed);
    if(!isFixed){
      $('qk-qty-lbl').textContent = d.unit === 'st' ? 'Antal fönster (st)' : 'Yta (m²)';
      $('qk-qty').inputMode = d.intOnly ? 'numeric' : 'decimal';
      $('qk-qty').value = d.defQty;
      $('qk-qty-hint').textContent = d.scopeArea ? `Referensunderlaget gäller ${d.scopeArea[0]}–${d.scopeArea[1]} m²` : 'Anpassar riktmärket till din storlek';
    }
    $('qk-total-lbl').textContent = d.inputLbl;
    $('qk-pbasis').value = d.basis;
  }

  function render(){ if(mode === 'hourly') renderHourly(); else renderProject(); }

  if(showTabs){
    $('qm-hourly').addEventListener('click', () => {
      mode = 'hourly';
      $('qm-hourly').setAttribute('aria-pressed','true');
      $('qm-project').setAttribute('aria-pressed','false');
      $('qk-hourly-pane').classList.remove('hidden');
      $('qk-project-pane').classList.add('hidden');
      render();
    });
    $('qm-project').addEventListener('click', () => {
      mode = 'project';
      $('qm-hourly').setAttribute('aria-pressed','false');
      $('qm-project').setAttribute('aria-pressed','true');
      $('qk-hourly-pane').classList.add('hidden');
      $('qk-project-pane').classList.remove('hidden');
      render();
    });
  }

  $('qk-trades').addEventListener('click', e => {
    const b = e.target.closest('button[data-trade]');
    if(!b) return;
    trade = b.dataset.trade;
    $('qk-trades').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x===b?'true':'false'));
    if(!userEditedRate || !$('qk-rate').value.trim()){
      $('qk-rate').value = HOURLY[trade].defRate;
      userEditedRate = false;
    }
    if(!userEditedHours || !$('qk-hours').value.trim()){
      $('qk-hours').value = HOURLY[trade].defHours;
      userEditedHours = false;
    }
    render();
  });

  $('qk-projects').addEventListener('click', e => {
    const b = e.target.closest('button[data-proj]');
    if(!b || b.dataset.proj === proj) return;
    proj = b.dataset.proj;
    $('qk-projects').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x===b?'true':'false'));
    $('qk-total').value = '';
    syncProjectFields();
    render();
  });

  $('qk-rate').addEventListener('input', () => { userEditedRate = $('qk-rate').value.trim() !== ''; render(); });
  $('qk-hours').addEventListener('input', () => { userEditedHours = $('qk-hours').value.trim() !== ''; render(); });
  ['qk-owners','qk-qty','qk-total'].forEach(id => $(id).addEventListener('input', render));

  render();
}

if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();
