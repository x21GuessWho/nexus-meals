import { Food } from './domain';

export type FoodDraft = {
  id?: string;
  name: string;
  unit: Food['unit'];
  category?: Food['category'];
  ronPer100?: string;
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
  barcode?: string;
  source?: Food['source'];
  warnings: string[];
};
export type RecognizedLine = { text: string; x: number; y: number; width: number; height: number };
const blankDraft = (): FoodDraft => ({ name: '', unit: 'g', calories: '', protein: '', carbs: '', fat: '', warnings: [] });

export function normalizeBarcode(raw: string): string | null {
  const code = raw.trim().replace(/[ -]/g, '');
  if (!/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/.test(code)) return null;
  let sum = 0;
  for (let index = code.length - 2, position = 0; index >= 0; index--, position++) {
    sum += Number(code[index]) * (position % 2 === 0 ? 3 : 1);
  }
  if ((10 - sum % 10) % 10 !== Number(code.at(-1))) return null;
  return code.length === 12 ? `0${code}` : code;
}

export function matchingFood(foods: Food[], barcode: string): Food | undefined {
  const code = normalizeBarcode(barcode);
  return code ? foods.find(food => food.barcode && normalizeBarcode(food.barcode) === code) : undefined;
}

export function draftFromFood(food: Food): FoodDraft {
  return { id: food.id, name: food.name, unit: food.unit, category: food.category, ronPer100: String(food.ronPer100), calories: String(food.per100.calories), protein: String(food.per100.protein),
    carbs: String(food.per100.carbs), fat: String(food.per100.fat), barcode: food.barcode, source: food.source,
    warnings: ['This product was found in your saved foods. Saving updates that food instead of creating a duplicate. Check the package in case it has changed.'] };
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
function numericField(value: unknown): string {
  if (typeof value !== 'number' && typeof value !== 'string') return '';
  if (typeof value === 'string' && !/^\d+(?:[.,]\d+)?$/.test(value.trim())) return '';
  const parsed = Number(typeof value === 'string' ? value.replace(',', '.') : value);
  return Number.isFinite(parsed) && parsed >= 0 && parsed <= 10_000 ? String(parsed) : '';
}

export function productToDraft(payload: unknown, barcode: string): FoodDraft {
  const response = record(payload);
  const product = record(response.product);
  if (response.status !== 1 || !Object.keys(product).length) throw new Error('Product not found. Try scanning the nutrition label or enter the food manually.');
  const nutrients = record(product.nutriments);
  const draft = blankDraft();
  const name = typeof product.product_name === 'string' ? product.product_name.trim() : '';
  const brand = typeof product.brands === 'string' ? product.brands.trim() : '';
  draft.name = [name, brand].filter(Boolean).join(' · ').slice(0, 100);
  draft.calories = numericField(nutrients['energy-kcal_100g']);
  if (!draft.calories) {
    const energy = numericField(nutrients['energy-kj_100g']);
    if (energy) draft.calories = String(Math.round(Number(energy) / 4.184 * 100) / 100);
  }
  draft.protein = numericField(nutrients.proteins_100g);
  draft.carbs = numericField(nutrients.carbohydrates_100g);
  draft.fat = numericField(nutrients.fat_100g);
  draft.barcode = normalizeBarcode(barcode) ?? undefined;
  draft.source = { kind: 'openfoodfacts', url: `https://world.openfoodfacts.org/product/${draft.barcode}`, reviewedAt: new Date().toISOString() };
  draft.warnings = ['Open Food Facts is community-maintained. Check every value against your package and explicitly choose grams or milliliters. Allergens are not checked by this app.'];
  if (['calories', 'protein', 'carbs', 'fat'].some(key => !draft[key as 'calories' | 'protein' | 'carbs' | 'fat'])) {
    draft.warnings.push('Some nutrition values are missing. They have been left blank, not replaced with zero.');
  }
  if (product.no_nutrition_data === 'on') {
    draft.calories = ''; draft.protein = ''; draft.carbs = ''; draft.fat = '';
    draft.warnings.push('The database marks this product as having no nutrition label. Enter all values yourself.');
  }
  return draft;
}

export async function lookupProduct(barcode: string, signal?: AbortSignal): Promise<FoodDraft> {
  const code = normalizeBarcode(barcode);
  if (!code) throw new Error('Enter a valid EAN/UPC food barcode, including its check digit.');
  const fields = 'code,product_name,brands,nutriments,no_nutrition_data';
  let response: Response;
  try {
    response = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=${fields}`, {
      signal,
      headers: { Accept: 'application/json', 'User-Agent': 'NexusMeals/0.2 (personal iOS test app)' },
    });
  } catch {
    if (signal?.aborted) throw new Error('Lookup canceled or timed out. Try again when you have a connection.');
    throw new Error('Could not reach Open Food Facts. Saved products still work offline; try a label scan or manual entry.');
  }
  if (response.status === 429) throw new Error('Open Food Facts is busy or rate-limited. Please wait a minute before trying again.');
  if (response.status === 404) throw new Error('Product not found. Try a label scan or enter the food manually.');
  if (!response.ok) throw new Error('Product lookup is temporarily unavailable. Try later or scan the label instead.');
  return productToDraft(await response.json(), code);
}

export function labelTextFromLines(lines: RecognizedLine[]): string {
  const rows: RecognizedLine[][] = [];
  for (const line of [...lines].sort((first, second) => second.y - first.y)) {
    const row = rows.find(candidate => Math.abs(candidate[0].y - line.y) < Math.min(candidate[0].height, line.height) * 0.5);
    if (row) row.push(line);
    else rows.push([line]);
  }
  return rows.map(row => row.sort((first, second) => first.x - second.x).map(line => line.text).join('  ')).join('\n');
}

export function parseNutritionLabel(text: string, barcode?: string): FoodDraft {
  const draft = blankDraft();
  draft.barcode = barcode ? normalizeBarcode(barcode) ?? undefined : undefined;
  draft.source = { kind: 'label', reviewedAt: new Date().toISOString() };
  draft.warnings = ['Text recognition can misread digits, units and columns. Compare every value with the original label before saving.'];
  const normalized = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const basis = normalized.match(/(?:per\s*|\/\s*)?100\s*(g|ml)\b/);
  if (!basis) {
    draft.warnings.push('No clear per-100g or per-100ml basis was found. Values were not filled. Do not enter per-serving values as per-100 values.');
    return draft;
  }
  draft.unit = basis[1] as Food['unit'];
  const headers = normalized.split('\n').filter(line => /100\s*(g|ml)\b|serving|portion|portie|portii/.test(line));
  if (headers.some(line => /serving|portion|portie|portii/.test(line)) || headers.some(line => (line.match(/\d+(?:[.,]\d+)?\s*(?:g|ml)\b/g) ?? []).length > 1)) {
    draft.warnings.push('This label may have multiple columns or per-serving values. Nothing was filled automatically; enter the per-100 column manually.');
    return draft;
  }
  const lines = normalized.split('\n').map(line => line.trim()).filter(Boolean);
  const labels: Record<'calories' | 'protein' | 'carbs' | 'fat', RegExp> = {
    calories: /\b(?:energy|calories|valoare energetica|energie)\b/,
    protein: /\b(?:proteins?|proteine)\b/,
    carbs: /\b(?:carbohydrates?|carbs|glucide|carbohidrati)\b/,
    fat: /\b(?:total fat|fat|fats|grasimi|lipide)\b/,
  };
  const nutrientLabel = /saturat|sugar|zahar|salt|sare|fibre|fiber|protein|proteine|carbohydrat|carb|glucide|grasimi|lipide|\bfat\b|energy|energetica|energie|calories/;
  for (const key of Object.keys(labels) as (keyof typeof labels)[]) {
    const candidates = lines.filter(line => labels[key].test(line) && !/saturat|of which|din care/.test(line));
    if (candidates.length !== 1) continue;
    const index = lines.indexOf(candidates[0]);
    let content = candidates[0];
    for (let offset = 1; offset <= 2 && lines[index + offset] && !nutrientLabel.test(lines[index + offset]); offset++) content += ` ${lines[index + offset]}`;
    if (/[<>≤≥]|[-−]\s*\d/.test(content)) continue;
    if (key === 'calories') {
      const kcal = [...content.matchAll(/(\d+(?:[.,]\d+)?)\s*kcal\b/g)];
      const kj = [...content.matchAll(/(\d+(?:[.,]\d+)?)\s*kj\b/g)];
      if (kcal.length === 1) draft.calories = numericField(kcal[0][1]);
      else if (kcal.length === 0 && kj.length === 1) draft.calories = String(Math.round(Number(kj[0][1].replace(',', '.')) / 4.184 * 100) / 100);
    } else {
      const amounts = [...content.matchAll(/(\d+(?:[.,]\d+)?)\s*g\b/g)];
      if (amounts.length === 1) draft[key] = numericField(amounts[0][1]);
    }
  }
  if (['calories', 'protein', 'carbs', 'fat'].some(key => !draft[key as 'calories' | 'protein' | 'carbs' | 'fat'])) {
    draft.warnings.push('Unclear or missing values were left blank. Fill them using the per-100 column on the package.');
  }
  return draft;
}
