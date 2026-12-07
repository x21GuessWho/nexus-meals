import { z } from 'zod';

const amount = z.number().finite().nonnegative().max(1_000_000);
const positiveAmount = amount.refine(value => value > 0, 'Must be greater than zero');
const identifier = z.string().min(1).max(100);
const dateKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
  const parsed = new Date(`${value}T12:00:00`);
  return !Number.isNaN(parsed.getTime()) && localDate(parsed) === value;
}, 'Invalid date');

export const macrosSchema = z.object({ calories: amount, protein: amount, carbs: amount, fat: amount });
export const foodSchema = z.object({
  id: identifier,
  name: z.string().trim().min(1).max(100),
  unit: z.enum(['g', 'ml']),
  category: z.enum(['Protein', 'Produce', 'Grains', 'Dairy', 'Cupboard']),
  per100: macrosSchema,
  ronPer100: amount,
  servingSize: positiveAmount.optional(),
  barcode: z.string().regex(/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/).optional(),
  source: z.object({
    kind: z.enum(['openfoodfacts', 'label']),
    url: z.string().url().max(500).optional(),
    reviewedAt: z.string().datetime(),
  }).optional(),
});
export const recipeSchema = z.object({
  id: identifier,
  name: z.string().trim().min(1).max(100),
  description: z.string().max(500),
  emoji: z.string().max(20),
  minutes: z.number().int().min(1).max(1440),
  servings: positiveAmount.max(100),
  ingredients: z.array(z.object({ foodId: identifier, quantity: positiveAmount })).min(1).max(100),
  steps: z.array(z.string().trim().min(1).max(2000)).min(1).max(50),
});
export const planSchema = z.object({
  id: identifier, date: dateKey, slot: z.enum(['Lunch', 'Dinner']), recipeId: identifier,
  servings: positiveAmount.max(100),
});
export const stateSchema = z.object({
  version: z.literal(1),
  foods: z.array(foodSchema).min(1).max(1000),
  recipes: z.array(recipeSchema).max(1000),
  plan: z.array(planSchema).max(5000),
  pantry: z.record(z.string(), amount),
  checked: z.array(z.string().max(150)).max(5000),
  logs: z.array(z.object({
    id: identifier, date: dateKey, name: z.string().max(100), sourceId: identifier.optional(),
    macros: macrosSchema,
    meal: z.enum(['Breakfast', 'Lunch', 'Dinner', 'Snack']).optional(),
    food: foodSchema.optional(),
    quantity: positiveAmount.optional(),
  })).max(20_000),
  targets: z.object({ calories: positiveAmount.max(20_000), protein: positiveAmount.max(1000) }),
}).superRefine((state, context) => {
  const foodIds = new Set(state.foods.map(food => food.id));
  const recipeIds = new Set(state.recipes.map(recipe => recipe.id));
  for (const [name, values] of Object.entries({ foods: state.foods, recipes: state.recipes, plan: state.plan, logs: state.logs })) {
    if (new Set(values.map(value => value.id)).size !== values.length) {
      context.addIssue({ code: 'custom', message: `Duplicate IDs in ${name}` });
    }
  }
  if (state.recipes.some(recipe => recipe.ingredients.some(item => !foodIds.has(item.foodId))) ||
      Object.keys(state.pantry).some(foodId => !foodIds.has(foodId)) ||
      state.plan.some(entry => !recipeIds.has(entry.recipeId))) {
    context.addIssue({ code: 'custom', message: 'A recipe, plan or pantry item refers to missing data' });
  }
  const slots = state.plan.map(entry => `${entry.date}:${entry.slot}`);
  if (new Set(slots).size !== slots.length) context.addIssue({ code: 'custom', message: 'Only one meal per time slot is supported' });
});

export type Macros = z.infer<typeof macrosSchema>;
export type Food = z.infer<typeof foodSchema>;
export type Recipe = z.infer<typeof recipeSchema>;
export type PlanEntry = z.infer<typeof planSchema>;
export type AppState = z.infer<typeof stateSchema>;
export type Slot = PlanEntry['slot'];

export function consumedQuantity(food: Food, quantity: number, unit: 'base' | 'large' | 'servings'): number {
  const result = quantity * (unit === 'servings' ? food.servingSize ?? NaN : unit === 'large' ? 1000 : 1);
  return positiveAmount.parse(result);
}

export function foodPortion(food: Food, quantity: number): Macros {
  foodSchema.parse(food);
  positiveAmount.parse(quantity);
  return macrosSchema.parse(Object.fromEntries(Object.entries(food.per100).map(([key, value]) => [key, value * quantity / 100])));
}

