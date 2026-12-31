// Kontrast – fast prov i släppkontrollen (Anders ja 2026-12-31 18.10).
// Mäter all synlig text på varje publicerad sida och i köpflödets alla steg, i 390 och 1440 px, med hopfällda rutor öppnade.
//   Text: minst 4,5:1, stor text (24 px, eller 18,66 px fet) minst 3:1 (WCAG 2.2, 1.4.3). Avstängda knappar är undantagna, som i WCAG.
//   Knapp med egen fyllning: ytan eller kanten ska skilja sig från bakgrunden med minst 1,5:1, annars ser den ut som vanlig text.
// Nya sidor kommer med av sig själva: listan läses från mapparna. Mäter färg mot färg, inte text ovanpå bilder.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { startHarness, fakeCheckoutHtml } from "../../worker/dev/compare_harness.mjs";
import { buildCheckReport, validateConfirmation, checkOutputs } from "../../worker/src/compare_check.js";
import { sanitizeOffer } from "../../worker/src/compare_extract.js";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const PW = process.env.PLAYWRIGHT_MODULE || "/opt/npm-tools/node_modules/playwright/index.mjs";
const CHROMIUM = process.env.CHROMIUM_PATH || "/opt/pw-browsers/chromium";
const { chromium } = await import(pathToFileURL(PW).href);
const BREDDER = [[390, 844], [1440, 900]];
const EJ_SIDOR = new Set(["worker", "prototyp", "tests", "scripts", "assets", "fonts", "node_modules"]);

function sidor(rel = "") {
  const ut = existsSync(join(ROOT, rel, "index.html")) ? ["/" + rel] : [];
  for (const d of readdirSync(join(ROOT, rel), { withFileTypes: true })) if (d.isDirectory() && !d.name.startsWith(".") && !(rel === "" && EJ_SIDOR.has(d.name))) ut.push(...sidor(rel + d.name + "/"));
  return ut;
}

// Körs i sidan.
function mat() {
  const tal = (c) => { const m = c.match(/[\d.]+/g).map(Number); return m.length < 4 ? [...m, 1] : m; };
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const kvot = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const over = (f, a, g) => f.slice(0, 3).map((v, i) => v * a + g[i] * (1 - a));
  const botten = (e) => { const lager = []; for (let x = e; x; x = x.parentElement) { const c = tal(getComputedStyle(x).backgroundColor); if (c[3] > 0) { lager.push(c); if (c[3] === 1) break; } } return lager.reverse().reduce((g, c) => over(c, c[3], g), [255, 255, 255]); };
  const syns = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== "hidden"; };
  const av = (e) => !!e.closest(":disabled,[aria-disabled=true]");
  document.querySelectorAll("details").forEach((d) => { d.open = true; });
  const fel = [], sedda = new Set();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let antal = 0;
  while (w.nextNode()) {
    const e = w.currentNode.parentElement, t = w.currentNode.data.trim();
    if (!t || sedda.has(e) || /^(SCRIPT|STYLE|NOSCRIPT|OPTION|TEMPLATE)$/.test(e.tagName) || !syns(e) || av(e)) continue;
    sedda.add(e); antal++;
    const s = getComputedStyle(e), g = botten(e), f = tal(s.color); let o = 1; for (let x = e; x; x = x.parentElement) o *= Number(getComputedStyle(x).opacity);
    const px = parseFloat(s.fontSize), krav = px >= 24 || (px >= 18.66 && Number(s.fontWeight) >= 700) ? 3 : 4.5, k = kvot(over(f, f[3] * o, g), g);
    if (k < krav) fel.push(`text ${k.toFixed(2)}:1 (krav ${krav}) «${t.slice(0, 70)}»`);
  }
  for (const e of document.querySelectorAll("button,a.btn")) {
    if (!syns(e) || av(e)) continue;
    if (e.getAttribute("aria-pressed") === "false" && e.closest("[role=group]")) continue; // ovalt läge i en grupp: gruppen har kanten
    const s = getComputedStyle(e), c = tal(s.backgroundColor); if (c[3] === 0) continue; // textlänk utan fyllning
    if (s.position === "absolute" && e.parentElement.querySelector(":scope > img, :scope > iframe, :scope > video")) continue; // ligger ovanpå en bild: går inte att mäta färg mot färg
    const bak = botten(e.parentElement), yta = kvot(botten(e), bak), bc = tal(s.borderTopColor), kant = parseFloat(s.borderTopWidth) && bc[3] ? kvot(over(bc, bc[3], bak), bak) : 1;
    if (Math.max(yta, kant) < 1.5) fel.push(`knapp ${Math.max(yta, kant).toFixed(2)}:1 mot bakgrunden (krav 1.5) «${e.innerText.trim().slice(0, 50)}»`);
  }
  return { antal, fel: [...new Set(fel)] };
}

let browser, h;
before(async () => { browser = await chromium.launch({ executablePath: CHROMIUM, args: ["--no-sandbox"] }); h = await startHarness(); });
after(async () => { await browser?.close(); await h?.close(); });

