# Granska min offert – granskaminoffert.se

Ladda upp, fota eller klistra in en hantverkaroffert och få en tydlig genomgång: timmar, summering, moms, ROT 2027, otydliga villkor och ett färdigt mejl att skicka innan du skriver på. Gratis för en offert, inget konto.

- **Frontend (GitHub Pages, `CNAME` `granskaminoffert.se`):**
  - Appingångar: `index.html` (gratisgranskning + snabbkoll), `jamfor/index.html` (jämför 2–4 offerter, 49 kr), `forkontroll/index.html` (`noindex`, 49 kr).
  - Guider och kalkylatorer: `timpris-hantverkare/`, `rot-avdrag/`, `vanliga-fel-i-hantverkaroffert/`, `checklista-hantverkaroffert/`, `sa-granskar-vi-priser/`, `faq/`, `foretagsuppgifter/`.
  - Klientkod & stil: `assets/gmo.css`, `assets/gmo-help.css`, `assets/gmo-core.js`, `assets/gmo-free.js`, `assets/gmo-pay.js`, `assets/gmo-app.js`, `assets/gmo-quick.js`, `assets/gmo-help.js`.
  - Versionsmarkör: `<meta name="app-version" content="gmo-vNN">`.
- **Backend:** `worker/` – delad Cloudflare Worker `granskaminoffert-api` (hanterar även Materialräknarens kontodel). **VIKTIGT (beslut 2026-11-09):** `granskaminoffert-api` publiceras **enbart** av Materialräknarens Släppare från Materialräknarens kodspår — kör aldrig separat `wrangler deploy` härifrån.
- **Prislager:** `worker/src/reference.json` (referensdata, versionerad), `worker/src/rules.js` (deterministiska regler). Metodsida: `sa-granskar-vi-priser/index.html`.
- **Ej publicerat på GitHub Pages:** `worker/`, `prototyp/`, `tests/`, `scripts/`, `KICKOFF.md`, `README.md`, `CHANGELOG.md` (se `_config.yml`).

## Släppa (endast frontend)
Frontend: committa på `main` och släpp via Ståhle Digitals godkända släppväg. Pages bygger på någon minut; verifiera att `app-version` på live matchar.

## FAQ och instruktionsfilmer
`/faq/` innehåller statiska svar och fem publicerade instruktionsfilmer. `assets/gmo-help.js` laddar YouTube-spelaren först efter uttryckligt knapptryck; bilderna ligger lokalt i `assets/faq/`.

## Test
- Worker-tester: `cd worker && node --test test/*.test.mjs` (inget nätverk, ingen API-nyckel).
- UI-prov (D19): `node --test --test-concurrency=1 tests/ui/<fil>.test.mjs` mot lokal Worker via `worker/dev/compare_harness.mjs` (Playwright + Chromium; modell och Stripe är attrapper).

## Ändringslogg
Se `CHANGELOG.md`.