export function saveFoodLog(state: AppState, entry: AppState['logs'][number]): AppState {
  return stateSchema.parse({ ...state, foods: entry.food && !state.foods.some(food => food.id === entry.food!.id)
    ? [...state.foods, entry.food] : state.foods,
  logs: [...state.logs.filter(log => log.id !== entry.id), entry] });
}

export const emptyMacros = (): Macros => ({ calories: 0, protein: 0, carbs: 0, fat: 0 });
export function localDate(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function dateAfter(date: string, offset: number): string {
  const result = new Date(`${date}T12:00:00`);
  result.setDate(result.getDate() + offset);
  return localDate(result);
}
export function dateLabel(date: string, options: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric' }): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', options);
}
export function makeId(prefix = 'item'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
export function sumMacros(values: Macros[]): Macros {
  return values.reduce((sum, value) => ({
    calories: sum.calories + value.calories, protein: sum.protein + value.protein,
    carbs: sum.carbs + value.carbs, fat: sum.fat + value.fat,
  }), emptyMacros());
}
export function recipeMacros(recipe: Recipe, foods: Food[], servings = 1): Macros {
  return sumMacros(recipe.ingredients.map(item => {
    const food = foods.find(candidate => candidate.id === item.foodId);
    if (!food) throw new Error(`Missing ingredient: ${item.foodId}`);
    const ratio = item.quantity / 100 * servings / recipe.servings;
    return {
      calories: food.per100.calories * ratio, protein: food.per100.protein * ratio,
      carbs: food.per100.carbs * ratio, fat: food.per100.fat * ratio,
    };
  }));
}
export function plannedMacros(state: AppState, date: string): Macros {
  return sumMacros(state.plan.filter(entry => entry.date === date).map(entry =>
    recipeMacros(state.recipes.find(recipe => recipe.id === entry.recipeId)!, state.foods, entry.servings)));
}
export function loggedMacros(state: AppState, date: string): Macros {
  return sumMacros(state.logs.filter(entry => entry.date === date).map(entry => entry.macros));
}
export function shoppingList(state: AppState, startDate: string, days = 5) {
  const endDate = dateAfter(startDate, days - 1);
  const quantities = new Map<string, number>();
  for (const entry of state.plan.filter(item => item.date >= startDate && item.date <= endDate)) {
    const recipe = state.recipes.find(candidate => candidate.id === entry.recipeId)!;
    for (const item of recipe.ingredients) {
      quantities.set(item.foodId, (quantities.get(item.foodId) ?? 0) + item.quantity * entry.servings / recipe.servings);
    }
  }
  return [...quantities.entries()].map(([foodId, needed]) => {
    const food = state.foods.find(candidate => candidate.id === foodId)!;
    const owned = state.pantry[foodId] ?? 0;
    const missing = Math.max(0, needed - owned);
    const checkId = `${foodId}:${missing.toFixed(3)}`;
    return { food, needed, owned, missing, cost: missing / 100 * food.ronPer100, checkId, checked: state.checked.includes(checkId) };
  }).sort((first, second) => first.food.category.localeCompare(second.food.category) || first.food.name.localeCompare(second.food.name));
}
export function parseBackup(text: string): AppState {
  if (text.length > 10_000_000) throw new Error('Backup is too large');
  return stateSchema.parse(JSON.parse(text));
}
export function serializeState(state: AppState): string {
  return JSON.stringify(stateSchema.parse(state), null, 2);
}

export function replacePlannedMeal(state: AppState, next: PlanEntry, movingId?: string): AppState {
  const replaced = state.plan.filter(entry => entry.id === next.id || entry.id === movingId || (entry.date === next.date && entry.slot === next.slot));
  const replacedIds = new Set(replaced.map(entry => entry.id));
  return {
    ...state,
    plan: [...state.plan.filter(entry => !replacedIds.has(entry.id)), next],
    logs: state.logs.map(log => replacedIds.has(log.sourceId ?? '') ? { ...log, sourceId: undefined } : log),
  };
}

export function toggleMealLog(state: AppState, entry: PlanEntry): AppState {
  if (state.logs.some(log => log.sourceId === entry.id)) return { ...state, logs: state.logs.filter(log => log.sourceId !== entry.id) };
  const recipe = state.recipes.find(item => item.id === entry.recipeId)!;
  return { ...state, logs: [...state.logs, { id: makeId('log'), date: entry.date, name: recipe.name, sourceId: entry.id, macros: recipeMacros(recipe, state.foods, entry.servings) }] };
}