async function sida(bredd, hojd, bas = h.base) {
  const ctx = await browser.newContext({ viewport: { width: bredd, height: hojd }, locale: "sv-SE", reducedMotion: "reduce" });
  await ctx.route(/cloudflareinsights|youtube|ytimg/, (r) => r.abort());
  await ctx.route(/workers\.dev/, (r) => r.abort());
  await ctx.route("https://checkout.stripe.test/**", (r) => r.fulfill({ contentType: "text/html; charset=utf-8", body: fakeCheckoutHtml(bas, new URL(r.request().url()).pathname.split("/").pop()) }));
  const page = await ctx.newPage(); page.setDefaultTimeout(15000); page.on("dialog", (d) => d.accept());
  return { ctx, page };
}
// Samlar fel från alla steg, så att en körning visar hela listan.
function samlare() {
  const alla = [];
  return {
    async kolla(page, steg) { await page.waitForTimeout(150); const { antal, fel } = await page.evaluate(mat); assert.ok(antal > 5, `${steg}: bara ${antal} texter hittades, sidan har inte ritats`); alla.push(...fel.map((f) => `${steg}: ${f}`)); },
    klar() { assert.equal(alla.length, 0, `${alla.length} kontrastfel:\n  ` + alla.join("\n  ")); },
  };
}

const OFFERTER = [
  "Offert badrum, Byggfirma AB\nRivning och bortforsling ingår.\nMaterial och arbete ingår.\nResor ingår.\nTotalt 100 000 kr inkl. moms före ROT",
  "Offert badrum, Bygg B\nRivning ingår. Material och arbete ingår. Resor ingår.\nBortforsling av avfall ingår inte.\nTotalt 90 000 kr exkl. moms före ROT",
];
async function tillKassan(page, bas) {
  await page.goto(bas + "/jamfor/"); await page.waitForSelector("#s1:not(.hidden)");
  await page.click('.seg button[data-n="2"]');
  for (let i = 0; i < 2; i++) { await page.fill(`#lab${i}`, ["Byggfirma AB", "Bygg B"][i]); await page.fill(`#t${i}`, OFFERTER[i]); }
  await page.check("#samejob"); await page.click("#check"); await page.waitForSelector("#offer:not(.hidden)");
}
async function betala(page, bas) {
  await page.fill("#email", "kund@example.test"); await page.check("#terms"); await page.check("#immediate"); await page.click("#pay");
  await page.waitForURL("https://checkout.stripe.test/**"); await page.click("#pay"); await page.waitForURL(bas + "/jamfor/**");
}

const ID = "o_" + "c".repeat(32), KEY = "K".repeat(32);
const json = (r, b, status = 200) => r.fulfill({ status, contentType: "application/json", body: JSON.stringify(b) });
const FK_CFG = {
  ok: true, enabled: true, accepting: true,
  check: {
    available: true, offer: { product: "Förkontroll av min offert", priceOre: 4900, currency: "SEK", vatPct: 25, retentionHours: 24 },
    offerCopy: { gets: ["Kontroll av EN egen offert"], getsNot: ["Ingen stämpel"], how: ["Ladda upp"] },
    consent: { version: "prov", draft: true, hash: "H".repeat(64), policy: "P", texts: { sameJob: "Offerten är min egen.", declaration: "Jag vill att förkontrollen börjar direkt." } },
    terms: { sections: [{ id: "saljare", title: "Säljare", text: "Syntetisk Säljare AB" }] }, dataCoverage: { text: "Täckning." },
  },
};
function fkRapport() {
  const extracted = { jobType: "malning", areaM2: 30, laborSumSek: 20000, materialSumSek: 4000, rotAmountSek: 10000, vatMode: "exkl", totalSumSek: 29000, totalVatBasis: "inkl", priceType: "ungefarligt", propertyType: "smahus", customerType: "privatperson", trades: [], hourlyRateSek: null, hours: null, travelSumSek: null };
  const offer = sanitizeOffer({ extracted, scope: [], facts: [], readability: { level: "bra" } });
  return buildCheckReport({ order: { id: ID }, offer, label: "Din offert", now: Date.UTC(2026, 9, 11), receipt: { orderNo: "CCCCCCCC", product: "Förkontroll av min offert", amountOre: 4900, currency: "SEK" } });
}

