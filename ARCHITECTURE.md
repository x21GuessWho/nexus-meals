# Architecture

## Boundaries

- `src/domain.ts`: validated versioned state, calendar helpers, pure nutrition/shopping calculations and meal-log transitions.
- `src/seed.ts`: clearly labeled illustrative starter data, anchored to the first local launch date.
- `src/storage.ts`: one atomic SQLite snapshot row, WAL enabled. Native-only module loaded asynchronously so initialization failures can be reported.
- `src/storage.web.ts`: browser-local preview persistence selected by Metro's platform resolution.
- `src/useMeals.ts`: read before editing, serialized writes, latest-revision save status and retry. No seed reset on read failure.
- `src/ui.tsx`: shared dark green visual system and accessible controls.
- `src/dialogs.tsx`: recipe, food, planning, pantry, targets and backup forms.
- `src/MealsApp.tsx`: five navigation tabs and app-level interaction wiring.
- `src/scanning.ts`: EAN/UPC validation, saved-product matching, public product mapping and conservative English/Romanian per-100 label parsing. Missing or ambiguous nutrition is not filled with zero.
- `src/ScanFood.tsx`: permission-aware camera capture, lookup, label-photo/text entry and explicit food review; saved scans preserve their category and price.
- `src/labelRecognition.ios.ts` and `modules/nexus-label-reader`: optional native Expo module backed by Apple Vision, with bounded image decoding and app-local file access. Photos are not uploaded and temporary selected images are removed after reading.

## Data decisions

Foods hold one canonical unit (g or ml), nutrition and estimated RON price per 100 units. Recipe ingredient amounts are for the whole batch; batch servings determine per-serving nutrition. Meal entries specify the servings planned for one date/slot. Calculations retain full precision until display. Food diary records snapshot nutrition independently from the mutable plan.

Dates are device-local `YYYY-MM-DD` calendar strings. Date arithmetic uses local noon rather than UTC date truncation. Shopping aggregates an inclusive rolling five-day window, then subtracts pantry stock once. Checks include a shortage fingerprint to avoid retaining a check after a quantity change.

Backups use schema version 1 and validate types, bounds, dates, unique IDs, unique meal slots and food/recipe references. Unsupported versions and malformed backups are rejected before replacement. No migration is needed yet; future schema changes require an explicit migration.

## Deferred

No backend, account, payment or AI transport is implemented. A future AI adapter must report real availability and may return validated suggestions, but must not own nutrition arithmetic, make safety guarantees, or block core navigation. Provider secrets must never be embedded in a distributable app. Native Foundation Models support requires an actual native build and device availability checks, not Expo Go alone.

Barcode lookup is a separate public read-only network adapter to Open Food Facts, not an AI provider. Previously saved products remain usable offline. The on-device label module is unavailable in Expo Go and web previews; both expose an honest fallback rather than simulated OCR. A signed Release build with embedded JavaScript has been installed and launched on the actual iPhone, with native label-module registration observed. Physical-device camera, OCR accuracy and airplane-mode verification remain separate acceptance steps.
