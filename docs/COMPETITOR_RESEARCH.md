# Nexus Meals: competitor research and proposed UX

**Research date:** 9 November 2026, Europe/Bucharest.

**Status:** Ready for review, not approved for implementation.

**Scope:** iPhone-first logging, recipes, nutrition, planning, pantry, shopping, cooking and offline use. No pricing survey, exhaustive feature inventory or speed benchmark.

## 1. Executive recommendation

Build an original **plan → shop → cook → log** loop, with a separate fast path for logging something unplanned:

- A unified food-entry sheet, informed by MacroFactor's method switching and MyFitnessPal's meal-context entry points.
- Explicit food provenance, serving basis and cooked yield, informed by Cronometer and Paprika 4.
- A connected recipe/planner/pantry/shopping workflow, informed by Paprika and Samsung Food.
- A calm, resumable cooking session, informed by Paprika's cook mode and Instant Connect's appliance-aware guidance.
- A stronger offline contract than these sources establish for most competitors: existing user data, calculations and on-device label recognition must not require a server or subscription check at launch.

Keep the original charcoal/forest-green direction and food-led imagery, but create our own layouts, controls, text and assets. Do not reproduce another app's screen or proprietary implementation.

**Review gate:** approve the navigation, data model, offline contract and first-test scope in sections 6–9 before resuming feature or installation work. Earlier prototype/scanning work already exists; it was paused, not removed or presented as a fresh implementation.

## 2. Method and evidence standard

| Label | Meaning | What it does not establish |
| --- | --- | --- |
| **O — Observed** | A public screen or page was directly inspected in this session. | Behavior inside an authenticated native app. |
| **D — Documented** | A first-party manual, help article or product page explicitly describes a workflow. | Independent execution, speed or reliability measurements. |
| **T — Technical evidence** | Tool output, our own source inspection, or an explicitly documented technical constraint. | An inferred competitor storage engine, API or algorithm. |
| **A — Assumption / unknown** | Plausible interpretation or a question not resolved within this focused pass. | A confirmed feature, absence of a feature or guarantee. |
| **R — Recommendation** | An original Nexus Meals design decision proposed for review. | An implemented feature or measured result. |

Public first-party material was prioritized. No competitor accounts were created, subscriptions started, private diaries accessed, purchases made or binaries decompiled. No competitor source code, images or other proprietary assets were copied into Nexus Meals. No private APIs, certificate interception, DRM bypass or device extraction were used.

