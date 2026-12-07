import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeBarcode, matchingFood, draftFromFood, productToDraft, labelTextFromLines, parseNutritionLabel, lookupProduct } from '../src/scanning';
import { createInitialState } from '../src/seed';
import { parseBackup, serializeState } from '../src/domain';

test('EAN/UPC codes are validated rather than interpreted as URLs', () => {
  assert.equal(normalizeBarcode('3017620422003'), '3017620422003');
  assert.equal(normalizeBarcode('036000291452'), '0036000291452');
  assert.equal(normalizeBarcode(' 3017-6204 22003 '), '3017620422003');
  for (const invalid of ['3017620422004', '', '1234567', 'https://example.com', '3017620422003?x=y']) assert.equal(normalizeBarcode(invalid), null);
});

test('previously saved barcodes match offline, including UPC/EAN equivalents', () => {
  const state = createInitialState();
  state.foods[0].barcode = '036000291452';
  assert.equal(matchingFood(state.foods, '0036000291452')?.id, state.foods[0].id);
  assert.equal(matchingFood(state.foods, '3017620422003'), undefined);
});

test('reviewing a saved scan preserves its category and price', () => {
  const food = createInitialState().foods[0];
  const draft = draftFromFood(food);
  assert.equal(draft.id, food.id);
  assert.equal(draft.category, food.category);
  assert.equal(draft.ronPer100, String(food.ronPer100));
});

test('label fallback keeps a valid barcode for future offline lookup', () => {
  const draft = parseNutritionLabel('Per 100 g\nEnergy 40 kcal\nFat 1 g\nProtein 4 g\nCarbohydrate 5 g', '3017620422003');
  assert.equal(draft.barcode, '3017620422003');
  assert.equal(parseNutritionLabel('Per 100 g', 'bad barcode').barcode, undefined);
});

test('negative OCR values are not silently turned into positive nutrition', () => {
  const draft = parseNutritionLabel('Per 100 g\nEnergy -40 kcal\nFat −1 g\nProtein 4 g\nCarbohydrate 5 g');
  assert.equal(draft.calories, '');
  assert.equal(draft.fat, '');
  assert.equal(draft.protein, '4');
});

test('Open Food Facts mapping uses per-100 fields, keeps actual zeros, and leaves missing data blank', () => {
  const draft = productToDraft({ status: 1, product: { product_name: 'Test milk', brands: 'Example', nutriments: {
    'energy-kcal_100g': 34, proteins_100g: '3.4', carbohydrates_100g: 5, fat_100g: 0,
    proteins_serving: 99,
  } } }, '3017620422003');
  assert.equal(draft.name, 'Test milk · Example');
  assert.equal(draft.protein, '3.4');
  assert.equal(draft.fat, '0');
  assert.equal(draft.source?.kind, 'openfoodfacts');
  const partial = productToDraft({ status: 1, product: { nutriments: { proteins_serving: 20 } } }, '3017620422003');
  assert.equal(partial.protein, '');
  assert.equal(partial.calories, '');
  assert.ok(partial.warnings.length > 1);
});

test('product mapping converts explicitly identified kJ but does not guess generic energy units', () => {
  const payload = { status: 1, product: { nutriments: { 'energy-kj_100g': 418.4 } } };
  assert.equal(productToDraft(payload, '3017620422003').calories, '100');
  assert.equal(productToDraft({ status: 1, product: { nutriments: { energy_100g: 418.4 } } }, '3017620422003').calories, '');
});

test('invalid, missing or unlabelled products do not become complete zero-calorie foods', () => {
  for (const payload of [null, {}, { status: 0 }, { status: 1, product: null }]) assert.throws(() => productToDraft(payload, '3017620422003'));
  const draft = productToDraft({ status: 1, product: { no_nutrition_data: 'on', nutriments: { proteins_100g: 8 } } }, '3017620422003');
  assert.equal(draft.protein, '');
  const invalid = productToDraft({ status: 1, product: { nutriments: { proteins_100g: -2, fat_100g: 'unknown', carbohydrates_100g: null } } }, '3017620422003');
  assert.equal(invalid.protein, '');
  assert.equal(invalid.fat, '');
  assert.equal(invalid.carbs, '');
});

test('single-column English labels parse only explicit per-100 nutrition', () => {
  const draft = parseNutritionLabel('Nutrition per 100 g\nEnergy 1046 kJ / 250 kcal\nFat 10 g\nof which saturates 2 g\nCarbohydrate 20 g\nof which sugars 7 g\nProtein 15 g\nSalt 1 g');
  assert.equal(draft.unit, 'g');
  assert.equal(draft.calories, '250');
  assert.equal(draft.fat, '10');
  assert.equal(draft.carbs, '20');
  assert.equal(draft.protein, '15');
});

test('Romanian labels, diacritics, decimal commas and milliliters are supported', () => {
  const draft = parseNutritionLabel('Valori nutriționale / 100 ml\nValoare energetică 146 kJ / 35 kcal\nGrăsimi 0,5 g\nGlucide 4,9 g\nProteine 3,4 g');
  assert.equal(draft.unit, 'ml');
  assert.equal(draft.calories, '35');
  assert.equal(draft.fat, '0.5');
  assert.equal(draft.carbs, '4.9');
  assert.equal(draft.protein, '3.4');
});

test('uncertain per-serving and multi-column labels are not silently misinterpreted', () => {
  for (const label of [
    'Per serving\nCalories 200 kcal\nFat 10 g\nCarbohydrate 20 g\nProtein 15 g',
    'Per 100 g | Per serving\nEnergy 200 kcal 100 kcal\nFat 10 g 5 g\nProtein 8 g 4 g',
    '100g 30g\nEnergy 200 kcal 60 kcal\nFat 10 g 3 g',
  ]) {
    const draft = parseNutritionLabel(label);
    assert.equal(draft.calories, '');
    assert.equal(draft.fat, '');
    assert.equal(draft.protein, '');
  }
});

test('less-than values and duplicated nutrient rows are left for manual review', () => {
  const draft = parseNutritionLabel('Per 100 g\nEnergy 40 kcal\nFat <0.5 g\nCarbohydrate 4 g\nProtein 5 g\nProtein 9 g');
  assert.equal(draft.fat, '');
  assert.equal(draft.protein, '');
  assert.equal(draft.carbs, '4');
});

test('split OCR text rows are joined spatially, left to right and top to bottom', () => {
  const text = labelTextFromLines([
    { text: '15 g', x: 0.7, y: 0.2, width: 0.1, height: 0.04 },
    { text: 'Per 100 g', x: 0.4, y: 0.8, width: 0.3, height: 0.04 },
    { text: 'Protein', x: 0.1, y: 0.2, width: 0.3, height: 0.04 },
  ]);
  assert.equal(text, 'Per 100 g\nProtein  15 g');
  assert.equal(parseNutritionLabel(text).protein, '15');
});

test('scan provenance survives backup while legacy foods remain compatible', () => {
  const state = createInitialState();
  const original = parseBackup(serializeState(state));
  assert.equal(original.foods[0].source, undefined);
  state.foods[0].barcode = '3017620422003';
  state.foods[0].source = { kind: 'openfoodfacts', url: 'https://world.openfoodfacts.org/product/3017620422003', reviewedAt: new Date().toISOString() };
  assert.deepEqual(parseBackup(serializeState(state)).foods[0].source, state.foods[0].source);
});

test('lookup rejects invalid barcode before making a request', async () => {
  await assert.rejects(lookupProduct('not a barcode'), /valid EAN/);
});
