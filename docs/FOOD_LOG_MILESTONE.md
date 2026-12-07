# Shared food logging — 10 November 2026

Today → Log Food uses the existing ScanFood camera, lookup adapter, OCR parser and FoodEditor nutrition review. Pantry retains the same scanner and its explicit pantry-quantity step. There is no second scanner, cloud account or paid AI service.

Logging supports barcode, label OCR, saved/recent search and manual nutrition. Unknown barcodes remain attached when choosing label/manual entry. Meal and date remain in the parent flow. Imported nutrition requires explicit confirmation; missing values remain invalid rather than becoming zero. A per-serving label requires its serving weight/volume and is normalized to the existing canonical per-100 basis. The amount preview supports g/kg, ml/litres and servings with known sizes; grams and millilitres are never interconverted without density.

Logs contain a food/nutrition snapshot, canonical consumed quantity, date and Breakfast/Lunch/Dinner/Snack. A stable submission ID and synchronous tap guard prevent repeated submission. Edits replace that ID; deletions remove its contribution. Today recomputes all four nutrients immediately. Logging adds the reviewed food to the saved catalog, never to pantry stock. Pantry changes remain explicit in Pantry.

Persistence uses the existing serialized SQLite state writes. New fields are optional additive extensions to version 1, so previous saves/backups load without destructive migration. New backups preserve snapshots and serving sizes. Do not restore new backups into older app versions, which may discard optional metadata.

## Verification and remaining checks

Focused automated tests cover portion calculations, unit/serving conversion, unknown nutrition rejection, idempotent submissions, edits/deletion, pantry isolation, invalid dates and persisted JSON round trips. Existing scanner tests cover Romanian/English labels, decimal commas, kcal/kJ and uncertain columns. JSON round-trip tests do not substitute for physical SQLite restart tests.

On the phone, test each entry method; log 37.5g, a volume and 2.5 servings; select yesterday/breakfast; edit/delete; double-tap Save; restart offline and verify history. Test an unknown barcode followed by OCR/manual review. Per-serving-only OCR remains conservative: enter values and serving size manually after reviewing text. Household measures and piece conversions are not inferred. Recent foods are ordered by recent log insertion; search shows at most 40 matches. Legacy recipe logs retain their existing undo/delete flow; direct food entries support portion editing.

## Wireless updates

Xcode supports installing/running on an already paired iPhone over the local network. Keep both devices on the same Wi-Fi and the iPhone unlocked with Developer Mode enabled, then select it as the run destination. If it does not appear, use Device Hub to inspect pairing/connectivity; a cable remains a fallback. This is a local development update, not internet/App Store distribution; free Personal Team expiry remains unchanged. Updating the same bundle ID preserves app data unless the app is deleted. Export a backup first. Wireless installation of this milestone has not yet been verified.

Verified on 10 November 2026: after the user disconnected USB, the paired phone remained available in Device Hub. Xcode rebuilt, installed and launched the updated Release app over Wi-Fi, reporting “Running NexusMeals” and native label-reader registration. No app deletion or new pairing was needed. Hands-on food-log and offline persistence acceptance checks remain pending.

Source: [Apple: run an app on a wireless device](https://help.apple.com/xcode/mac/current/en.lproj/dev3e2f4ee6d.html).