**O1:** The public [Samsung Food meal-planner page](https://samsungfood.com/meal-planner/) was opened in a browser. It visibly presents dated meal groups, daily calorie totals, recipe links, search/create entry points and an add-to-shopping link. These are observations of its public demonstration, not proof that the signed-in iPhone app behaves identically. No account mutation or end-to-end shopping operation was performed.

**O2:** Paprika's public documentation distinguishes version 4 from version 3. Version 4 is used below; older version-3 behavior is not silently treated as current. [Paprika 4 guide](https://paprikaapp.com/help/v4/ios/)

**Limits:** There was no hands-on native-app comparison, barcode coverage test in Romanian supermarkets, airplane-mode test or accessibility audit. Publicly documented workflows are useful design evidence, but feature tiers, regional availability and app versions still need confirmation on a real device. Unknown means **not established**, not **unavailable**.

## 3. REA: what was used, and the boundary

**T:** REA `rea-agents` **6.8.0** was downloaded from its official npm package and run in an isolated temporary research directory. Its CLI help, `doctor` and `capabilities` were checked. This was a tooling assessment, **not REA verification of competitor behavior**.

The CLI runs on the bundled Node runtime. Its broad readiness audit reports unconfigured optional analysis engines and missing agent integration; that does not mean every CLI capability is unusable. No global Codex configuration was changed and no MCP integration was claimed complete. The temporary installation adds no Nexus Meals runtime dependency.

**D/T:** REA's browser inspection expects a supplied loopback Chrome DevTools connection. Its passive inspection can include accessibility text; script-source and storage collection are separate options. No dedicated compatible browser session was supplied, and no usual Chrome/Edge/Brave installation was found during the bounded check. The existing personal browser was not exposed to REA. [REA browser guide](https://rea.tools/guides/browser/)

**R:** Do not install decompilers or instrument commercial apps for this phase. Public workflows answer the present UX questions at lower cost and with less access. If a later review question genuinely needs runtime evidence, use a fresh test profile, a public or explicitly authorized test screen, a single bounded interaction, exact-origin scoping and accessibility-only inspection. Do not collect script sources, storage, tokens or private request bodies. Full integration would be a separate setup decision, not a prerequisite for this report. [REA setup](https://rea.tools/get-started/), [official package](https://www.npmjs.com/package/rea-agents)

## 4. Competitor findings

### 4.1 MyFitnessPal — meal-context logging

**D:** Its documented iPhone path starts from Today or a meal, opens barcode capture, then asks for meal/serving information before logging. Unsupported products can become custom foods. Barcode scanning is described as Premium, so the free download should not be mistaken for free access to every logging method. [Barcode workflow](https://support.myfitnesspal.com/hc/en-us/articles/360032624771-How-to-use-the-Barcode-Scanner)

**D:** Custom recipes support manual ingredients or web import, a declared number of servings and later ingredient review. [Recipe creation](https://support.myfitnesspal.com/hc/en-us/articles/15457546881805-What-is-included-in-the-free-version)

**D:** Premium+ links meal planning to groceries and diary logging. Its help page lists a limited set of purchase countries that does not include Romania; do not assume local availability. [Premium+ scope](https://support.myfitnesspal.com/hc/en-us/articles/34347930588557-Premium)

**D/A, offline:** An older official article says the remote food database is inaccessible offline while diary changes synchronize later. This supports a distinction between local edits and remote search, not a current comprehensive offline guarantee. [Offline help, updated 2019](https://support.myfitnesspal.com/hc/en-us/articles/360032622851-Can-I-access-MyFitnessPal-when-I-don-t-have-an-internet-connection)

**R:** Carry the chosen date/meal into capture and offer recent foods. Keep planning separate from confirmed consumption; avoid importing a paywall-first flow into our personal test app.

### 4.2 Cronometer — nutrition and portion precision

**D:** Barcode capture leads to a food listing with serving selection; manual barcode entry is available. Unknown products can enter a custom-food flow with package/label photos. The documented submission path can send a food for public curation, an important privacy distinction from a private local record. [Scan Food](https://support.cronometer.com/hc/en-us/articles/360020441392-Mobile-Scan-Food)

**D:** A recipe can record its actual cooked weight, enabling weight-based portions without treating water loss as lost calories or protein. [Cooked recipe weight](https://support.cronometer.com/hc/en-us/articles/4407646573588-Mobile-Set-a-Cooked-Recipe-Weight)

**D:** Custom foods can define additional servings anchored to weight. [Custom-food servings](https://support.cronometer.com/hc/en-us/articles/360018240312-Create-a-Custom-Food)

**A, offline:** Current comprehensive offline behavior was not established. Historical staff replies denied offline support, but are too old to certify the current app. User outage reports were not treated as implementation evidence. [Historical staff response, 2018](https://forums.cronometer.com/discussion/965/offline)

**R:** Make per-100 values, named servings and cooked batch weight distinct. Keep scanned foods private by default; any future public contribution needs a separate explicit action.

### 4.3 MacroFactor — one continuous logging workflow

**D:** Its unified logger lets users switch among search, barcode/label capture, quick entry and saved foods without discarding the current collection of items. Foods can be accumulated before one final logging action, with units and amounts editable. [Food-logging workflow](https://help.macrofactorapp.com/en/articles/215-how-to-log-food-in-macrofactor)

**D:** An unmatched barcode can lead into label scanning. Custom-food entry distinguishes the serving's name, quantity and weight, and supports different label layouts. [Custom-food creation](https://help.macrofactorapp.com/en/articles/5-create-and-add-a-custom-food)

**D, offline:** Its help explicitly describes limited offline operation, including historical/cached foods and editing, rather than a true offline-first product. A separate connectivity article warns that launch can sometimes need account/subscription validation. [Offline scope](https://help.macrofactorapp.com/en/articles/28-does-macrofactor-have-an-offline-mode), [launch/connectivity caveat](https://help.macrofactorapp.com/en/articles/116-troubleshoot-internet-connectivity)

**R:** Use one entry surface with a small pending-item tray and remembered portions. Do not copy its proprietary UI, coaching algorithms or vendor claims about being the fastest; no comparative timing was measured here.

### 4.4 Paprika 4 — the strongest kitchen-workflow comparator

**D:** Recipe viewing exposes scaling and conversion; adding a scaled recipe to groceries preserves that scale. [Recipe scaling](https://paprikaapp.com/help/v4/ios/viewingrecipes/)

**D:** Pantry quantities and expiry affect the grocery ingredient-selection screen. Notably, when amounts are missing or incomparable, the documented rule can still treat the ingredient as already on hand. [Grocery/pantry interaction](https://paprikaapp.com/help/v4/ios/groceries/)

**D:** Pantry barcode scanning is a Premium feature that fills product details for review. This is not the same as documenting a nutrition-diary barcode flow. [Pantry scanning](https://paprikaapp.com/help/v4/ios/pantry/)

**D:** Premium ingredient analysis uses USDA mappings, exposes unmatched ingredients and lets the user correct quantities or mappings. Results are described as estimates. [Nutrition analysis](https://paprikaapp.com/help/v4/ios/nutrition/)

**D:** Cook mode highlights the active instruction, keeps the display awake and supports step navigation; voice features have additional OS/language conditions. [Cook mode](https://paprikaapp.com/help/v4/ios/cookmode/)

**D/A, offline:** Paprika explicitly documents local/offline access for its Windows 3 product. That is useful historical/cross-platform evidence, not certification of every Paprika 4 iPhone feature, linked image or voice capability offline. Current iPhone behavior remains a device-test question. [Explicit Windows 3 offline statement](https://www.paprikaapp.com/windows/)

**R:** Keep scaling consistent across recipe, plan and groceries. Surface unknown stock instead of silently hiding a purchase. Treat ingredient matching as a reviewable estimate, not a nutrition authority.

### 4.5 Samsung Food — planning connected to shopping

**O:** Its public planner makes a dated plan and shopping handoff visible together; see O1.

**D:** The current planner help describes a direct recipe-opening path and says drag-and-drop was removed in favor of menus/long-press actions. This conflicts with older-looking marketing copy that still advertises drag-and-drop. Prefer the specific updated workflow; do not claim a verified iPhone gesture. [Planner changes](https://support.samsungfood.com/hc/en-us/articles/35375178365716-What-s-Changed-in-the-Samsung-Food-Meal-Planner)

**D:** Shopping-list creation allows ingredient review, serving adjustment and warnings about items already owned. Moving purchased items into the Food List is described as Food+. The same help warns that changing a shopping item's unit does not automatically convert its quantity. [Shopping and Food List](https://support.samsungfood.com/hc/en-us/articles/18369342052372-Getting-Started-with-Samsung-Food-Create-and-Manage-Shopping-Lists)

**D:** Some recipe instructions remain on the original creator's site rather than being stored as a complete native recipe. [Recipe-page behavior](https://support.samsungfood.com/hc/en-us/articles/18588916048276-Recipe-Page-101)

**A:** A complete current offline guarantee was not established. A visible saved recipe is not proof that its externally hosted directions are available offline. Barcode food-logging coverage was also not established in this pass.

**R:** Make the plan-to-shopping handoff obvious, keep the source link, and identify recipes whose directions or media have not been saved for offline use. Never relabel a quantity without conversion.

### 4.6 Instant Connect — appliance-aware beginner guidance

**D:** Official Instant Pot guidance supports adding connected or non-connected appliances and tailoring recipe discovery to the appliance. Saved recipes are associated with My Cookbook. Remote capabilities have model/safety restrictions; do not assume every cooker can be controlled. [Instant Pot app FAQ](https://instantpot.com/pages/frequently-asked-questions)

**D:** Fresco reports that recipe import and revised guided cooking are live in Instant Connect. This establishes a vendor-described capability, not observed import quality, nutrition precision or offline behavior. [Fresco guided-cooking announcement, May 2026](https://frescocooks.com/resources/introducing-recipe-import-and-a-new-guided-cooking-experience)

**A:** Full diary logging, barcode nutrition capture, quantitative pantry accounting and complete offline use were not established by the sources reviewed. Fresco platform capabilities are not automatically proof that each one is exposed in Instant Connect.

**R:** Ask for the appliance model, explain the current task, and retain sourced cooking instructions. Keep smart-appliance control outside our first test build. Ingredient scaling must never automatically scale pressure time, minimum liquid or safe fill limits.

## 5. Cross-product synthesis

These judgments summarize the evidence above, not a complete feature checklist or ranking.

| Concern | Strongest documented pattern | Nexus Meals response |
| --- | --- | --- |
| Fast logging | MacroFactor's continuous multi-method entry; MyFitnessPal's meal context | One entry sheet; context survives method changes; recent foods and portions |
| Unknown barcode | Cronometer/MacroFactor custom-food and label paths | Preserve barcode and intent; offer label or manual fallback without restarting |
| Serving precision | Cronometer's weight-linked servings and cooked yield | Separate food basis, batch yield and the amount actually eaten |
| Recipe scaling | Paprika's scale carried into groceries | One shared quantity engine for all views |
| Weekly planning | Samsung Food's direct recipe navigation and shopping handoff | Seven-day plan, Today first, visible move/copy actions |
| Pantry and shopping | Paprika's stock-aware selection; Samsung's purchased-item handoff | Show stock confidence and shortages; explicitly confirm purchase-to-pantry |
| Beginner cooking | Paprika's active-step view; Instant Connect's appliance context | Readable steps, ingredients in context, durable progress and sourced guidance |
| Offline | MacroFactor explicitly limits its offline promise; Paprika provides narrower platform evidence | Define and test our own independent offline contract rather than inheriting claims |

## 6. Proposed original Nexus Meals UX — R

### Navigation

Use **four bottom tabs: Today · Plan · Recipes · Kitchen**. Kitchen has **Shopping / Pantry** segments. Keep a consistent **Log food** action on Today and a direct Shopping shortcut when a list is active. Cooking is a focused session opened from a recipe or planned meal, not another permanent tab. Settings and backup live in the header.

This reduces the current five-tab footprint without burying shopping: Today → Shopping is still one tap. Preserve each tab's scroll position and any unfinished capture form.

### Key flows

1. **Log something eaten:** Today → Log food → Recent / Search / Scan / Manual. Each method adds to the same pending entry. Show date, meal and amount beside the final **Log** action. A saved food may reuse a last-used amount, visibly editable. New or corrected nutrition requires review; trusted saved foods do not require re-entering their whole label.
2. **Scan a new product:** barcode → local match, otherwise online lookup → review identity and per-100 basis → amount → Log or Save to pantry, according to the entry point. A miss offers label capture/manual entry with the barcode retained. Do not force a logging user through Pantry.
3. **Create a recipe:** ingredients → nutrition mappings → batch servings → steps → Save. Provide batch totals and per-serving values side by side. Unmatched ingredients produce an explicit incomplete estimate, never hidden zero nutrients. Cooked batch weight can be added later.
4. **Plan the week:** choose a day/meal → recipe → number eating and batch size → Save. Open a planned recipe directly. Provide visible Move, Copy and Replace actions; dragging can be an enhancement, never the only way. Default to seven days with an optional five-workday preset.
5. **Shop:** Plan → Review shopping. Group by aisle and show needed / available / to buy, with recipe provenance. Keep incompatible units separate. Check purchases, then confirm **Put away** with the actual quantities bought. Estimated RON totals must distinguish unknown prices from zero prices and exclude unsupported claims about live retailer prices.
6. **Cook:** open recipe → Start cooking. Show one readable instruction, relevant ingredient amounts, progress and named timers, with Next/Back and a return-to-overview action. Persist progress. On completion, separately offer inventory confirmation, leftovers and **Log my portion**—cooking a household batch is not eating that batch.

### Friction and visual targets

These are **proposed acceptance targets**, not measured competitor benchmarks:

- Repeat a saved food with the remembered amount in no more than three deliberate actions from Today; keep Undo available.
- Reach the scanner or active shopping list in at most two navigation actions, excluding permissions and data review.
- Never lose a meal/date selection when changing from barcode to label/manual input.
- Do not make price entry compulsory for scanning or logging. Unknown price is a first-class state.
- Use our own food photos or appropriately licensed images, restrained charcoal surfaces and green accents. Keep instructions legible with Dynamic Type, large touch targets and accessible text labels; decorative texture must not reduce contrast.
- Offer permission-denied, no-match, timeout and offline alternatives in the same flow. No dead-end scanner or mandatory AI connection.

## 7. Proposed architecture — R, not implementation

### Preserve a small local-first foundation

**T, our own project:** The current native store is one versioned JSON snapshot in SQLite; the web preview uses separate browser storage. The schema is version 1, the planner has Lunch/Dinner slots, and scan review currently enters through Pantry. These are source observations, not proof of a successful signed iPhone installation.

**R:** Retain React Native + Expo + TypeScript and the native SQLite snapshot for the first test drive. Add typed domain/repository boundaries and explicit migrations rather than introducing a backend or a large database rewrite now. Move to normalized tables later only if measured query, size or concurrency needs justify it. A release build must embed its app bundle; Expo Go is not the independent offline acceptance environment.

Suggested boundaries:

- **Feature screens:** Today/logger, Plan, Recipes, Kitchen, Cook session.
- **Pure domain:** nutrition, unit conversion, recipe scaling, shopping demand and inventory transitions.
- **Persistence:** validated versioned state, serialized atomic writes, migration, recovery and export/import.
- **Adapters:** camera barcode decoding, Apple Vision label OCR, public product lookup and optional later recipe import.

Capture returns a reviewed food to its caller using an explicit intent: **log**, **pantry** or **recipe ingredient**. The scanner does not own navigation or silently mutate all three domains.

### Data concepts to approve

| Concept | Required separation |
| --- | --- |
| Food + serving definition | Canonical per-100g/per-100ml basis; source/date; named servings with explicit conversion weights; missing nutrients remain unknown |
| Recipe version | Ingredient amounts for the full batch, declared servings, instruction/source version and completeness of nutrition mappings |
| Cook batch | Actual batch prepared, optional cooked weight and remaining portions; distinct from a reusable recipe |
| Planned meal | Intended date/slot and amount; references an existing batch/leftover or a new batch to cook |
| Food log | Actual consumed amount plus immutable nutrition snapshot; editing tomorrow's recipe does not rewrite yesterday |
| Pantry lot / inventory event | Stock quantity, unit, optional expiry, purchase/cooking/adjustment event and unique operation ID |
| Shopping demand | Derived outstanding ingredient needs, manual items and purchase state; traceable to the new batches that require them |
| Cook session | Recipe version, scaled batch, checked ingredients, step and timer end times; persists across interruptions |

### Calculation and state rules

- Ingredient nutrients = quantity ÷ 100 × the food's per-100 values; recipe totals sum mapped ingredients without intermediate rounding. Preserve supplied energy values rather than forcing all calories to equal a generic macro formula.
- Per-serving values divide by batch yield. If a completed batch weighs 1,200g, a 300g portion is one quarter of its recorded nutrients, regardless of its original raw weight. This is a portion model, not a claim about every nutrient's cooking retention.
- Grams and milliliters are not interchangeable without food-specific density. A named portion needs an explicit mass/volume conversion. Never change a unit label while keeping an incompatible quantity.
- Planning reserves/estimates; it does not consume stock or count food as eaten. Purchases and cooking create explicit, undoable inventory events. Unique event IDs prevent duplicate stock changes after retries.
- Cooking a batch used by several planned meals creates raw-ingredient demand once. Leftovers reference that batch. Logging a leftover does not consume the original ingredients again.
- Generate shopping demand from outstanding new batches, not every historic/logged meal. Subtract usable stock once across the selected horizon. Unknown quantities, incompatible units and expired stock need visible review, not silent exclusion.
- Apply purchase, cooking and log operations atomically at the repository boundary. Keep manual shopping items when the plan changes; invalidate only affected generated requirements.
- Introduce a migrated schema version before this structural model ships. Support existing backups and preserve old logs; reject unsupported future backups without overwriting current data.

## 8. Offline, privacy and integration contract — R

| Capability | Required without internet | Online exception |
| --- | --- | --- |
| Launch and local data | Cold-start, reopen, edit, save and calculate without an account/server check | Optional future sync must not gate launch |
| Food capture | Decode supported barcodes; match saved foods; manual entry | New remote product matches require internet |
| Nutrition labels | On-device OCR in the installed iPhone build, with review | No photo upload required; Expo Go may lack the native module |
| Recipes and planning | Saved text, ingredients, mappings and chosen local media | New imports and un-downloaded external directions/images |
| Shopping/pantry | Review, check, put away, adjust and undo | No live retailer availability or prices promised |
| Cooking | Saved instructions and resumable progress; timers based on persisted end times | Background alarms require separate notification permission and validation |

Label reading is not meal-photo calorie estimation and does not need generative AI. Preserve that distinction in both code and copy. Public product data is untrusted until reviewed; a reviewed value is still not a medical or allergen guarantee. Keep recipe attribution and local photos under user control. Any later shared database or public recipe distribution needs a separate licence/provenance check.

Do not build an Instant Connect account bridge or appliance control around undocumented endpoints. An optional later integration must use a documented, authorized interface. No competitor's backend or data corpus is required for the core app.

## 9. Priorities, validation and review decision

### After approval: first independent test drive

1. Resolve native build/signing and confirm a Release installation opens with the Mac off. Do not count JavaScript export as installation.
2. Complete the unified capture/review path and direct food logging, retaining the original entry intent.
3. Add weekly planning and the minimum recipe/batch/leftover model needed to avoid double-shopping and double-logging.
4. Deliver dependable shopping/pantry transactions and a basic resumable cooking session.

Defer automatic weekly optimization, nutrition coaching, cloud accounts, social feeds, retailer checkout, voice/AI assistants and smart-appliance control. They do not validate the central personal-use loop.

### Required scenario checks

- New barcode, saved barcode offline, incorrect match, unknown product, duplicate scan and denied camera.
- English/Romanian label, decimal comma, kcal/kJ, per-serving-only and dual-column labels; no silent conversion of missing fields to zero.
- Fractional portions, raw/dry/drained states, changed recipe yield and a weighed cooked batch.
- Two planned meals sharing one batch; partial pantry stock; incompatible units; changed plan after some purchases; repeated Put away/Undo.
- Cook completion without logging, logging a smaller personal portion and later logging leftovers.
- Force-close/resume during editing/cooking; airplane-mode cold start; restore an older backup; recover visibly from a failed write.

Use the same controlled tasks for any later competitor hands-on pass. Record OS/app version, free/paid tier, language, region, network state and precisely counted actions. Do not turn vendor screenshots or marketing claims into measured tap counts.

### Questions for approval

1. Approve **Today · Plan · Recipes · Kitchen**, with Shopping/Pantry inside Kitchen and quick access from Today?
2. Approve a seven-day planner, optional five-workday preset and separate **planned / cooked / eaten** states?
3. Approve explicit batch/leftover accounting and label review, even where it adds a confirmation step to uncertain data?
4. Approve the local-first, no-required-account/no-required-AI architecture and the deferred list above?

**Stop here:** no new feature implementation or installation changes are authorized by this report itself. Review and revise the proposal first.
