# Nexus Meals · Test-drive edition

A real local-first Expo / React Native / TypeScript prototype. No account, backend, provider key or paid API is needed for its core features.

## Open it

### On this Mac

Double-click **Preview on Mac.command**. Keep its terminal window open. The launcher uses Node.js already bundled with Codex if a regular installation is not available. It does not change system tools. The browser preview saves to this browser only; it is not an installable offline web app.

### On your iPhone

1. Install [Expo Go](https://expo.dev/go) and connect your iPhone and Mac to the same Wi-Fi.
2. Double-click **Sign in to Expo.command** on the Mac and sign in yourself. Use the same free Expo account in Expo Go. The server does not warn if the CLI is signed out, but Expo Go on physical iOS checks the account.
3. Double-click **Start Nexus Meals.command** on the Mac. Scan the terminal QR code with your iPhone camera.
4. Keep the development server running while testing. If the network blocks the connection, troubleshoot the local network before enabling a tunnel.

This project uses SDK 58, matching Expo Go 58.0.5 listed in the [Romanian App Store](https://apps.apple.com/ro/app/expo-go/id982107779) when checked during setup. If Expo Go later upgrades, check its actual version before updating packages. This Mac now has Xcode 27.2, and its licence and first-run setup are complete.

**Standalone installation verified:** Version 0.2.0 was built in Release, signed with the approved free Personal Team, installed and launched on the connected iPhone on 9 November 2026. Xcode reports the app running and the native label reader registered. Its JavaScript is embedded, so it does not need Expo Go or the Mac's development server. Physical scanning and airplane-mode acceptance checks remain to be completed. See `INSTALL-IPHONE.md`.

## What works

- Refreshed Today screen: date navigation, calorie progress, protein/carbs/fat, direct scan/log/plan actions, meal-grouped diary and a separate meal plan. Installed and visually checked on the iPhone on 10 November 2026; Pantry navigation remains unchanged for later feedback.
- Today → Log Food: shared barcode/OCR review, saved/recent food search and manual entry; consumed-amount preview, four meal types, dates, edit/delete and offline diary history. See `docs/FOOD_LOG_MILESTONE.md` for conversion rules and test limitations.
- Today dashboard with separate planned and eaten nutrition; mark planned meals as eaten or undo them.
- Six editable starter recipes, ingredient-derived macros, serving scaling and step checklists.
- Create your own recipes and foods with per-100g or per-100ml nutrition.
- Camera barcode scanning, manual EAN/UPC entry and public Open Food Facts lookup with local saved-product matching.
- Private on-iPhone nutrition-label OCR, with editable text and mandatory value/basis review before saving. This requires the standalone build; Expo Go can test barcode capture but cannot load the custom label reader.
- A rolling five-day lunch/dinner planner; add, move, remove or replace meals.
- Pantry quantities; shopping automatically combines ingredients and subtracts stock once.
- Check shopping items, then explicitly move purchased quantities into the pantry.
- Illustrative RON cost estimates, editable for newly created foods.
- Editable calorie/protein targets and validated JSON backup/restore.
- SQLite on native devices and browser-local storage for the preview; no synchronization between them.

## A five-minute test drive

1. Today: mark lunch as eaten. Protein and calories should increase; undo should reverse it.
2. Recipes: open Golden chicken bowl, change servings, then edit or create a recipe.
3. Plan: add tomorrow's dinner, change its servings and swap its recipe.
4. Pantry: change rice to zero. Shop should now include any missing rice.
5. Shop: check one item and move it to the pantry. Its shortage should disappear.
6. Settings: change your targets and generate backup text. Copy it somewhere safe.
7. Close and reopen the app in the same device/browser. Your changes should remain.

## Data and limitations

- Starter nutrition and prices are illustrative, not verified product labels or current Romanian retailer prices. Extra seasonings and toppings are not counted unless included as ingredients.
- Quantities consistently use the food's listed raw, dry, drained or liquid state. No unit conversion from pieces or household measures is attempted.
- Shopping prices scale exact quantities, not supermarket pack sizes. Shopping includes planned meals in the five-day window, including already logged meals; it is not a remaining-meals inventory manager.
- Logging snapshots nutrition so future recipe edits cannot rewrite what you ate. Pantry stock does not decrease automatically when you eat. Update it explicitly.
- Starter targets are placeholders, not nutritional advice. The plan has only two daily meal slots and is not a complete diet prescription.
- Sample recipes are stovetop only. There are no invented Instant Pot pressure times, AI food-safety claims or generative-AI integration. Label recognition uses Apple Vision rather than a language model.
- Data survives ordinary app restarts, not app removal, cleared browser storage or a device failure. Export backups regularly. A save failure is shown visibly; unreadable stored data is not silently overwritten.
- Recipe step checklists are temporary; they reset when the recipe closes.
- No Apple Intelligence compatibility claims from the prior planning conversation are assumed verified.

## Development

With a regular Node.js LTS/npm installation:

```sh
npm ci
npm start
npm run web
npm run typecheck
npm test
npm run export:ios
npm run export:web
```

The project-local launchers also work with the existing Codex runtime. To invoke other tools with that runtime, put its `dependencies/node/bin` directory on your terminal PATH. Standard Node/npm installation can be added later; none was installed globally during setup.

## Next milestone

The shared food-log milestone was installed and launched wirelessly on the iPhone on 10 November 2026. TypeScript checking, all 30 automated tests and the iOS JavaScript export pass; these do not replace physical-camera or offline acceptance checks. Verify persistence, airplane mode, camera scanning, label OCR, background/resume, keyboard layout and safe areas using `INSTALL-IPHONE.md`.

Apple account login, certificate approvals and on-phone trust/Developer Mode prompts remain user-owned steps. The user has completed Xcode's licence/first-run setup; these agreements were not accepted on their behalf. A separate Git repository is initialized, with no commits made.

Existing Expo Go data does not automatically transfer into the standalone app. Export a backup before switching, then restore it into the installed app. A free Personal Team installation expires after seven days and needs rebuilding/reinstalling.

Further architecture/UX redesign and a future Apple Foundation Models integration remain outside this scanning-and-installation milestone.
