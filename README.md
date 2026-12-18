# VariLink

Variation and change management for cost teams: one record from the first instruction to the approved variation, priced by the contract rules.
Built for the AAA Cost Code AI Challenge 2026.

**Live tool:** https://mahmoudahmedibrahim-debug.github.io/mahmoud-varilink/

## What is new in v2

**1. One shared record.** Everyone who opens the link works on the same projects. Open it on two computers, sign nothing, and you see the same packages, the same changes and the same figures; a change made in one browser appears in the other within about ten seconds, and the header shows whether you are on the shared record or working in this browser alone.

**Definitions used everywhere.** *Approved (committed)* is a variation that reached the project's final approval stage and carries an approved amount. *Uncommitted* is every change still in the cycle and not yet approved. The adjusted contract sum is the contract sum plus approved (committed) plus uncommitted, so a project's headline figure matches what it will cost if every change in the cycle is approved as it stands.

**2. A procedure cycle per project.** Not every contract runs DCR, then CR, then VO. At project creation you set the stage names and their order, and the app uses those names everywhere: the workflow, the statuses, the change log, the summary, the owner report and every export. Presets are offered (standard DCR/CR/VO, an owner-start VO/Cost Assessment/Negotiation/Approved, a no-DCR NOC cycle, a direct-instruction cycle) and the stage list can be typed freely.

**3. An owner report link.** From inside a project, copy the report link and send it to the project owner. It opens read-only with no login, has no route back into the app, and shows the procedure summary by stage, the contract sum, the approved (committed) variations, the uncommitted exposure still in the cycle, the adjusted contract sum (contract sum plus approved plus uncommitted), charts of the movement, the package table, the variation register, and the contract data and milestones. It downloads as a PDF (the whole report as it stands) and as an Excel extract of that project's variation register, and it prints.

## Company access code

The editor opens behind a company access code, asked once per browser: **AAA-VARILINK-MAE-2027**. Change it in `src/config.js` (`accessCode`) and rebuild.

This is a client-side gate: it keeps the projects list out of casual view, but the shared record itself is a public, unauthenticated document, so the code does not secure the data. Owner report links (`#r-...`) are deliberately not gated.

## Try it in two minutes
1. Open the link. Two fictional demo projects are loaded: **Palm Grove Residences** (DCR, CR, VO) and **Marina Walk Retail** (VO, Cost Assessment, Negotiation, Approved).
2. Open Palm Grove, then package PK-01, then change CE-PK01-003 (boundary wall relocated).
3. Check the omissions, additions, abortive work and risk allowance. Choose **Analyse** to link BOQ items, spec extracts and contract clauses.
4. Choose **Export CR form** to get the company CR format with live formulas.
5. Go back to the project and choose **Open owner report**, or **Copy owner report link** and open that link in another browser.
6. Open Marina Walk to see the same tool running a different cycle: the change log has VO, Cost Assessment, Negotiation and Approved columns, and nothing else.

No login. Use sample or anonymised data only.

## How the shared record works, and its limits

The app is a static site on GitHub Pages, so it has no server of its own. The shared record is a small hosted key-value endpoint (one JSON document), read and written directly from the browser:

- **Read:** every browser loads the record on start and re-reads it every ten seconds and whenever the window regains focus.
- **Write:** a save reads the record, replaces only the project that changed, and writes it back. Two people editing different projects do not overwrite each other; two people editing the same project at the same moment keep the later save. Every project carries the name of the last person who edited it.
- **Fallback:** if the endpoint cannot be reached, the app keeps working in the browser, says **Local only** in the header, and publishes to the shared record when the connection returns.

What it is not: there is no login and no per-user permission, so anyone with the link can read and edit the record, and the record is not a database with transactions. Attached files (PDFs, emails, drawings) stay in the browser that added them; their metadata is shared. For a competition demo on fictional data this is the honest trade: a real multi-user deployment needs an authenticated backend, which a static GitHub Pages site cannot provide.

The endpoint address and the polling interval live in `src/config.js`.

## How it works
| Part | File | Role |
|---|---|---|
| Shared record | `src/store.js` | Reads and writes the shared record, merges per project, polls, falls back to this browser |
| Configuration | `src/config.js` | Shared endpoint, polling interval, version |
| Calculation engine | `src/engine.js` | Quantity rules by contract type, rates, OH&P, risk allowance, abortive work, VO values, procedure cycle, logs |
| Smart reader | `src/reader.js` | Reads BOQs, CR forms, take-offs, cost reports, PDFs and Outlook emails; quality checks |
| App | `src/app.js` | Projects, packages, changes, analysis, cycle editor, AI routes, Excel exports |
| Owner report | `src/report.js` | Read-only report for a project, with charts |
| Tests | `test/` | Unit tests for the engine and reader, browser test of the full flow |

### Rules in code, AI as assistant
All amounts come from tested code, so results repeat and can be audited.
AI drafts the change BOQ, proposes take-off from drawings, reviews changes against contract clauses and reads scanned files.
Every AI line stays unverified until the user accepts it.

AI routes:
- **Free:** the tool prepares the request; paste it into any AI chat and paste the reply back.
- **API key:** one click inside the tool, a few cents per use.

### Quantity rules
- Lump sum and design and build: full replacement keeps BOQ quantities; partial changes use actual take-off.
- Re-measured: actual take-off.
- Omissions negative, additions positive, net is the sum.
- BOQ and pro-rata rates are all-in: no OH&P or risk on top. OH&P and risk apply only to new built-up rates.

## Build and test
```
npm install
npm test
npm run build
```
`npm run build` inlines `src/` into a single `index.html`, which is what GitHub Pages serves.
