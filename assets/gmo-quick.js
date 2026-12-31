/* Snabbkoll: Timpris, projektpris och ROT 2027 (gmo-v35)
   - Badrum följer riktiga regelmotorn (4–6 m²: 185 000–225 000 kr; utanför: avstår).
   - Fasadmålning pausad tills källans momsbas rättas i delad referens.
   - Alla länkar till Materialräknaren verifierade HTTP 200 (/trall, /kakel-klinker, /takpannor, /farg).
   - Exakt kron-summering (toPay = labor - rot), heltal för fönster, bevarade timmar vid yrkesbyte.
   - Eget ROT-läge: arbetskostnad direkt eller värmepumpsschablon (35 % / 30 %), utan blandat ROT/RUT-justeringsfält.
   - Belopp nollställs vid byte av projekt så fel prisgrund aldrig hänger kvar. */
(function(){
'use strict';

const HOURLY = {
  snickare:     { label:'Snickare',     floor:380, lo:550, hi:800,  mid:'snitt ca 707\u00A0kr/h',  defRate:690, defHours:24, src:'Byggahus.se mars 2026 och SCB lönestatistik 2025' },
  elektriker:   { label:'Elektriker',   floor:310, lo:650, hi:950,  mid:'snitt ca 835\u00A0kr/h',  defRate:820, defHours:12, src:'Byggahus.se maj 2026 och SCB lönestatistik 2025' },
  vvs:          { label:'VVS-montör',   floor:380, lo:700, hi:1050, mid:'snitt ca 851\u00A0kr/h',  defRate:850, defHours:14, src:'Byggahus.se jun–aug 2026 och SCB lönestatistik 2025' },
  malare:       { label:'Målare',       floor:360, lo:480, hi:750,  mid:'median ca 600\u00A0kr/h', defRate:600, defHours:20, src:'Hantverkskollen 2026 (147 firmor), Byggahus.se 2024 och SCB' },
  plattsattare: { label:'Plattsättare', floor:450, lo:580, hi:900,  mid:'median ca 690\u00A0kr/h', defRate:690, defHours:20, src:'Hantverkskollen 2026 (48 firmor), Byggahus.se 2024 och SCB' }
};

const PROJECTS = {
  altan:     { label:'Altan / trall',     unit:'m²',  defQty:30,  lo:2500,   hi:6000,   basis:'total inkl. material (plintgrund)', inputLbl:'Offertens totalpris (kr inkl. moms)', note:'Tryckimpregnerat på plint ca 2 200–3 800, komposit ca 3 800–6 200 kr/m².', src:'BraByggare maj 2026', mrUrl:'https://materialraknaren.se/trall', mrTxt:'Räkna trall, reglar och skruv i Materialräknaren' },
  badrum:    { label:'Badrumsrenovering', unit:'m²',  defQty:5,   lo:185000, hi:225000, fixedRange:true, scopeArea:[4,6], basis:'totalrenovering 4–6 m² inkl. material', inputLbl:'Offertens totalpris (kr inkl. moms)', note:'Referensunderlaget gäller endast totalrenovering på 4–6 m². För andra ytor görs ingen bedömning.', src:'HelpHero, Byggstart, BraByggare, Badrumsexperter 2026', mrUrl:'https://materialraknaren.se/kakel-klinker', mrTxt:'Räkna kakel, klinker och fix i Materialräknaren' },
  tak:       { label:'Takomläggning',     unit:'m²',  defQty:120, lo:1200,   hi:3000,   basis:'total inkl. material (takyta, inte boyta)', inputLbl:'Offertens totalpris (kr inkl. moms)', note:'Typiskt kring 1 500 kr/m² beroende på taktyp och underlag.', src:'Byggstart 2026', mrUrl:'https://materialraknaren.se/takpannor', mrTxt:'Räkna takpannor, läkt och papp i Materialräknaren' },
  malning:   { label:'Invändig målning',  unit:'m²',  defQty:60,  lo:390,    hi:780,    basis:'arbetskostnad på behandlad yta', inputLbl:'Arbetskostnad i offerten (kr inkl. moms)', note:'Väggar 390–520, med spackling 520–720, tak 450–780 kr/m² (endast arbete).', src:'Hantverkskollen 2026 (147 firmor)', mrUrl:'https://materialraknaren.se/farg', mrTxt:'Räkna färgåtgång i Materialräknaren' },
  kakel:     { label:'Kakel och klinker', unit:'m²',  defQty:20,  lo:400,    hi:1200,   basis:'arbetskostnad på plattsatt yta', inputLbl:'Arbetskostnad i offerten (kr inkl. moms)', note:'Gäller endast arbetskostnaden – be om uppdelning om offerten bara visar totalpris.', src:'Hantverkskollen 2026 (48 firmor)', mrUrl:'https://materialraknaren.se/kakel-klinker', mrTxt:'Räkna plattor, fix och fog i Materialräknaren' },
  fonster:   { label:'Fönsterbyte',       unit:'st',  defQty:8,   lo:5000,   hi:18000,  intOnly:true, basis:'per fönster inkl. montering', inputLbl:'Offertens totalpris (kr inkl. moms)', note:'Priset beror starkt på fönstertyp och karm; enbart montering ofta 2 000–7 000 kr/st.', src:'Hantverkskollen 2026 (75 firmor)', mrUrl:null, mrTxt:null },
  bergvarme: { label:'Bergvärme',         unit:'fast',defQty:1,   lo:100000, hi:250000, basis:'totalpris (pump, borrning och installation)', inputLbl:'Offertens totalpris (kr inkl. moms)', note:'Avser komplett installation (inte enbart pumpbyte). ROT-schablon i småhus: 35 % arbete.', src:'Offerta aug 2026 och Skatteverket', mrUrl:null, mrTxt:null },
  elcentral: { label:'Byte av elcentral', unit:'fast',defQty:1,   lo:6000,   hi:15000,  basis:'grovt totalpris för standardbyte', inputLbl:'Offertens totalpris (kr inkl. moms)', note:'Grov referens från publika prisguider utan redovisad metod – se den som utgångspunkt.', src:'Elektriker.se och Dorunner 2026', mrUrl:null, mrTxt:null }
};

const kr = n => Math.round(n).toLocaleString('sv-SE').replace(/ /g, '\u00A0') + '\u00A0kr';
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const parsePos = raw => {
  const s = String(raw == null ? '' : raw).trim().replace(',', '.');
  if(!s) return null;
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? n : NaN;
};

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
          <h2>${host.dataset.title || 'Kolla om fakturan bryter mot 15\u00A0%-regeln'}</h2>
          <p>${host.dataset.sub || 'Fyll i beloppen inkl. moms. Räknas lokalt i din webbläsare utan att något skickas vidare.'}</p>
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
          <input type="number" id="iv-off" min="1" max="10000000" step="500" value="80000" inputmode="numeric">
          <span class="qhint">Ursprungligt pris i offerten</span>
        </div>
        <div class="qfield">
          <label for="iv-inv">Fakturabelopp (kr inkl. moms)</label>
          <input type="number" id="iv-inv" min="1" max="10000000" step="500" value="102000" inputmode="numeric">
          <span class="qhint">Summan på fakturan före ROT</span>
        </div>
        <div class="qfield" id="iv-ata-wrap">
          <label for="iv-ata">Godkända tillägg / ÄTA (valfritt)</label>
          <input type="number" id="iv-ata" min="0" max="5000000" step="500" value="0" inputmode="numeric">
          <span class="qhint">Extrajobb ni avtalat om i efterhand</span>
        </div>
      </div>
      <div class="quick-out" id="qk-out" aria-live="polite"></div>
    `;

    const $ = id => document.getElementById(id);
    function renderInv(){
      const offer = parsePos($('iv-off').value);
      const inv = parsePos($('iv-inv').value);
      const ataRaw = Number($('iv-ata').value);
      const ata = Number.isFinite(ataRaw) && ataRaw > 0 ? Math.round(ataRaw) : 0;

      if(pType === 'lopande'){
        if(inv === null || Number.isNaN(inv)){
          $('qk-out').innerHTML = '<p class="qverdict">Fyll i fakturabeloppet för att få en färdig mejlmall för specificerad räkning.</p>';
          return;
        }
        const invR = Math.round(inv);
        const mailTxt = `Hej!\n\nJag har fått fakturan på ${kr(invR)}. Eftersom vi avtalat om löpande räkning vill jag enligt 40 § konsumenttjänstlagen be om en specificerad räkning där arbetade timmar, timpris, material och eventuella tillägg framgår tydligt, så att jag kan stämma av beloppet.\n\nVänliga hälsningar`;
        $('qk-out').innerHTML = `
          <div class="qmeter-top"><span class="qstatus info">Ingen 15\u00A0%-gräns vid löpande räkning</span></div>
          <p class="qverdict">Vid ren löpande räkning utan takpris finns ingen fast 15\u00A0%-gräns. Enligt 36\u00A0§ konsumenttjänstlagen ska priset ändå vara <strong>skäligt</strong>, och enligt 40\u00A0§ har du alltid rätt till en <strong>specificerad räkning</strong> där timmar, timpris och material framgår.</p>
          <div class="trap-ask"><b>Färdigt mejl – begär specificerad faktura</b><pre style="white-space:pre-wrap;font:14.5px/1.5 'Source Sans 3',sans-serif;margin:6px 0 8px;color:var(--ink)">${mailTxt}</pre><button type="button" class="btn sec" id="iv-copy">Kopiera mejlmall</button></div>
        `;
        const b = $('iv-copy');
        if(b) b.addEventListener('click', () => { navigator.clipboard?.writeText(mailTxt).then(() => { b.textContent = 'Kopierat!'; setTimeout(() => b.textContent = 'Kopiera mejlmall', 1800); }).catch(() => {}); });
        return;
      }

      if(offer === null || Number.isNaN(offer) || inv === null || Number.isNaN(inv)){
        $('qk-out').innerHTML = '<p class="qverdict">Fyll i både offertbelopp och fakturabelopp (större än 0\u00A0kr) för att räkna ut skillnaden.</p>';
        return;
      }

      const offR = Math.round(offer);
      const invR = Math.round(inv);
      const basePlusAta = offR + ata;
      const cap15 = Math.round(offR * 1.15);
      const maxAllowed = pType === 'ungefarligt' ? cap15 + ata : basePlusAta;
      const diff = invR - basePlusAta;
      const pctOnOffer = (diff / offR) * 100;
      const pctStr = pctOnOffer.toFixed(1).replace('.', ',');
      const excess = Math.max(0, invR - maxAllowed);

      let cls = 'ok', statusTxt = '', verdict = '', mailTxt = '';
      if(excess > 0){
        cls = 'bad';
        statusTxt = pType === 'ungefarligt'
          ? `Över 15\u00A0%-gränsen (+${pctStr}\u00A0%${ata ? ' utöver offert och ÄTA' : ' mot offert'})`
          : `Över avtalat fast pris (+${kr(excess)})`;
        verdict = pType === 'ungefarligt'
          ? `Fakturan (${kr(invR)}) ligger <strong>${kr(excess)} över högsta tillåtna belopp (${kr(maxAllowed)})</strong> vid ungefärligt pris (${kr(offR)} + 15\u00A0%${ata ? ' + ' + kr(ata) + ' i godkända tillägg' : ''}). Enligt 36\u00A0§ konsumenttjänstlagen får ett ungefärligt pris överskridas med högst 15\u00A0% om inget annat avtalats (utöver rätt till pristillägg enligt 38\u00A0§).`
          : `Fakturan (${kr(invR)}) är <strong>${kr(excess)} högre än det fasta priset</strong>${ata ? ' inklusive godkända tillägg' : ''} (${kr(maxAllowed)}). Ett fast pris får inte överskridas utan avtalade tilläggsarbeten eller rätt till pristillägg enligt 38\u00A0§ konsumenttjänstlagen.`;
        const lawLine = pType === 'ungefarligt'
          ? `Vår offert gällde ett ungefärligt pris på ${kr(offR)}${ata ? ` (plus godkända tillägg på ${kr(ata)})` : ''}. Enligt 36 § konsumenttjänstlagen får ett ungefärligt pris överskridas med högst 15 % (${kr(maxAllowed)}).`
          : `Vår offert gällde ett fast pris på ${kr(offR)}${ata ? ` (plus godkända tillägg på ${kr(ata)})` : ''}, totalt ${kr(maxAllowed)}.`;
        mailTxt = `Hej!\n\nJag har fått fakturan på ${kr(invR)}. ${lawLine}\n\nJag vill be om en specificerad räkning enligt 40 § konsumenttjänstlagen som visar vad skillnaden på ${kr(excess)} avser. Tills vi rett ut det betalar jag det ostridiga beloppet (${kr(maxAllowed)}) och bestrider överskjutande ${kr(excess)}.\n\nVänliga hälsningar`;
      } else if(diff > 0 && pType === 'ungefarligt'){
        cls = 'warn';
        statusTxt = `Inom 15\u00A0%-gränsen (+${pctStr}\u00A0%${ata ? ' exkl. ÄTA' : ''})`;
        verdict = `Fakturan (${kr(invR)}) ligger inom 15\u00A0%-taket (${kr(maxAllowed)}), men är <strong>${kr(diff)} högre än offerten${ata ? ' inklusive godkända tillägg' : ''}</strong>. Kom ihåg att 15\u00A0% är ett maxtak – inte ett fritt påslag. Du har ändå rätt att be om en specificerad räkning (40\u00A0§) som förklarar varför jobbet blev dyrare.`;
        mailTxt = `Hej!\n\nJag har fått fakturan på ${kr(invR)}, vilket är ${kr(diff)} högre än det ungefärliga priset i offerten (${kr(offR)}${ata ? ` plus godkända tillägg på ${kr(ata)}` : ''}). Kan ni skicka en specificerad räkning enligt 40 § konsumenttjänstlagen som visar vilka extratimmar eller material som ligger bakom ökningen?\n\nVänliga hälsningar`;
      } else {
        cls = 'ok';
        statusTxt = 'Stämmer med eller under offerten';
        verdict = `Fakturabeloppet (${kr(invR)}) överstiger inte ${pType === 'fast' ? 'det fasta priset' : 'det ungefärliga priset'}${ata ? ' inklusive godkända tillägg' : ''} (${kr(basePlusAta)}).`;
      }

      $('qk-out').innerHTML = `
        <div class="qmeter-top"><span class="qstatus ${cls}">${statusTxt}</span></div>
        <table class="qrot-ledger" aria-label="Jämförelse mellan offert och faktura">
          <tr><td>Offertbelopp inkl. moms</td><td>${kr(offR)}</td></tr>
          ${ata ? `<tr><td>Godkända tillägg / ÄTA</td><td>+${kr(ata)}</td></tr>` : ''}
          <tr><td>${pType === 'ungefarligt' ? 'Högsta belopp vid +15\u00A0% (36\u00A0§)' : 'Avtalat fast pris inkl. tillägg'}</td><td>${kr(maxAllowed)}</td></tr>
          <tr><td>Fakturabelopp inkl. moms</td><td>${kr(invR)}</td></tr>
          <tr class="qrot-total"><td>${excess > 0 ? 'Över gränsen (att reda ut / bestrida)' : 'Skillnad mot gränsen'}</td><td>${excess > 0 ? '+' + kr(excess) : '0\u00A0kr'}</td></tr>
        </table>
        <p class="qverdict" style="margin-top:12px">${verdict}<small>Vägledning utifrån konsumenttjänstlagen (1985:716), inte juridisk rådgivning i ett enskilt fall.</small></p>
        ${mailTxt ? `<div class="trap-ask"><b>Färdigt mejl att kopiera och anpassa</b><pre style="white-space:pre-wrap;font:14.5px/1.5 'Source Sans 3',sans-serif;margin:6px 0 8px;color:var(--ink)">${mailTxt}</pre><button type="button" class="btn sec" id="iv-copy">Kopiera mejlmall</button></div>` : ''}
        <div class="quick-bridge">
          <span>Ska du beställa ett nytt jobb snart?</span>
          <a href="/">Granska nästa hantverkaroffert gratis innan du skriver på</a>
        </div>
      `;
      const b = $('iv-copy');
      if(b) b.addEventListener('click', () => { navigator.clipboard?.writeText(mailTxt).then(() => { b.textContent = 'Kopierat!'; setTimeout(() => b.textContent = 'Kopiera mejlmall', 1800); }).catch(() => {}); });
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
          <h2>${host.dataset.title || 'Räkna ut preliminärt ROT-avdrag'}</h2>
          <p>${host.dataset.sub || 'Skriv in arbetskostnaden från offerten (eller totalpriset vid värmepump på fast totalentreprenad).'}</p>
        </div>
        <div class="quick-mode" role="group" aria-label="Typ av ROT-uträkning">
          <button type="button" id="rt-arb" aria-pressed="true">Arbetskostnad</button>
          <button type="button" id="rt-vp35" aria-pressed="false">Bergvärme (35&nbsp;%)</button>
          <button type="button" id="rt-vp30" aria-pressed="false">Luftvärmepump (30&nbsp;%)</button>
        </div>
      </div>
      <div class="quick-inputs">
        <div class="qfield">
          <label for="rt-amt" id="rt-amt-lbl">Arbetskostnad (kr inkl. moms)</label>
          <input type="number" id="rt-amt" min="1" max="5000000" step="100" value="50000" inputmode="numeric">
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
        $('qk-out').innerHTML = '<p class="qverdict">Fyll i ett belopp större än 0 kr för att räkna ut preliminärt ROT-avdrag.</p>';
        return;
      }
      const total = Math.round(amt);
      const share = rotType === 'vp35' ? 0.35 : rotType === 'vp30' ? 0.30 : 1;
      const laborBase = Math.round(total * share);
      const rawRot = Math.round(laborBase * 0.30);
      const maxRotCap = owners * 50000;
      const rot = Math.min(rawRot, maxRotCap);
      const toPay = total - rot;
      const hitCap = rawRot > maxRotCap;

      $('qk-out').innerHTML = `
        <table class="qrot-ledger" aria-label="Preliminär ROT-uträkning">
          ${rotType !== 'arbete' ? `<tr><td>Totalpris (fast totalentreprenad i småhus)</td><td>${kr(total)}</td></tr>
          <tr><td>Schabloniserad arbetsdel (${Math.round(share*100)}&nbsp;%)</td><td>${kr(laborBase)}</td></tr>` :
          `<tr><td>Arbetskostnad inkl. moms</td><td>${kr(total)}</td></tr>`}
          <tr><td>Högsta möjliga ROT-avdrag (30&nbsp;% på arbete)</td><td>−${kr(rot)}</td></tr>
          <tr class="qrot-total"><td>Att betala efter ROT</td><td>${kr(toPay)}</td></tr>
        </table>
        ${hitCap ? `<p class="qrot-cap">Avdraget når ROT-taket på ${kr(maxRotCap)} för ${owners===2?'2 delägare':'1 person'} (30&nbsp;% hade annars varit ${kr(rawRot)}).</p>` : ''}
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
        <h2>${heading}</h2>
        <p>${sub}</p>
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
          <input type="number" id="qk-rate" min="100" max="5000" step="10" value="${HOURLY[trade].defRate}" inputmode="numeric">
          <span class="qhint">Inklusive moms, före ROT</span>
        </div>
        <div class="qfield">
          <label for="qk-hours">Antal arbetstimmar</label>
          <input type="number" id="qk-hours" min="0.5" max="2000" step="0.5" value="${HOURLY[trade].defHours}" inputmode="decimal">
          <span class="qhint">Underlag för ROT-raden</span>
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
          <input type="number" id="qk-qty" min="1" max="2000" step="1" value="${PROJECTS[proj].defQty}" inputmode="decimal">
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
    const rate = parsePos($('qk-rate').value);
    const hours = parsePos($('qk-hours').value);
    const owners = $('qk-owners').value === '2' ? 2 : 1;

    if(rate === null || Number.isNaN(rate)){
      out.innerHTML = `<p class="qverdict">Fyll i ett timpris inklusive moms för att jämföra mot intervallet för ${d.label.toLowerCase()} (${kr(d.lo)}–${kr(d.hi)}/h, ${d.mid}).<small>Källa: ${d.src}.</small></p>`;
      return;
    }

    const minScale = 200;
    const maxScale = Math.max(Math.round(d.hi * 1.45), Math.round(rate * 1.15));
    const span = maxScale - minScale;
    const pct = v => clamp(((v - minScale) / span) * 100, 0, 100);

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
    const labor = hasH ? Math.round(rate * hours) : 0;
    const rawRot = Math.round(labor * 0.30);
    const cap = owners * 50000;
    const rot = Math.min(rawRot, cap);
    const toPay = labor - rot;
    const hitCap = rawRot > cap;
    const onRoot = location.pathname === '/';

    out.innerHTML = `
      <div class="qmeter-top">
        <span class="qstatus ${cls}">${statusTxt}</span>
        <span class="qrange-txt">Spann: <strong>${kr(d.lo)}–${kr(d.hi)}/h</strong> · Referensgolv ca ${kr(d.floor)}/h</span>
      </div>
      <div class="qbar" aria-hidden="true">
        <div class="qbar-band" style="left:${pct(d.lo)}%;width:${Math.max(4, pct(d.hi) - pct(d.lo))}%"></div>
        <div class="qbar-floor" style="left:${pct(d.floor)}%"></div>
        <div class="qbar-pin ${pinCls}" style="left:${pct(rate)}%"></div>
        <span class="qbar-tick left">${kr(minScale)}</span>
        <span class="qbar-tick" style="left:${pct(d.floor)}%">Golv ${kr(d.floor)}</span>
        <span class="qbar-tick right">${kr(maxScale)}</span>
      </div>
      <p class="qverdict">${verdict}<small>Källa: ${d.src}. Öppna riktmärken, inget facit.</small></p>
      ${hasH ? `<table class="qrot-ledger" aria-label="Preliminär ROT-uträkning">
        <tr><td>Arbetskostnad (${hours}&nbsp;timmar à ${kr(rate)})</td><td>${kr(labor)}</td></tr>
        <tr><td>Högsta möjliga ROT-avdrag (30&nbsp;%)</td><td>−${kr(rot)}</td></tr>
        <tr class="qrot-total"><td>Att betala för arbetet efter ROT</td><td>${kr(toPay)}</td></tr>
      </table>
      ${hitCap ? `<p class="qrot-cap">Avdraget når taket på ${kr(cap)} för ${owners===2?'2 delägare':'1 person'} (30&nbsp;% hade annars varit ${kr(rawRot)}). Material och resor ger inte ROT.</p>` : ''}
      <p class="qrot-note">Högsta teoretiska avdrag under förutsättning att villkoren är uppfyllda och hela ROT/RUT-utrymmet finns kvar.</p>` : '<p class="qrot-note">Fyll i antal arbetstimmar för att räkna ut preliminärt ROT-avdrag.</p>'}
      <div class="quick-bridge">
        <span>Vill du kontrollera hela offerten – moms, summering och villkor?</span>
        <a href="${onRoot ? '#app' : '/'}">${onRoot ? 'Lägg in offerten högst upp' : 'Granska din offert gratis'}</a>
      </div>
    `;
  }

  function renderProject(){
    const d = PROJECTS[proj];
    const isFixed = d.unit === 'fast';
    const rawQty = parsePos($('qk-qty').value);
    const total = parsePos($('qk-total').value);
    const onRoot = location.pathname === '/';

    if(!isFixed && (rawQty === null || Number.isNaN(rawQty))){
      out.innerHTML = `<p class="qverdict">Fyll i ${d.unit==='st'?'antal fönster (heltal)':'yta i m²'} för att se riktmärket för ${d.label.toLowerCase()}.</p>`;
      return;
    }
    if(d.intOnly && !Number.isInteger(rawQty)){
      out.innerHTML = '<p class="qverdict">Ange ett helt antal fönster (till exempel 6 eller 8).</p>';
      return;
    }
    const qty = isFixed ? 1 : rawQty;

    if(Array.isArray(d.scopeArea) && (qty < d.scopeArea[0] || qty > d.scopeArea[1])){
      out.innerHTML = `
        <div class="qmeter-top"><span class="qstatus info">Kan inte bedömas för ${qty}&nbsp;m²</span></div>
        <p class="qverdict">Referensspannet för ${d.label.toLowerCase()} gäller enbart totalrenovering på ${d.scopeArea[0]}–${d.scopeArea[1]}&nbsp;m² (${kr(d.lo)}–${kr(d.hi)}). Eftersom din yta ligger utanför det omfånget gör vi ingen prisbedömning här.<small>Källa: ${d.src}.</small></p>
        ${d.mrUrl ? `<div class="quick-bridge"><span>Vill du räkna kakel och fix för din exakta yta? (Måtten fylls i där.)</span><a href="${d.mrUrl}" rel="noopener">${d.mrTxt}</a></div>` : ''}
      `;
      return;
    }

    const loTot = d.fixedRange ? d.lo : d.lo * qty;
    const hiTot = d.fixedRange ? d.hi : d.hi * qty;
    const maxScale = Math.max(Math.round(hiTot * 1.45), (total && !Number.isNaN(total)) ? Math.round(total * 1.15) : Math.round(hiTot * 1.45));
    const pct = v => clamp((v / Math.max(1, maxScale)) * 100, 0, 100);

    let cls = 'info', statusTxt = 'Grovt riktmärke (underlag 2026)', pinCls = '', verdict = '';
    const sizeLabel = isFixed ? d.label.toLowerCase() : `${qty}\u00A0${d.unit} ${d.label.toLowerCase()}`;
    if(total === null || Number.isNaN(total)){
      verdict = `För ${sizeLabel} anger publika prisguider normalt ${kr(loTot)}–${kr(hiTot)} inkl. moms före ROT (${d.basis}). ${d.note}`;
    } else if(total < loTot){
      cls = 'warn'; statusTxt = 'Under grovt riktmärke'; pinCls = 'warn';
      verdict = `${kr(total)} ligger under riktmärket (${kr(loTot)}–${kr(hiTot)}) för ${sizeLabel}. Dubbelkolla att allt ingår – rivning, material, bortforsling och moms.`;
    } else if(total > hiTot){
      cls = 'warn'; statusTxt = 'Över grovt riktmärke'; pinCls = 'warn';
      verdict = `${kr(total)} ligger över riktmärket (${kr(loTot)}–${kr(hiTot)}) för ${sizeLabel}. Materialval, underlag eller extra arbeten kan förklara det – be om tydlig uppdelning.`;
    } else {
      cls = 'ok'; statusTxt = 'Inom grovt riktmärke';
      verdict = `${kr(total)} ligger inom riktmärket (${kr(loTot)}–${kr(hiTot)}) för ${sizeLabel}. ${d.note}`;
    }

    const mrBridge = d.mrUrl
      ? `<div class="quick-bridge"><span>Vill du se normal materialåtgång? (Du fyller i dina mått på nytt i räknaren.)</span><a href="${d.mrUrl}" rel="noopener">${d.mrTxt}</a></div>`
      : '';

    out.innerHTML = `
      <div class="qmeter-top">
        <span class="qstatus ${cls}">${statusTxt}</span>
        <span class="qrange-txt">Riktmärke: <strong>${kr(loTot)}–${kr(hiTot)}</strong></span>
      </div>
      <div class="qbar" aria-hidden="true">
        <div class="qbar-band" style="left:${pct(loTot)}%;width:${Math.max(5, pct(hiTot) - pct(loTot))}%"></div>
        ${(total && !Number.isNaN(total)) ? `<div class="qbar-pin ${pinCls}" style="left:${pct(total)}%"></div>` : ''}
        <span class="qbar-tick left">0&nbsp;kr</span>
        <span class="qbar-tick" style="left:${pct((loTot+hiTot)/2)}%">${kr(loTot)}–${kr(hiTot)}</span>
        <span class="qbar-tick right">${kr(maxScale)}</span>
      </div>
      <p class="qverdict">${verdict}<small>Källa: ${d.src}. Publika prisguider redovisar sällan metod – se spannet som grov referens.</small></p>
      ${mrBridge}
      <div class="quick-bridge">
        <span>Vill du kontrollera hela offerten – moms, summering och villkor?</span>
        <a href="${onRoot ? '#app' : '/'}">${onRoot ? 'Lägg in offerten högst upp' : 'Granska din offert gratis'}</a>
      </div>
    `;
  }

  function syncProjectFields(resetTotal){
    const d = PROJECTS[proj];
    const fixed = d.unit === 'fast';
    $('qk-qty-wrap').classList.toggle('hidden', fixed);
    $('qk-qty-lbl').textContent = d.unit === 'st' ? 'Antal (heltal)' : 'Yta (m²)';
    $('qk-qty').step = d.intOnly ? '1' : '0.5';
    $('qk-qty').value = d.defQty;
    $('qk-total-lbl').textContent = d.inputLbl;
    $('qk-pbasis').value = d.basis;
    if(resetTotal) $('qk-total').value = '';
  }

  function setMode(m){
    mode = m;
    if($('qm-hourly')) $('qm-hourly').setAttribute('aria-pressed', m === 'hourly' ? 'true' : 'false');
    if($('qm-project')) $('qm-project').setAttribute('aria-pressed', m === 'project' ? 'true' : 'false');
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
    if(!userEditedRate) $('qk-rate').value = HOURLY[trade].defRate;
    if(!userEditedHours) $('qk-hours').value = HOURLY[trade].defHours;
    renderHourly();
  });

  $('qk-projects').addEventListener('click', ev => {
    const b = ev.target.closest('[data-proj]');
    if(!b || b.dataset.proj === proj) return;
    proj = b.dataset.proj;
    $('qk-projects').querySelectorAll('[data-proj]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    syncProjectFields(true);
    renderProject();
  });

  $('qk-rate').addEventListener('input', () => { userEditedRate = true; renderHourly(); });
  $('qk-hours').addEventListener('input', () => { userEditedHours = true; renderHourly(); });
  $('qk-owners').addEventListener('input', renderHourly);
  ['qk-qty','qk-total'].forEach(id => $(id).addEventListener('input', renderProject));

  if(mode === 'hourly') renderHourly(); else { syncProjectFields(false); renderProject(); }
}

if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();
