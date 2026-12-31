/* GMO gratisuppgiften (D19/v34): "Granska en offert gratis". Monteras av GMO.go('free') i #task-root; gör inget på egen hand vid laddning. */
(function(){
'use strict';
var G=window.GMO;
var TEMPLATE=`<section class="gmo-workcard" aria-label="Granska en offert gratis">
  <p class="gate-note" id="free-gate-banner" hidden role="status"></p>

  <div class="work-grid">
    <div class="work-main">
      <div class="drop" id="drop">
        <b>Lägg in din offert här</b>
        <span class="drop-sub">PDF, foto på pappersoffert eller inklistrad text från mejl</span>
        <div class="drop-actions">
          <button type="button" class="btn acc btn-lg" id="pickfile">Välj fil (PDF / bild)</button>
          <button type="button" class="btn quiet" id="pickcam">Ta foto</button>
          <button type="button" class="btn quiet" id="paste">Klistra in text</button>
        </div>
        <span class="dragtip">Du kan också dra och släppa filen direkt i rutan.</span>
        <input type="file" id="file" accept=".pdf,image/*,.txt" tabindex="-1" aria-label="Offertfil">
        <input type="file" id="cam" accept="image/*" capture="environment" tabindex="-1" aria-label="Foto av offert">
      </div>

      <div class="filepreview" id="filepreview" role="status"></div>
      <textarea id="txt" placeholder="Klistra in hela eller delar av offerttexten här (belopp, arbete, material, villkor)…"></textarea>

      <div id="runwrap" style="display:none">
        <label class="optin"><input type="checkbox" id="statsopt"> <span>Bidra anonymt till prisstatistik (bara jobbtyp, län, prisband och utfall – aldrig text, namn eller belopp). <a href="/sa-granskar-vi-priser/">Läs mer</a>.</span></label>
        <div class="alt"><button class="btn acc btn-lg" id="run">Granska offerten nu</button></div>
      </div>

      <div class="demo-bar">
        <button type="button" class="btn-link" id="demo">Prova med en exempeloffert</button>
        <a class="btn-link" href="#snabbkoll">Ingen fil än? Snabbkolla timpris och ROT</a>
      </div>
    </div>

    <aside class="hero-sheet" id="hero-sheet" aria-label="Exempel på räknefel i en påhittad offert">
      <div class="sheet-head"><strong>Offertutklipp · Målning av hall</strong><span>Påhittat exempel</span></div>
      <table class="sheet-table" aria-label="Exempelrader i en påhittad offert">
        <tr class="sheet-mark"><td>Arbete, 13&nbsp;h à 490&nbsp;kr</td><td><span class="pen-wrap">8&nbsp;370&nbsp;kr<svg class="pen-ring" viewBox="0 0 110 38" fill="none" aria-hidden="true"><path d="M12 19C10 7 42 3 78 5C101 6 108 16 101 26C93 36 46 37 18 32C4 29 5 16 19 11" stroke="#c43228" stroke-width="2.2" stroke-linecap="round"/></svg></span></td></tr>
        <tr><td>Material (färg, tejp, täckpapp)</td><td>1&nbsp;180&nbsp;kr</td></tr>
        <tr><td>Resa / servicebil</td><td>300&nbsp;kr</td></tr>
        <tr><td>Övrigt</td><td>0&nbsp;kr</td></tr>
        <tr class="sheet-sum"><td>Summa inkl. moms</td><td>9&nbsp;850&nbsp;kr</td></tr>
      </table>
      <div class="pen-note"><span>13 timmar à 490&nbsp;kr blir 6&nbsp;370&nbsp;kr – arbetsraden är 2&nbsp;000&nbsp;kr för hög.</span><span class="pen-ink">6&nbsp;370&nbsp;kr?</span></div>
      <div class="sheet-foot"><span>Fasta regler kollar timmar, moms och ROT.</span><button type="button" data-open-demo="1">Öppna exempelgranskning</button></div>
    </aside>
  </div>

  <p class="privinfo" id="privinfo"><strong>Trygg hantering:</strong> Vi sparar inte offerten. Svaret (som kan innehålla uppgifter ur offerten) och teknisk logg raderas inom 24 timmar. AI-läsning via Anthropic Claude (sparar normalt i upp till 30 dagar). <a href="#om" id="privlink">Läs mer om dina uppgifter</a>.</p>
</section>

<div class="loading" id="loading" role="status" aria-live="polite">Granskningen pågår – det tar normalt 10–25 sekunder.</div>
<div class="errbox" id="errbox" role="alert"></div>
<div class="sr" id="announce" role="status" aria-live="polite"></div>
<div class="res" id="res" data-nosnippet tabindex="-1" aria-label="Granskningsresultat"></div>

<aside class="cmpoffer cmpoffer-quiet" id="cmpoffer" hidden aria-labelledby="cmpo-h">
  <div class="cmpoffer-copy">
    <p class="cmph" id="cmpo-h" role="heading" aria-level="2">Har du fler offerter för samma jobb?</p>
    <p class="cmpmeta">Jämför 2–4 offerter sida vid sida – <strong><span data-cmp-price>49 kr</span> totalt inkl. moms</strong>. Engångsköp, ingen prenumeration.</p>
  </div>
  <a class="btn sec" id="cmpo-go" href="/jamfor/" data-cmp="start" data-gmo-task="compare">Jämför 2–4 offerter</a>
</aside>

<details id="om" class="gmo-details">
<summary>Om tjänsten och dina uppgifter</summary>
<div class="body">
<p>Tjänsten är avsedd för hantverksarbete (bygg, renovering, el, VVS, tak, måleri och mark). Material som ingår i hantverkarens offert omfattas.</p>
<p>Granska min offert läser offerten med hjälp av AI (Anthropic Claude) och kontrollerar timmar, summering, moms och ROT med fasta regler i vår egen kod. Resultatet är ett beslutsstöd, inte juridisk rådgivning och ingen registerkontroll mot t.ex. Skatteverket.</p>
<p>Offerten (foto, PDF eller text) skickas till Anthropic för analys. Anthropic behåller normalt in- och utdata i upp till 30 dagar enligt sin policy (eller längre om en förfrågan flaggas för säkerhetskontroll) – se <a href="https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data" target="_blank" rel="noopener">Anthropics policy för dataretention</a>.</p>
<p>Vi sparar inte själva offertfilen eller den inklistrade texten i vår egen infrastruktur. Svaret (som kan innehålla belopp, datum eller adress från offerten) och teknisk logg (inkl. IP-adress) sparas högst 24 timmar enbart för felsökning och raderas sedan automatiskt.</p>
<p>Prisbilden räknas mot offentliga källor (SCB, Skatteverket, Konsumentverket och öppna prisundersökningar) – se <a href="/sa-granskar-vi-priser/">Så granskar vi priser</a>. Rutan för anonym prisstatistik är avbockad som standard (sparas i upp till 730 dagar om du kryssar i den).</p>
<p>Vi använder kakfri besöksmätning (Cloudflare Web Analytics). Läs mer i <a href="https://stahledigital.se/integritet" target="_blank" rel="noopener">Ståhle Digitals integritetspolicy</a>.</p>
</div>
</details>
`;

G.registerTask('free',{
  template:TEMPLATE,
  mount:function(root,ctx){
    root.innerHTML=TEMPLATE;
    var dead=false;

const $=GMO.$;
const API_BASE="https://granskaminoffert-api.anders-316.workers.dev";
const SD_TEST=GMO.SD_TEST;

// Samma påhittade exempeloffert (GM002) som syns i exempelpappret högst upp på startsidan.
// Verifierad mot worker/src/rules.js (arbetssumma => fel, +2 000 kr avvikelse).
const demoText=`OFFERT nr 2026-042
Måleri Exempel AB, Org.nr 556XXX-XXXX, Innehar F-skatt
Kund: Exempelkund, Storgatan 12

Arbete: Målning av hall, väggar och tak (2 strykningar).
Arbete: 13 h à 490 kr = 8 370 kr
Material (färg, täckpapp, maskering): 1 180 kr
Resa / framkörning: 300 kr
Övrigt: 0 kr
Summa inkl. moms: 9 850 kr
Betalning 30 dagar efter slutfört arbete. Offerten gäller 30 dagar.`;

const demoResult={
  trade:"malare",
  contradictions:[],
  calcCoverage:"checked",
  calcNote:"Kontrollerade 13 h × 490 kr = 6 370 kr mot angiven arbetssumma 8 370 kr (avvikelse +2 000 kr). Delposterna 8 370 + 1 180 + 300 + 0 summerar till 9 850 kr.",
  clarify:[
    {key:"Pristyp",text:"Offerten anger inte om 9 850 kr är fast pris, ungefärligt pris (får överskridas med högst 15 % om inget annat avtalats, utöver rätt till pristillägg enligt 38 § konsumenttjänstlagen) eller löpande räkning."},
    {key:"Startdatum",text:"Inget startdatum eller beräknat färdigställande anges."},
    {key:"ÄTA",text:"Inget om hur tillkommande arbete prissätts eller godkänns."},
    {key:"Garanti",text:"Varken ansvarsförsäkring eller garanti på arbetet nämns."}
  ],
  stated:[
    {key:"F-skatt & org.nr",text:"Organisationsnummer och F-skatt anges i offerten."},
    {key:"Moms",text:"Totalsumman anges inklusive moms."},
    {key:"Arbete och material separerat",text:"Arbete, material och resa är specificerade på egna rader."},
    {key:"Betalningsvillkor & giltighetstid",text:"Betalning 30 dagar och 30 dagars giltighetstid anges."}
  ],
  price:{hourlyRateSek:490,totalSumSek:9850,rotDeducted:false,
    comment:"Timpris (490 kr/h) och totalsumma (9 850 kr inkl. moms) anges, men arbetsraden 8 370 kr stämmer inte med 13 h × 490 kr."},
  questions:[
    "Vilket startdatum gäller, och när beräknas målningen vara klar?",
    "Hur prissätts och godkänns eventuella ändringar och tillägg (ÄTA) om något oväntat dyker upp?",
    "Har ni ansvarsförsäkring, och vilken garanti lämnar ni på arbetet?",
    "Kan ni dra av 30 % ROT på arbetskostnaden direkt på fakturan?"
  ],
  priceReport:{
    checked:[
      {id:"arbetssumma",status:"fel",title:"Timmar × timpris",text:"13 timmar × 490 kr = 6 370 kr, men arbetsraden anger 8 370 kr (avvikelse +2 000 kr).",source:""},
      {id:"moms",status:"ok",title:"Moms",text:"Priserna anges inklusive moms, konsekvent.",source:""},
      {id:"summa",status:"ok",title:"Summering",text:"Raderna 8 370 + 1 180 + 300 + 0 kr summerar till 9 850 kr, men utgår från arbetsraden ovan som avviker med 2 000 kr.",source:""},
      {id:"pristyp",status:"flagga",title:"Pristyp",text:"Offerten anger inte om priset är fast, ungefärligt eller löpande. Ett ungefärligt pris får överskridas med högst 15 % om inte annat avtalats (utöver rätt till pristillägg enligt 38 § konsumenttjänstlagen); ett löpande pris har inget tak.",source:"Konsumentverket, Anlita hantverkare, 2026"}
    ],
    compared:[
      {id:"tim_malare",mode:"inom",title:"Marknad – timpris målare",text:"Timpriset 490 kr per timme inkl. moms ligger inom referensintervallet för målare (480–750 kr/h inkl. moms; Hantverkskollen 2026, Byggahus.se 2024 och SCB).",source:"Hantverkskollen 2026, Byggahus.se 2024 och SCB"}
    ],
    cannotAssess:[
      {title:"ROT-avdrag",text:"Offerten redovisar inget ROT-avdrag. Vill du använda ROT (30 % på arbetskostnaden inkl. moms) behöver det läggas in i offerten.",source:"Skatteverket, Rot och rut"}
    ],
    referenceVersion:"2026-10-09",
    disclaimer:"Referensintervallen bygger på offentliga källor och är en uppskattning, inte facit. Ett pris utanför intervallet är en fråga att ställa, inte ett fel."
  },
  meta:{demo:true}
};

const wsF=G.ws.free;
let pendingFile=null;
const chosenPath='mottagare';
let freeGateClosed=false;
let lastResult=null;
let lastIsDemo=false;
let ownResult=null;
let inputGen=0;
let skipSave=false,attemptGen=0,running=false,runCtl=null;
let methodNow='unknown',readyFired=false;

function showSkeleton(){
  const r=$('res');
  r.innerHTML='<section class="gmo-skel" aria-hidden="true"><p>Granskar offerten…</p><span></span><span></span><span></span><span></span></section>';
  r.setAttribute('aria-busy','true');r.classList.add('on');
  r.scrollIntoView({behavior:'auto',block:'start'});
}
function hideSkeleton(){const r=$('res');r.removeAttribute('aria-busy');if(r.querySelector('.gmo-skel')){r.classList.remove('on');r.innerHTML='';}}
function setLoading(on){$('loading').classList.toggle('on',on);$('run').disabled=on||freeGateClosed;}
function showError(msg){$('errbox').textContent=msg;$('errbox').classList.add('on');}
function clearError(){$('errbox').classList.remove('on');$('errbox').textContent='';}

function escapeHtml(s){
  return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function findingsList(items,statusClass,icon){
  if(!items||!items.length)return '';
  return `<ul class="chk">${items.map(i=>`<li class="${statusClass}"><i>${icon}</i><div><b>${escapeHtml(i.key)}</b><small>${escapeHtml(i.text)}</small></div></li>`).join('')}</ul>`;
}

function calcSummaryFragment(result){
  if(result.calcCoverage==='insufficient_data')return 'beräkningen gick inte att kontrollera';
  const n=(result.contradictions||[]).length;
  if(n===0)return 'inga räknefel upptäckta i AI-kontrollen';
  return n===1?'1 avvikelse hittad':`${n} avvikelser hittade`;
}

function renderCalcSection(result){
  const items=result.contradictions||[];
  const note=escapeHtml(result.calcNote||'');
  if(items.length){
    return `<h3>${AI_QUAL_HEAD}</h3><p class="calcnote aiqual">${AI_QUAL}</p>${note?`<p class="calcnote">${note}</p>`:''}${findingsList(items,'warn','!')}<p class="caveat">AI-utförd kontroll utifrån det som går att läsa i dokumentet – inte en garanterad matematisk verifiering.</p>`;
  }
  let head;
  if(result.calcCoverage==='insufficient_data')head=note||'Underlaget räcker inte för att kontrollera beräkningen.';
  else head='Inga räknefel upptäckta.'+(note?' '+note:'');
  return `<h3>Räknekontroll</h3><p class="calcnote">${head}</p><p class="caveat">AI-utförd kontroll utifrån det som går att läsa i dokumentet – inte en garanterad matematisk verifiering.</p>`;
}

function renderPrice(result){
  const p=result.price||{};
  const rows=[];
  if(p.hourlyRateSek)rows.push(`<div>Timpris i offerten</div><div class="v">${Number(p.hourlyRateSek).toLocaleString('sv-SE')} kr/h</div>`);
  if(p.totalSumSek)rows.push(`<div>Totalsumma i offerten</div><div class="v">${Number(p.totalSumSek).toLocaleString('sv-SE')} kr</div>`);
  if(rows.length){
    return `<div class="price">${rows.join('')}<div style="grid-column:1/-1;font-size:14px;color:var(--ink2)">${escapeHtml(p.comment||'')}</div>${p.rotDeducted?'<div style="grid-column:1/-1;font-size:13px;color:var(--ink2)">ROT-avdrag redovisat.</div>':''}</div>`;
  }
  return `<div class="price"><div style="font-size:14px;color:var(--ink2)">${escapeHtml(p.comment||'Inget pris hittades i offerten.')}</div></div>`;
}

const PB_ICON={ok:['ok','✓'],fel:['bad','✕'],fraga:['warn','?'],flagga:['warn','!']};
function pbList(items,iconFn){
  return `<ul class="chk">${items.map(i=>{const [cls,ic]=iconFn(i);return `<li class="${cls}"><i>${ic}</i><div><b>${escapeHtml(i.title)}</b><small>${escapeHtml(i.text)}${i.source?`<span class="src">Källa: ${escapeHtml(i.source)}</span>`:''}</small></div></li>`;}).join('')}</ul>`;
}
function renderPriceReport(result){
  const pr=result.priceReport;
  if(!pr)return renderPrice(result);
  const checked=pr.checked||[],cmp=pr.compared||[],cannot=pr.cannotAssess||[];
  let out='<div class="pb">';
  out+=renderPrice(result);
  out+=`<h4>Kontrollerat</h4>${checked.length?pbList(checked,i=>PB_ICON[i.status]||['warn','!']):'<p>Underlaget räcker inte för någon regelkontroll.</p>'}`;
  out+=`<h4>Jämfört</h4>${cmp.length?pbList(cmp,i=>i.mode==='inom'?['ok','✓']:['warn','?']):'<p>Inget timpris eller totalpris att jämföra mot referensintervallen.</p>'}`;
  if(cannot.length)out+=`<h4>Går inte att bedöma</h4>${pbList(cannot,()=>['warn','–'])}`;
  out+=`<p class="disc">${escapeHtml(pr.disclaimer||'')} <a href="/sa-granskar-vi-priser/">Så granskar vi priser</a> · referensdata version ${escapeHtml(pr.referenceVersion||'')}.</p></div>`;
  return out;
}
function priceCounts(result){
  const pr=result.priceReport;if(!pr)return null;
  const checked=pr.checked||[],cmp=pr.compared||[],cannot=pr.cannotAssess||[];
  const bad=checked.filter(c=>c.status==='fel').length;
  const FORMAL=['moms','pristyp','betaldatum'];
  const isOk=c=>c.status==='ok';
  const okN=checked.filter(c=>isOk(c)&&!FORMAL.includes(c.id)).length;
  const formalOk=checked.filter(c=>isOk(c)&&FORMAL.includes(c.id)).length;
  const cmpUnk=cmp.filter(c=>c.mode==='ej_bedombar').length;
  const ask=checked.filter(c=>c.status==='fraga'||c.status==='flagga').length+cmp.filter(c=>c.mode!=='inom'&&c.mode!=='ej_bedombar').length;
  const cannotN=cannot.length+cmpUnk;
  return {bad,okN,formalOk,ask,cannotN,partial:!!pr.partial};
}
function priceSummaryFragment(result){
  const pc=priceCounts(result);
  if(!pc)return '';
  const parts=[];
  if(pc.bad)parts.push(`${pc.bad} ${pc.bad===1?'prisregel som inte stämmer':'prisregler som inte stämmer'}`);
  if(pc.okN&&!pc.bad&&!pc.ask)parts.push(`${pc.okN} ${pc.okN===1?'prisregel kontrollerad och stämmer':'prisregler kontrollerade och stämmer'}`);
  else if(pc.okN&&!pc.bad)parts.push(`${pc.okN} ${pc.okN===1?'prisregel stämmer':'prisregler stämmer'}`);
  if(pc.formalOk)parts.push(`${pc.formalOk} ${pc.formalOk===1?'formaliauppgift kontrollerad':'formaliauppgifter kontrollerade'}${pc.okN?'':' – inga priser bedömda'}`);
  if(pc.ask)parts.push(`${pc.ask} ${pc.ask===1?'prisfråga att ställa':'prisfrågor att ställa'}`);
  if(pc.cannotN)parts.push(`${pc.cannotN} ${pc.cannotN===1?'prisuppgift som inte går att bedöma':'prisuppgifter som inte går att bedöma'}`);
  if(!parts.length)parts.push('ingen prisregel kunde kontrolleras');
  if(pc.partial)parts.push('prisgranskningen är ofullständig');
  return ', '+parts.join(', ');
}
function fullyAssessed(result){
  const pc=priceCounts(result);
  if(result.calcCoverage==='insufficient_data')return false;
  if(!pc)return false;
  return pc.okN>0&&pc.cannotN===0&&!pc.partial;
}

const SIGN='\n\nGranskat med granskaminoffert.se';
const AI_QUAL_HEAD='Sifferuppgifter att kontrollera mot originalet';
const AI_QUAL='AI-avläsningen visar möjliga avvikelser. Jämför uppgifterna med originalofferten; detta är inte konstaterade fel.';

function exportModel(result){
  const pr=result.priceReport;
  const checked=(pr&&pr.checked)||[],cmp=(pr&&pr.compared)||[],cannot=(pr&&pr.cannotAssess)||[];
  const t=c=>({title:c.title,text:c.text});
  const unsure=[];
  if(result.calcCoverage==='insufficient_data')unsure.push({title:'Räknekontroll',text:result.calcNote||'Underlaget räckte inte för att kontrollera beräkningen.'});
  cannot.forEach(c=>unsure.push(t(c)));
  cmp.filter(c=>c.mode==='ej_bedombar').forEach(c=>unsure.push(t(c)));
  if(!pr)unsure.push({title:'Prisgranskning',text:'Prisgranskningen saknas i det här svaret.'});
  return {
    calc:(result.contradictions||[]).map(i=>({title:i.key,text:i.text})),
    calcChecked:result.calcCoverage==='checked',
    calcNote:result.calcCoverage==='insufficient_data'?'':String(result.calcNote||'').trim(),
    priceBad:checked.filter(c=>c.status==='fel').map(t),
    priceAsk:[...checked.filter(c=>c.status==='fraga'||c.status==='flagga'),...cmp.filter(c=>c.mode!=='inom'&&c.mode!=='ej_bedombar')].map(t),
    unsure,
    clarify:(result.clarify||[]).map(i=>({title:i.key,text:i.text})),
    questions:result.questions||[]
  };
}
const lines=(arr)=>arr.map(i=>`– ${i.title}: ${i.text}`).join('\n');
function exportBody(result){
  const m=exportModel(result);
  const sec=[];
  sec.push(messageIntro()+(m.questions.length?'\n'+m.questions.map(q=>`– ${q}`).join('\n'):'\n– (Inga frågor genererades.)'));
  if(m.clarify.length)sec.push('Det som är otydligt i offerten:\n'+lines(m.clarify));
  if(m.calc.length)sec.push(AI_QUAL_HEAD+':\n'+AI_QUAL+'\n'+lines(m.calc)+(m.calcNote?'\nRäknekontrollens anteckning: '+m.calcNote:''));
  else if(m.calcChecked)sec.push('Räknekontroll: inga räknefel hittades i AI-kontrollen.'+(m.calcNote?' '+m.calcNote:''));
  else if(m.calcNote)sec.push('Räknekontrollens anteckning: '+m.calcNote);
  if(m.priceBad.length)sec.push('Prisregler som inte stämmer:\n'+lines(m.priceBad));
  if(m.priceAsk.length)sec.push('Prisfrågor:\n'+lines(m.priceAsk));
  if(m.unsure.length)sec.push('Går inte att bedöma:\n'+lines(m.unsure));
  return sec.join('\n\n');
}
function buildClipboardText(result){return exportBody(result)+SIGN;}

const MSG_AI_RECIP='Några siffror i offerten verkar inte gå ihop vid en automatisk avläsning. Det är inte konstaterade fel och avläsningen kan vara fel – kan du kontrollera dem mot originalet?';
const normTxt=s=>String(s||'').toLowerCase().replace(/[^a-zåäö0-9]+/g,' ').trim();
const withAsk=(t,q)=>/\?\s*$/.test(t)?t:t+' '+q;

function messageItems(result){
  const m=exportModel(result),out=[],seen=new Set(),topics=new Set();
  const add=(text,kind,topic,uncertain)=>{
    const t=String(text||'').replace(/\s+/g,' ').trim();if(!t)return;
    const k=normTxt(t);if(seen.has(k))return;seen.add(k);
    if(topic)topics.add(normTxt(topic));
    out.push({text:t,kind,uncertain:!!uncertain});
  };
  m.priceBad.forEach(i=>add(withAsk(`${i.title}: ${i.text}`,'Kan du förklara eller rätta det?'),'price',i.title));
  if(m.calc.length)add(MSG_AI_RECIP,'calc','',true);
  m.questions.forEach(q=>add(q,'question',''));
  m.priceAsk.forEach(i=>add(withAsk(`${i.title}: ${i.text}`,'Kan du förtydliga?'),'price',i.title));
  m.clarify.forEach(i=>{
    const k=normTxt(i.title);if(!k||topics.has(k))return;
    if(out.some(o=>normTxt(o.text).includes(k)))return;
    add(`Kan du förtydliga: ${i.title}?`,'clarify',i.title);
  });
  return out;
}
function messageIntro(){return 'Hej! Tack för offerten. Innan jag bestämmer mig behöver jag svar på några frågor:';}
// Kundens mejl/SMS till hantverkaren innehåller ingen reklamsignatur.
function messageText(items,k){
  let t=messageIntro()+'\n'+items.slice(0,k).map(i=>'– '+i.text).join('\n');
  if(k<items.length)t+=`\n(Kortversion: ${k} av ${items.length} frågor ingår.)`;
  return t;
}
function fitMessage(items,maxEncoded){
  const enc=t=>encodeURIComponent(t).length;
  const full=messageText(items,items.length);
  if(enc(full)<=maxEncoded)return {k:items.length,text:full,cut:false};
  let k=items.length;while(k>0&&enc(messageText(items,k))>maxEncoded)k--;
  return {k,text:k?messageText(items,k):'',cut:true};
}
function isMobile(){return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&innerWidth<900);}
const SHOWN_Q=5;

function emptyMessageHtml(result){
  const full=fullyAssessed(result);
  const t=full
    ?'Vi hittade inga frågor att ställa i det vi kontrollerade. Det säger inget om hantverkarens kvalitet eller om du har rätt till ROT-avdrag.'
    :'Inga frågor att skicka, men delar av offerten gick inte att bedöma (se Ej bedömt ovan). Det är inget besked om att offerten är komplett.';
  return `<section class="msgblock" id="msgblock" data-empty="1" aria-labelledby="msg-h"><h3 id="msg-h">Frågor att ställa</h3><p id="msgempty">${t}</p></section>`;
}
function renderMessageBlock(result,items){
  const n=items.length;
  if(!n)return emptyMessageHtml(result);
  const li=i=>`<li${i.uncertain?' data-uncertain="1"':''}>${escapeHtml(i.text)}</li>`;
  const head=items.slice(0,SHOWN_Q).map(li).join('');
  const rest=items.slice(SHOWN_Q).map(li).join('');
  const list=`<ol class="qs" id="msglist">${head}</ol>`+(rest?`<details class="msgmore"><summary>Visa alla ${n} frågor</summary><ol class="qs" start="${SHOWN_Q+1}">${rest}</ol></details>`:'');
  const buttons=`<button type="button" class="btn acc" id="copymsg">Kopiera färdigt mejl</button><a class="btn sec" id="sendmail" href="#">Öppna i mejlprogram</a>${isMobile()?'<a class="btn sec" id="sendsms" href="#">Skicka som SMS</a>':''}`;
  return `<section class="msgblock" id="msgblock" aria-labelledby="msg-h">
    <h3 id="msg-h">Färdigt mejl att skicka till hantverkaren <span class="msgn">(${n})</span></h3>
    <p class="hint" id="msgcount">${n===1?'1 fråga följer med – sakligt formulerat och klart att kopiera eller anpassa.':`Alla ${n} frågor följer med – sakligt formulerat och klart att kopiera eller anpassa.`}</p>
    <div class="msg-paper">
      <p class="msgintro">${messageIntro()}</p>
      ${list}
    </div>
    <div class="send">${buttons}</div>
    <div id="shortnote" class="shortbox" hidden></div>
  </section>`;
}

function verdictModel(result){
  const pr=result.priceReport,pc=priceCounts(result);
  const checked=(pr&&pr.checked)||[],cmp=(pr&&pr.compared)||[],cannot=(pr&&pr.cannotAssess)||[];
  const FORMAL=['moms','pristyp','betaldatum'];
  const rules=checked.filter(c=>!FORMAL.includes(c.id)||c.status==='fraga'||c.status==='flagga'||c.status==='fel');
  const rOk=rules.filter(c=>c.status==='ok').length;
  const rBad=rules.filter(c=>c.status==='fel').length;
  const rAsk=rules.filter(c=>c.status==='fraga'||c.status==='flagga').length;
  const cOk=cmp.filter(c=>c.mode==='inom').length,cUnk=cmp.filter(c=>c.mode==='ej_bedombar').length,cAsk=cmp.length-cOk-cUnk;
  const calcN=(result.contradictions||[]).length;
  const calcUnknown=result.calcCoverage==='insufficient_data'&&calcN===0;
  const numericBad=rules.filter(c=>c.status==='fel'&&['summa','arbetssumma','total_konflikt','rot_belopp','rot_material','rot_schablon'].includes(c.id)).length;
  const calcOk=!calcUnknown&&calcN===0&&numericBad===0?1:0;
  const clarifyN=(result.clarify||[]).length,statedN=(result.stated||[]).length;
  const ok=calcOk+rOk+cOk,bad=rBad,ctrlAsk=rAsk+cAsk;
  const attention=ctrlAsk+clarifyN+calcN;
  const unknownParts=[];
  if(calcUnknown)unknownParts.push('AI-kontrollen av räkningen');
  if(!pr)unknownParts.push('prisgranskningen');
  if(cannot.length)unknownParts.push(cannot.length===1?'1 prisuppgift':cannot.length+' prisuppgifter');
  if(cUnk)unknownParts.push(cUnk===1?'1 jämförelse med referens':cUnk+' jämförelser med referens');
  if(pc&&pc.partial)unknownParts.push('delar av prisgranskningen');
  const noRules=!!pr&&rOk+rBad+rAsk===0;
  if(noRules)unknownParts.push('prisreglerna');
  const unknown=(calcUnknown?1:0)+(pr?0:1)+cannot.length+cUnk+((pc&&pc.partial)?1:0)+(noRules?1:0);
  const assessed=ok+bad+ctrlAsk+calcN;

  let tone,mark,title,short,next;
  if(bad>0){
    tone='red';mark='×';
    title='Avvikelse som behöver förklaras';
    short=`${bad} ${bad===1?'kontroll stämmer inte':'kontroller stämmer inte'}${assessed?` – ${ok} av ${assessed} kontroller stämmer`:''}. Kontrollera mot originalet.`;
    next='Be hantverkaren förklara eller rätta det som inte stämmer innan du skriver på.';
  }else if(assessed===0){
    tone='grey';mark='–';
    title='Underlag saknas för ett besked';
    short='Ingen kontroll kunde göras med det som gick att läsa. Det är inget besked om att offerten är bra eller dålig.';
    next='Be om en tydligare offert eller ladda upp en bättre bild, och granska igen.';
  }else if(calcN>0&&attention===calcN){
    tone='amber';mark='!';
    title='Kontrollera siffrorna i originalet';
    short=`${calcN} ${calcN===1?'möjlig avvikelse i siffrorna':'möjliga avvikelser i siffrorna'}. Det är en avläsning ur offerten som behöver jämföras med originalet – inte ett konstaterat fel.`;
    next='Jämför siffrorna nedan med originalet och fråga hantverkaren om något inte stämmer.';
  }else if(attention>0){
    tone='amber';mark='!';
    title='Förtydliga innan du bestämmer dig';
    short=`${ok} av ${assessed} kontroller stämmer. ${attention} ${attention===1?'sak':'saker'} att följa upp.`;
    next='Skicka frågorna nedan till hantverkaren och be om svar innan du skriver på.';
  }else if(unknown>0){
    tone='grey';mark='–';
    title='Delar gick inte att bedöma';
    short=`${ok} av ${assessed} kontroller stämmer, men inte allt gick att bedöma. Det är inget besked om att offerten är komplett.`;
    next='Fråga hantverkaren om det som inte gick att bedöma innan du skriver på.';
  }else{
    tone='green';mark='✓';
    title='Kontrollerade delar stämmer';
    short=`${ok} av ${assessed} kontroller stämmer och inget att följa upp hittades. Avser bara det vi kunde kontrollera (se nedan).`;
    next='Inget att följa upp i det vi kontrollerade. Läs ändå igenom offerten själv innan du skriver på.';
  }

  const pl2=(n,a,b)=>n===1?a:b;
  const rows=[];
  if(numericBad&&calcN)rows.push({st:'bad',label:'Räkningen',text:`${numericBad} ${pl2(numericBad,'beräknad avvikelse','beräknade avvikelser')} · ${calcN} ${pl2(calcN,'möjlig avvikelse','möjliga avvikelser')} att kontrollera mot originalet`});
  else if(numericBad)rows.push({st:'bad',label:'Räkningen',text:`${numericBad} ${pl2(numericBad,'beräknad avvikelse','beräknade avvikelser')} – kontrollera mot originalet`});
  else if(calcUnknown)rows.push({st:'unknown',label:'Räkningen',text:'Ej bedömd – kunde inte kontrolleras'});
  else if(calcN)rows.push({st:'ask',word:'Kontrollera',label:'Räkningen',text:`${calcN} ${pl2(calcN,'möjlig avvikelse','möjliga avvikelser')} att jämföra med originalet; inget konstaterat fel`});
  else rows.push({st:'ok',label:'Räkningen',text:'Inga avvikelser hittades i den utförda kontrollen'});
  {
    const t=rOk+rBad+rAsk,g=cannot.length;
    if(!pr)rows.push({st:'unknown',label:'Prisregler',text:'Ej bedömd – prisgranskningen saknas i det här svaret'});
    else if(!t)rows.push({st:'unknown',label:'Prisregler',text:'Ej bedömd – ingen prisregel kunde kontrolleras'});
    else{
      const txt=(!rBad&&!rAsk&&!g)?`${rOk} av ${t} kontrollerade prisregler stämmer`:`${rOk} av ${t+g} stämmer${rBad?` · ${rBad} ${pl2(rBad,'avvikelse','avvikelser')}`:''}${rAsk?` · ${rAsk} ${pl2(rAsk,'fråga','frågor')}`:''}${g?` · ${g} ej ${pl2(g,'bedömd','bedömda')}`:''}`;
      rows.push(rBad?{st:'bad',label:'Prisregler',text:txt}:rAsk?{st:'ask',label:'Prisregler',text:txt}:g?{st:'unknown',word:'Delvis bedömt',label:'Prisregler',text:txt}:{st:'ok',label:'Prisregler',text:txt});
    }
  }
  if(!cmp.length)rows.push({st:'unknown',label:'Jämförelse med referens',text:'Ingen jämförelse ingick'});
  else if(cUnk===cmp.length)rows.push({st:'unknown',label:'Jämförelse med referens',text:`${cUnk} ${pl2(cUnk,'jämförelse','jämförelser')} ej ${pl2(cUnk,'bedömd','bedömda')}; ingen prisfråga eller avvikelse`});
  else{
    const txt=`${cOk} av ${cmp.length} inom referensintervall${cAsk?` · ${cAsk} ${pl2(cAsk,'fråga','frågor')}`:''}${cUnk?` · ${cUnk} ej ${pl2(cUnk,'bedömd','bedömda')}`:''}${cOk&&!cAsk&&!cUnk?'; ingen garanti om rimligt pris':''}`;
    rows.push(cAsk?{st:'ask',label:'Jämförelse med referens',text:txt}:cUnk?{st:'unknown',word:'Delvis bedömt',label:'Jämförelse med referens',text:txt}:{st:'ok',word:'Inom referens',label:'Jämförelse med referens',text:txt});
  }
  if(statedN+clarifyN)rows.push({st:clarifyN?'ask':'stated',label:'Tydlighet i offerten',text:`${statedN} anges i offerten (inte verifierat) · ${clarifyN} att förtydliga`});
  else rows.push({st:'unknown',label:'Tydlighet i offerten',text:'Ej bedömd – inget att bedöma'});
  const scope=[];
  if(!calcUnknown)scope.push('räkningen');
  if(rOk+rBad+rAsk)scope.push(`${rOk+rBad+rAsk} ${rOk+rBad+rAsk===1?'prisregel':'prisregler'}`);
  if(cmp.length-cUnk)scope.push(`${cmp.length-cUnk} ${cmp.length-cUnk===1?'jämförelse':'jämförelser'} med referens`);
  return {tone,mark,title,short,next,ok,bad,attention,unknown,assessed,unknownParts,rows,scope};
}

function renderVerdictCard(result,isDemo){
  const v=verdictModel(result);
  const rows=v.rows.map(r=>G.stRowHtml(r.st,r.label,r.text,r.word)).join('');
  const gap=v.unknown>0?`<p class="gmo-gap"><b>Ej bedömt:</b> ${escapeHtml(v.unknownParts.join(', '))} gick inte att bedöma.</p>`:'';
  const scope=`<p class="gmo-scope"><b>Kontrollerat:</b> ${v.scope.length?escapeHtml(v.scope.join(', ')):'ingenting'}.</p>`;
  const tonename={green:'kontrollerat',amber:'förtydliga',red:'avvikelse',grey:'ej bedömt'}[v.tone];
  const cnt=(n,c,glyph,word)=>n>0?`<span data-c="${c}"><i aria-hidden="true">${glyph}</i><strong>${n}</strong>${word}</span>`:'';
  const counts=[cnt(v.ok,'green','✓','stämmer'),cnt(v.bad,'red','×',v.bad===1?'avvikelse':'avvikelser'),cnt(v.attention,'amber','!','att följa upp'),cnt(v.unknown,'grey','–','ej bedömt')].join('');
  return `<section class="gmo-card" data-tone="${v.tone}" aria-label="Resultat: ${tonename}">
  <div class="gmo-verdict"><div class="gmo-mark" aria-hidden="true">${v.mark}</div><div><div class="gmo-eyebrow">Ditt besked${isDemo?' · <span class="tag">Exempel</span>':''}</div><h2>${escapeHtml(v.title)}</h2><p class="gmo-short">${escapeHtml(v.short)}</p></div></div>
  <p class="gmo-counts">${counts||'<span data-c="grey"><i aria-hidden="true">–</i>Inget kunde räknas</span>'}</p>
  ${scope}${gap}
  <ul class="st-rows gmo-rows" aria-label="Utfall per kontroll">${rows}</ul>
  <div class="gmo-next"><span>Nästa steg</span><p>${escapeHtml(v.next)}</p></div>
  <p class="gmo-foot">Avser det vi kunde kontrollera i offerten. Granskningen bedömer inte hantverkarens arbete och är inget juridiskt utlåtande.</p>
</section>`;
}

function priceBasisHtml(result){
  const p=result.price||{},pr=result.priceReport;
  const fmt=x=>Number(x).toLocaleString('sv-SE');
  const bits=[];
  if(p.totalSumSek)bits.push(`totalsumma ${fmt(p.totalSumSek)} kr`);
  if(p.hourlyRateSek)bits.push(`timpris ${fmt(p.hourlyRateSek)} kr/h`);
  if(p.rotDeducted===true)bits.push('ROT-avdrag redovisat');
  const rows=[['Avläst i offerten',bits.length?bits.join(' · '):'Inget pris kunde läsas ut.']];
  const checked=(pr&&pr.checked)||[],cmp=(pr&&pr.compared)||[],cannot=(pr&&pr.cannotAssess)||[];
  const mo=checked.find(c=>c.id==='moms');
  rows.push(['Moms',mo?mo.text:(pr?'Momsbasen framgår inte av avläsningen – belopp som beror på moms kan inte bedömas.':'Prisgranskningen saknas i det här svaret.')]);
  const cOk=cmp.filter(c=>c.mode==='inom').length,cUnk=cmp.filter(c=>c.mode==='ej_bedombar').length;
  rows.push(['Referens',!cmp.length?'Ingen jämförelse mot referensintervall ingick, så ingen prisbedömning görs.':`${cOk} av ${cmp.length} ${cmp.length===1?'jämförelse':'jämförelser'} inom referensintervall${cUnk?` · ${cUnk} ej bedömd${cUnk===1?'':'a'}`:''}. Referensintervall är en uppskattning och ingen garanti om rimligt pris.`]);
  const un=[...cannot.map(c=>c.title),...cmp.filter(c=>c.mode==='ej_bedombar').map(c=>c.title)].filter(Boolean);
  if(un.length)rows.push(['Går inte att bedöma',un.join(', ')]);
  return `<section class="pbasis" id="pbasis" aria-labelledby="pb-h"><h3 id="pb-h">Prisgrund</h3><dl>${rows.map(r=>`<div><dt>${escapeHtml(r[0])}</dt><dd>${escapeHtml(r[1])}</dd></div>`).join('')}</dl></section>`;
}

const HANDOFF_KEY='sd_handoff_v1';
let cmpOpen=false,cmpPrice='49 kr';
function handoffSweep(){try{const raw=sessionStorage.getItem(HANDOFF_KEY);if(!raw)return;let r=null;try{r=JSON.parse(raw)}catch(e){}if(!r||typeof r.exp!=='number'||Date.now()>r.exp)sessionStorage.removeItem(HANDOFF_KEY);}catch(e){}}
function currentDoc(){
  if(wsF.file)return{file:wsF.file};
  const t=$('txt').value||'';
  if(!t.trim())return null;
  return{text:t};
}
function moveTo(target,ev,fromDemo){
  if(ev&&(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.button===1))return;
  if(fromDemo)return; // exempelofferten följer aldrig med: vanlig sidnavigering ger ren canonical och en enda #ftbuy
  if(ev)ev.preventDefault();
  saveDraft();
  const doc=currentDoc();
  G.ws.receipt=G.transfer(target,doc,{from:'free'});
  G.go(target,{push:true,reason:'user'});
}
function cmpCtaHtml(isDemo){
  return `<aside class="cmpcta" id="cmpcta" aria-labelledby="cmpr-h">
    <p class="cmph" id="cmpr-h" role="heading" aria-level="2">Har du fler offerter för samma jobb?</p>
    <p>Jämför vad som ingår, pris och villkor sida vid sida.</p>
    <p class="cmpreviews" id="cmpr-rev"><b>Jämför också företagens omdömen, betyg och antal recensioner sida vid sida när källor finns.</b> Vilka källor som finns för just dina firmor visas innan du betalar.</p>
    <p class="cmpmeta">Betalas en gång: <span data-cmp-price>${cmpPrice}</span> inkl. moms. Ingen prenumeration, ingen automatisk dragning. ${isDemo?'Det här är en exempeloffert och följer inte med.':'Din offert här följer med när du klickar i den här fliken – du behöver inte ladda upp den igen. Öppnar du länken i en ny flik följer den inte med.'}</p>
    <a class="btn acc" id="cmpr-go" href="/jamfor/" data-cmp="${isDemo?'demo':'result'}">Jämför 2–4 offerter – <span data-cmp-price>${cmpPrice}</span></a>
  </aside>`;
}
function bindCmp(){
  document.querySelectorAll('[data-cmp]').forEach(a=>{if(!a.dataset.bound){a.dataset.bound='1';a.addEventListener('click',ev=>moveTo('compare',ev,a.dataset.cmp==='demo'));}});
}
function syncCmp(){
  document.querySelectorAll('[data-cmp-price]').forEach(n=>{n.textContent=cmpPrice;});
  const shown=$('res').classList.contains('on');
  const o=$('cmpoffer');if(o)o.hidden=!(cmpOpen&&!shown);
  const c=$('cmpcta');if(c)c.hidden=!cmpOpen;
  if(cmpOpen&&shown&&!c){const alt=$('res').querySelector(':scope > .alt');if(alt){alt.insertAdjacentHTML('beforebegin',cmpCtaHtml(lastIsDemo));bindCmp();const n=$('cmpcta');if(n)n.hidden=false;}}
}
(function(){
  handoffSweep();bindCmp();
  function apply(C){
    const c=C.cfg;if(dead||!c)return;
    if(c.enabled===true&&c.accepting===true&&c.offer&&Number.isFinite(c.offer.priceOre)){cmpOpen=true;cmpPrice=Math.round(c.offer.priceOre/100)+' kr';syncCmp();bindCmp();}
    if(c.consent&&c.consent.policy==='P'){const fb=document.getElementById('ftbuy');if(fb){fb.href='/jamfor/kop/';fb.textContent='Köp, villkor och hjälp';}}
  }
  G.config.load().then(apply,()=>{});
})();

function render(result,isDemo,opts){
  opts=opts||{};
  lastResult=result;lastIsDemo=!!isDemo;
  const clarifyN=(result.clarify||[]).length;
  const statedN=(result.stated||[]).length;
  const clarifyWord=clarifyN===1?'sak att förtydliga':'saker att förtydliga';
  const priceFrag=priceSummaryFragment(result);
  const summary=`${clarifyN} ${clarifyWord}, ${calcSummaryFragment(result)}${priceFrag}, ${statedN} ${statedN===1?'uppgift som anges (inte verifierad)':'uppgifter som anges (inte verifierade)'}.`;
  const items=messageItems(result);

  const firmKollHtml=`<aside class="firmkoll" aria-labelledby="firmkoll-h">
    <div>
      <h3 id="firmkoll-h">Snabbkoll på firman (10 sek)</h3>
      <p>Vi gör ingen registerkoll automatiskt – kolla själv att firman har F-skatt hos Skatteverket. En enskild firma syns inte alltid i Bolagsverket utan att något är fel.</p>
    </div>
    <div class="firmkoll-links">
      <a class="btn sec" href="https://www.skatteverket.se/hamtaforetagsinfo" target="_blank" rel="noopener">Kolla F-skatt hos Skatteverket</a>
      <a class="btn sec" href="https://foretagsinfo.bolagsverket.se/sok-foretagsinformation-web/" target="_blank" rel="noopener">Sök i Bolagsverket</a>
    </div>
  </aside>`;

  $('res').innerHTML=`${renderVerdictCard(result,isDemo)}
  ${priceBasisHtml(result)}
  ${firmKollHtml}
  ${renderMessageBlock(result,items)}
  <div class="fullcopy"><button type="button" class="btn ghost" id="copybtn">Kopiera hela granskningen</button><span class="hint">Alla fynd, räknekontroll och prisregler som text att spara eller dela.</span></div>
  <details class="gmo-all"><summary>Se alla fynd och kontrollmetod</summary>
  <div class="summarybox"><p>${escapeHtml(summary)}</p></div>
  ${renderCalcSection(result)}
  <h3>Behöver förtydligas</h3>${result.clarify&&result.clarify.length?findingsList(result.clarify,'warn','!'):(fullyAssessed(result)?'<p>Vi hittade inget som sticker ut som otydligt i det vi kontrollerar.</p>':'<p>Inget otydligt hittades i det som kontrollerades, men delar gick inte att bedöma (se Ej bedömt ovan).</p>')}
  <h3>Prisbild</h3>${renderPriceReport(result)}
  <h3>Uppgifter som anges i offerten (${statedN}, inte verifierade)</h3>${result.stated&&result.stated.length?findingsList(result.stated,'stated','○'):'<p>Inga tydliga uppgifter av den här typen hittades i dokumentet.</p>'}
  </details>
  ${cmpOpen?cmpCtaHtml(isDemo):''}
  <div class="alt">
    ${isDemo?'<button class="btn acc" type="button" id="demoback">Tillbaka till min offert</button>':'<button class="btn ghost" type="button" id="again">Granska en till</button>'}
  </div>`;
  wireMessage(items);
  $('res').removeAttribute('aria-busy');
  $('res').classList.add('on');
  if(!opts.restore){
    $('announce').textContent=(isDemo?'Exempel. ':'Granskningen är klar. ')+summary;
    if(isDemo){
      $('res').scrollIntoView({behavior:'auto',block:'start'});
    }
    const h=$('res').querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}
  }
  bindCmp();syncCmp();
  const db=$('demoback');if(db)db.addEventListener('click',leaveDemo);
  const ag=$('again');if(ag)ag.addEventListener('click',resetFree);
  if(!isDemo&&!opts.restore&&!opts.rerender){sendEvent({type:'client',event:'rapport_klar'});G.measure.event('result_view',{product:'free'});}

  const copyBtn=$('copybtn');
  copyBtn.onclick=()=>copyOut(buildClipboardText(lastResult),copyBtn,'Kopiera hela granskningen','Hela granskningen är kopierad.');
}

async function copyOut(text,btn,label,doneMsg){
  let copied=false;
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(text);copied=true;}
  }catch(e){}
  if(!copied){
    try{
      const ta=document.createElement('textarea');ta.value=text;ta.setAttribute('readonly','');
      ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();
      copied=document.execCommand('copy');document.body.removeChild(ta);
    }catch(e){}
  }
  if(copied){
    trackShare('copy');
    btn.textContent='Kopierat!';
    $('announce').textContent=doneMsg;
    setTimeout(()=>{btn.textContent=label;},1800);
  }else{
    btn.textContent='Markera och kopiera manuellt';
    setTimeout(()=>{btn.textContent=label;},2400);
  }
}

function wireMessage(items){
  if(!items.length)return;
  const n=items.length;
  const subj='Frågor om offerten';
  const mail=fitMessage(items,1900),sms=fitMessage(items,1200);
  const mailA=$('sendmail'),smsA=$('sendsms');
  const link=(a,url,fit,ch)=>{
    if(!a)return;
    if(!fit.k){a.hidden=true;a.removeAttribute('href');return;}
    a.href=url(fit.text);a.addEventListener('click',()=>trackShare(ch));
  };
  link(mailA,t=>'mailto:?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(t),mail,'email');
  link(smsA,t=>'sms:?&body='+encodeURIComponent(t),sms,'sms');
  const shorts=[];
  if(mail.cut)shorts.push(['E-post',mail]);
  if(smsA&&sms.cut&&!(mail.cut&&mail.text===sms.text))shorts.push(['SMS',sms]);
  const box=$('shortnote');
  if(box&&shorts.length){
    box.innerHTML=shorts.map(([ch,f])=>f.k
      ?`<p><b>${ch}: kortversion.</b> Meddelandet är för långt för en länk, så bara de första ${f.k} av ${n} frågor följer med. Det här är texten som öppnas:</p><pre>${escapeHtml(f.text)}</pre>`
      :`<p><b>${ch}:</b> Meddelandet är för långt för en länk. Kopiera hela meddelandet i stället.</p>`).join('')+`<p>Hela meddelandet med alla ${n} frågor: välj Kopiera färdigt mejl.</p>`;
    box.hidden=false;
  }
  const cm=$('copymsg');
  if(cm){const label=cm.textContent;cm.onclick=()=>copyOut(messageText(items,n),cm,label,'Meddelandet är kopierat.');}
}

function sendEvent(ev){
  try{
    if(!API_BASE||lastIsDemo)return;
    const url=API_BASE.replace(/\/$/,'')+'/event';
    const body=JSON.stringify(Object.assign({role:chosenPath,test:SD_TEST},ev));
    if(navigator.sendBeacon){navigator.sendBeacon(url,new Blob([body],{type:'text/plain'}));}
    else{fetch(url,{method:'POST',headers:{'Content-Type':'text/plain'},body,keepalive:true}).catch(()=>{});}
  }catch(e){}
}
function trackShare(channel){
  if(!lastResult)return;
  sendEvent({type:'share',channel});
}
function mError(reason,stage){G.measure.event('client_error',{product:'free',stage:stage||'submit',reason});}

async function runReview(){
  if(running||dead||freeGateClosed)return;
  running=true;
  const my=++attemptGen,inGen=inputGen;
  clearError();
  if(!API_BASE){running=false;showError('Granskningstjänsten är inte påkopplad än.');return;}
  const ctx={file:pendingFile,text:($('txt').value||'').trim(),path:chosenPath,stats:!!($('statsopt')&&$('statsopt').checked),method:methodNow};
  if(!ctx.file&&!ctx.text){running=false;showError('Klistra in offerttext eller välj en fil först.');mError('empty','input');return;}
  setLoading(true);
  showSkeleton();
  G.measure.event('submit',{product:'free',method:ctx.file?(ctx.method==='camera'?'camera':'file'):'text'});
  runCtl=new AbortController();
  const avbryt=runCtl;
  let tidsgrans=setTimeout(()=>avbryt.abort(),120000);
  const stale=()=>dead||my!==attemptGen||inGen!==inputGen;
  try{
    let payload;
    if(ctx.file){
      let b64;
      try{b64=await G.readAsBase64(ctx.file);}catch(e){if(!stale()){showError('Filen gick inte att läsa. Välj den igen eller klistra in texten.');mError('read');}return;}
      if(stale())return;
      payload={kind:ctx.file.type==='application/pdf'?'pdf':'image',dataBase64:b64,mediaType:ctx.file.type,filename:ctx.file.name};
    }else payload={kind:'text',text:ctx.text};
    payload.path=ctx.path;payload.stats=ctx.stats;
    const resp=await fetch(API_BASE.replace(/\/$/,'')+'/review',{
      method:'POST',headers:SD_TEST?{'Content-Type':'application/json','X-SD-Test':'1'}:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:avbryt.signal
    });
    let data=null;try{data=await resp.json();}catch(e){}
    if(stale())return;
    if(!resp.ok||!data){showError((data&&data.error)||'Något gick fel. Försök igen.');mError('server');return;}
    wsF.result=data;
    render(data,false);
  }catch(e){
    if(stale())return;
    if(e&&e.name==='AbortError'){showError('Granskningen tog för lång tid. Försök igen, eller klistra in offerttexten i stället för att skicka en bild.');mError('timeout');}
    else{showError('Kunde inte nå granskningstjänsten. Kontrollera din uppkoppling och försök igen.');mError('network');}
  }finally{
    clearTimeout(tidsgrans);
    if(my===attemptGen){running=false;runCtl=null;if(!dead){hideSkeleton();setLoading(false);}}
  }
}

function inputChanged(){
  inputGen++;
  if(running){attemptGen++;running=false;try{runCtl&&runCtl.abort();}catch(e){}runCtl=null;hideSkeleton();setLoading(false);}
}

$('demo').onclick=()=>{
  if(!lastIsDemo&&lastResult)ownResult=lastResult;
  wsF.demoActive=true;G.measure.demoSeen=true;
  clearError();
  render(demoResult,true);
  G.measure.event('example_view',{product:'free'});
};
root.querySelectorAll('[data-open-demo]').forEach(btn=>{btn.addEventListener('click',()=>$('demo').click());});
function resetFree(){
  wsF.file=null;wsF.text='';wsF.result=null;wsF.demoActive=false;
  G.measure.demoSeen=false;
  skipSave=true;
  G.go('free',{force:true,reason:'reset'});
}
function leaveDemo(){
  wsF.demoActive=false;
  if(ownResult){const r=ownResult;ownResult=null;render(r,false,{restore:true});}
  else{
    lastResult=null;lastIsDemo=false;
    $('res').classList.remove('on');$('res').innerHTML='';
    const target=$('txt').classList.contains('on')?$('txt'):$('pickfile');
    $('drop').scrollIntoView({behavior:'auto',block:'nearest'});
    try{target.focus({preventScroll:true});}catch(e){}
  }
}

$('paste').onclick=()=>{
  inputChanged();methodNow='text';readyFired=false;
  pendingFile=null;wsF.file=null;$('filepreview').classList.remove('on');$('file').value='';
  $('txt').classList.add('on');$('runwrap').style.display='flex';$('txt').focus();
  G.measure.event('input_choose',{product:'free',method:'text'});
};
$('txt').addEventListener('input',()=>{
  inputChanged();
  if(wsF.file||pendingFile){wsF.file=null;pendingFile=null;$('filepreview').classList.remove('on');$('file').value='';}
  wsF.text=$('txt').value;
  if(methodNow!=='text'){methodNow='text';readyFired=false;G.measure.event('input_choose',{product:'free',method:'text'});}
  if($('txt').value.trim()&&!readyFired){readyFired=true;G.measure.event('input_ready',{product:'free',method:'text'});}
  if(!$('txt').value.trim())readyFired=false;
});
$('run').onclick=runReview;

$('pickfile').addEventListener('click',()=>$('file').click());
$('pickcam').addEventListener('click',()=>$('cam').click());
$('privlink').addEventListener('click',()=>{const d=$('om');d.open=true;});

const drop=$('drop');
['dragenter','dragover'].forEach(e=>drop.addEventListener(e,ev=>{ev.preventDefault();drop.classList.add('over');}));
['dragleave','drop'].forEach(e=>drop.addEventListener(e,ev=>{ev.preventDefault();drop.classList.remove('over');}));

const MAX_BYTES=8000000;
const MAX_KANT=1800;
const KRYMP_OVER=1200000;

function forbered(f){
  const bild=f.type&&f.type.startsWith('image/');
  if(!bild||(f.size<KRYMP_OVER&&f.type!=='image/heic'&&f.type!=='image/heif'))return Promise.resolve(f);
  return new Promise(klar=>{
    const url=URL.createObjectURL(f);
    const img=new Image();
    img.onload=()=>{
      try{
        const skala=Math.min(1,MAX_KANT/Math.max(img.naturalWidth,img.naturalHeight));
        const c=document.createElement('canvas');
        c.width=Math.round(img.naturalWidth*skala);c.height=Math.round(img.naturalHeight*skala);
        c.getContext('2d').drawImage(img,0,0,c.width,c.height);
        c.toBlob(b=>{
          URL.revokeObjectURL(url);
          if(!b||b.size>=f.size&&f.type==='image/jpeg')return klar(f);
          klar(new File([b],(f.name||'offert').replace(/\.[^.]+$/,'')+'.jpg',{type:'image/jpeg'}));
        },'image/jpeg',0.82);
      }catch(e){URL.revokeObjectURL(url);klar(f);}
    };
    img.onerror=()=>{URL.revokeObjectURL(url);klar(f);};
    img.src=url;
  });
}

function handleFile(f,kind){
  if(!f)return;
  inputChanged();
  const gen=inputGen;
  clearError();
  G.measure.event('input_choose',{product:'free',method:kind==='camera'?'camera':'file'});
  const fresh=()=>!dead&&gen===inputGen;
  if(f.type&&f.type.startsWith('image/')){
    forbered(f).then(g=>{
      if(!fresh())return;
      if(g.size>MAX_BYTES){showError('Bilden är för stor (max 8 MB). Fota med lägre upplösning eller klistra in texten.');mError('size','input');return;}
      laddaFil(f,g,kind,gen);
    });
    return;
  }
  laddaFil(f,f,kind,gen);
}

function laddaFil(orig,f,kind,gen){
  const fresh=()=>!dead&&gen===inputGen;
  if(f.size>MAX_BYTES){showError('Filen är för stor (max 8 MB).');mError('size','input');return;}
  const isPdf=f.type==='application/pdf'||/\.pdf$/i.test(f.name);
  const isImg=(f.type&&f.type.startsWith('image/'))||/\.(png|jpe?g|webp|gif|heic|heif)$/i.test(f.name);
  const isTxt=(f.type&&f.type.startsWith('text'))||/\.txt$/i.test(f.name);
  if(!isPdf&&!isImg&&!isTxt){showError('Filtypen stöds inte. Välj en PDF, en bild (JPG/PNG) eller en textfil (.txt) – eller klistra in texten direkt.');mError('type','input');return;}
  if(isTxt){
    G.readAsText(f).then(t=>{
      if(!fresh())return;
      pendingFile=null;wsF.file=null;methodNow=kind==='camera'?'camera':'file';
      $('txt').value=t;wsF.text=t;$('txt').classList.add('on');$('runwrap').style.display='flex';
      $('filepreview').textContent=`Vald fil: ${f.name} (${Math.max(1,Math.round(f.size/1024))} kB). Texten visas nedan – tryck Granska för att starta.`;
      $('filepreview').classList.add('on');
      readyFired=true;G.measure.event('input_ready',{product:'free',method:'file'});
    },()=>{if(fresh()){showError('Filen gick inte att läsa. Välj den igen eller klistra in texten.');mError('read','input');}});
    return;
  }
  pendingFile=f;wsF.file=orig;wsF.text='';methodNow=kind==='camera'?'camera':'file';
  $('txt').value='';$('txt').classList.remove('on');
  $('filepreview').textContent=`Vald fil: ${f.name} (${Math.round(f.size/1024)} kB). Tryck Granska för att starta.`;
  $('filepreview').classList.add('on');
  $('runwrap').style.display='flex';
  readyFired=true;G.measure.event('input_ready',{product:'free',method:kind==='camera'?'camera':'file'});
}
drop.addEventListener('drop',ev=>handleFile(ev.dataTransfer.files[0],'file'));
$('file').addEventListener('change',ev=>{handleFile(ev.target.files[0],'file');});
$('cam').addEventListener('change',ev=>{handleFile(ev.target.files[0],'camera');});

function saveDraft(){wsF.text=$('txt').value;wsF.path=chosenPath;wsF.result=ownResult||(lastIsDemo?wsF.result:lastResult)||null;wsF.demoActive=false;}
function restoreDraft(){
  if(wsF.file){
    const gen=inputGen,f=wsF.file;
    methodNow='file';
    $('filepreview').textContent=`Vald fil: ${f.name} (${Math.round(f.size/1024)} kB). Tryck Granska för att starta.`;
    $('filepreview').classList.add('on');$('runwrap').style.display='flex';readyFired=true;
    forbered(f).then(g=>{if(!dead&&gen===inputGen&&wsF.file===f)pendingFile=g;});
    pendingFile=f;
  }else if(wsF.text){
    $('txt').value=wsF.text;$('txt').classList.add('on');$('runwrap').style.display='flex';methodNow='text';readyFired=!!wsF.text.trim();
  }
  if(wsF.result){render(wsF.result,false,{restore:true});}
}
restoreDraft();

// Ärlig status för gratisgrind – visar live /health och stänger ned skicka-knapp + "Gratis"-löfte om potten är stängd.
(function showFreeGate(){
  var banner=$('free-gate-banner'); if(!banner) return;
  fetch(API_BASE+'/health',{headers:{accept:'application/json'}}).then(function(r){return r.ok?r.json():null;}).then(function(j){
    if(dead||!j||!j.freeGate)return;
    var tabFree=document.getElementById('tab-badge-free');
    var facts=document.getElementById('intro-facts');
    if(j.freeGate.open){
      freeGateClosed=false;
      banner.hidden=true;
      if(tabFree)tabFree.textContent='Gratis';
      if($('run')&&!running)$('run').disabled=false;
      return;
    }
    freeGateClosed=true;
    if($('run'))$('run').disabled=true;
    if(tabFree)tabFree.textContent='Stängd';
    if(facts&&facts.firstElementChild&&/gratis/i.test(facts.firstElementChild.textContent)){
      facts.firstElementChild.textContent='Gratisgranskningen är tillfälligt fullbokad';
    }
    banner.hidden=false;
    banner.textContent='Gratisgranskningen är tillfälligt stängd. Du kan fortfarande använda snabbkollen nedan gratis eller jämföra 2–4 offerter sida vid sida (49 kr).';
  }).catch(function(){});
})();

    return {unmount:function(){
      if(!skipSave)saveDraft();dead=true;
      try{runCtl&&runCtl.abort();}catch(e){}
      running=false;
      attemptGen++;inputGen++;
    }};
  }
});
})();