for (const [b, hj] of BREDDER) {
  test(`kontrast ${b} px: alla publicerade sidor`, async () => {
    const s = samlare(); const { ctx, page } = await sida(b, hj); const lista = sidor();
    assert.ok(lista.length >= 9, "för få sidor hittades: " + lista.join(" "));
    try { for (const u of lista) { await page.goto(h.base + u); await page.waitForTimeout(350); await s.kolla(page, u); } } finally { await ctx.close(); }
    s.klar();
  });

  test(`kontrast ${b} px: gratisgranskningens exempel och stängd gratispott`, async () => {
    const s = samlare(); const { ctx, page } = await sida(b, hj);
    try {
      await page.goto(h.base + "/"); await page.waitForTimeout(350); await page.click("#demo"); await page.waitForSelector(".gmo-card"); await s.kolla(page, "exemplet");
      await page.route(/\/health/, (r) => r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ ok: true, freeGate: { open: false, state: "utgangen" } }) }));
      await page.goto(h.base + "/"); await page.waitForTimeout(600); await s.kolla(page, "stängd pott");
    } finally { await ctx.close(); }
    s.klar();
  });

  test(`kontrast ${b} px: jämför – start, fel, kassa och köpt rapport`, async () => {
    const s = samlare(); const { ctx, page } = await sida(b, hj);
    try {
      await page.goto(h.base + "/jamfor/"); await page.waitForSelector("#s1:not(.hidden)"); await s.kolla(page, "jämför, start");
      await page.fill("#t0", OFFERTER[0]); await page.click("#check"); await s.kolla(page, "jämför, felruta");
      await tillKassan(page, h.base); await s.kolla(page, "jämför, kassa");
      await betala(page, h.base); await page.waitForSelector("#rep:not(.hidden)", { timeout: 30000 }); await s.kolla(page, "jämför, rapport");
    } finally { await ctx.close(); }
    s.klar();
  });

  test(`kontrast ${b} px: förkontroll – start, kassa och resultat`, async () => {
    const s = samlare(); const { ctx, page } = await sida(b, hj); const R = fkRapport(), st = { revision: 0, values: {}, saves: 0, exports: 0 };
    const vy = async () => ({ ok: true, revision: st.revision, saves: st.saves, exports: 0, limits: { saves: 12, exports: 12 }, values: st.values, outputs: await checkOutputs(R, st.revision ? st : null) });
    let levererad = false;
    try {
      await page.route("**/compare/config", (r) => json(r, FK_CFG));
      await page.route(/\/compare\/orders(\/.*)?$/, async (r) => {
        const q = r.request(), sub = new URL(q.url()).pathname.replace(/^.*\/compare\/orders/, "").replace("/" + ID, "");
        if (!levererad) return q.method() === "POST" && sub === "" ? json(r, { ok: true, orderId: ID, token: KEY }, 201) : sub === "/docs/0" ? json(r, { ok: true, doc: { pages: 1, bytes: 2048 } }) : json(r, { ok: false }, 404);
        if (sub === "") return json(r, { ok: true, order: { id: ID, kind: "check", status: "delivered", docCount: 1, progress: { extracted: 1, total: 1, synth: "skipped" } }, pollMs: 2000 });
        if (sub === "/report") return json(r, { ok: true, report: R });
        if (sub === "/check" && q.method() === "PUT") { const v = validateConfirmation(JSON.parse(q.postData()).values); if (v.error) return json(r, { ok: false, message: v.error }, 400); st.values = v.values; st.revision++; st.saves++; }
        return sub === "/check" ? json(r, await vy()) : json(r, { ok: false }, 404);
      });
      await page.goto(h.base + "/forkontroll/"); await page.waitForSelector("#s1:not(.hidden)"); await s.kolla(page, "förkontroll, start");
      await page.check("#samejob"); await page.fill("#t0", "Målning vardagsrum 30 m2, arbete 20000 kr, material 4000 kr."); await page.click("#go"); await page.waitForSelector("#s2:not(.hidden)");
      await page.check("#declaration"); await s.kolla(page, "förkontroll, kassa");
      levererad = true; await page.goto(h.base + "/jamfor/"); await page.evaluate(([id, token]) => localStorage.setItem("jamfor_order", JSON.stringify({ id, token })), [ID, KEY]);
      await page.reload(); await page.waitForSelector("#rep:not(.hidden) #ckform"); await s.kolla(page, "förkontroll, formulär");
      await page.selectOption("#ck-priceType", "fast"); await page.selectOption("#ck-rotMode", "villkorat"); await page.selectOption("#ck-cleaning", "ingar"); await page.selectOption("#ck-removal", "ingar");
      for (const [k, v] of Object.entries({ laborInclVat: "25000", materialInclVat: "5000", otherInclVat: "0", includes: "väggar", excludes: "tak", plannedStart: "2026-11-02", plannedEnd: "2026-11-06" })) await page.fill("#ck-" + k, v);
      await page.click("#cksave"); await page.waitForSelector("#ckrev"); await s.kolla(page, "förkontroll, tillägg");
    } finally { await ctx.close(); }
    s.klar();
  });
}

test("kontrast 390 px: misslyckad leverans och tjänst som inte svarar", async () => {
  const s = samlare(), h2 = await startHarness(); h2.ctl.failAnthropic = 30; const { ctx, page } = await sida(390, 844, h2.base);
  try {
    await tillKassan(page, h2.base); await betala(page, h2.base); await page.waitForSelector("text=kunde inte slutföras", { timeout: 60000 }); await s.kolla(page, "misslyckad leverans");
    const n = await ctx.newPage(); await n.route("**/compare/config", (r) => r.abort()); await n.goto(h2.base + "/jamfor/?ny=1"); await n.waitForTimeout(1200); await s.kolla(n, "tjänsten svarar inte");
  } finally { await ctx.close(); await h2.close(); }
  s.klar();
});
