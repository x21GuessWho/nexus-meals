import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dateAfter, localDate, loggedMacros, parseBackup, plannedMacros, recipeMacros, replacePlannedMeal, serializeState, shoppingList, stateSchema, toggleMealLog } from '../src/domain';
import { createInitialState } from '../src/seed';

const today = '2026-11-09';
function closeTo(actual: number, expected: number) { assert.ok(Math.abs(actual - expected) < 0.00001, `${actual} != ${expected}`); }

test('initial state is valid, deterministic and does not log planned food', () => {
  const state = createInitialState(today);
  assert.equal(state.recipes.length, 6);
  assert.equal(state.plan[0].date, today);
  assert.equal(loggedMacros(state, today).calories, 0);
  assert.ok(plannedMacros(state, today).protein > 0);
  assert.deepEqual(stateSchema.parse(state), state);
});

test('recipe nutrition uses batch yield and scales without rounding intermediate values', () => {
  const state = createInitialState(today);
  const recipe = state.recipes[0];
  const macros = recipeMacros(recipe, state.foods);
  closeTo(macros.protein, (450 * 0.225 + 150 * 0.07 + 300 * 0.028) / 2);
  closeTo(recipeMacros(recipe, state.foods, 2.5).calories, macros.calories * 2.5);
  assert.equal(recipeMacros(recipe, state.foods, 0).protein, 0);
});

test('shopping combines ingredients, scales servings and subtracts pantry exactly once', () => {
  const state = createInitialState(today);
  state.plan = [
    { id: 'first', date: today, slot: 'Lunch', recipeId: state.recipes[0].id, servings: 2 },
    { id: 'second', date: today, slot: 'Dinner', recipeId: state.recipes[0].id, servings: 1 },
  ];
  state.pantry = { chicken: 200, rice: 9999 };
  const items = shoppingList(state, today);
  assert.equal(items.find(item => item.food.id === 'chicken')!.missing, 475);
  assert.equal(items.find(item => item.food.id === 'rice')!.missing, 0);
  closeTo(items.find(item => item.food.id === 'chicken')!.cost, 475 / 100 * 3.5);
});

test('shopping uses the inclusive five-day horizon only', () => {
  const state = createInitialState(today);
  state.plan = [{ id: 'outside', date: dateAfter(today, 5), slot: 'Lunch', recipeId: state.recipes[0].id, servings: 1 }];
  assert.equal(shoppingList(state, today).length, 0);
  state.plan[0].date = dateAfter(today, 4);
  assert.ok(shoppingList(state, today).length > 0);
  state.plan[0].date = dateAfter(today, -1);
  assert.equal(shoppingList(state, today).length, 0);
});

test('shopping checks are invalidated when the required quantity changes', () => {
  const state = createInitialState(today);
  const item = shoppingList(state, today).find(item => item.food.id === 'chicken')!;
  state.checked = [item.checkId];
  assert.equal(shoppingList(state, today).find(item => item.food.id === 'chicken')!.checked, true);
  state.plan[0].servings = 2;
  assert.equal(shoppingList(state, today).find(item => item.food.id === 'chicken')!.checked, false);
});

test('meal logging toggles without duplicate logs and stores a nutrition snapshot', () => {
  const state = createInitialState(today);
  const logged = toggleMealLog(state, state.plan[0]);
  const protein = loggedMacros(logged, today).protein;
  assert.ok(protein > 0);
  logged.recipes[0] = { ...logged.recipes[0], servings: 20 };
  assert.equal(loggedMacros(logged, today).protein, protein);
  assert.equal(toggleMealLog(logged, state.plan[0]).logs.length, 0);
});

test('swapping a planned meal preserves previously eaten food without marking the replacement eaten', () => {
  const state = createInitialState(today);
  const logged = toggleMealLog(state, state.plan[0]);
  const swapped = replacePlannedMeal(logged, { ...state.plan[0], recipeId: 'tuna-pasta' });
  assert.equal(swapped.plan.length, state.plan.length);
  assert.equal(swapped.logs.length, 1);
  assert.equal(swapped.logs[0].sourceId, undefined);
  assert.equal(toggleMealLog(swapped, swapped.plan.find(entry => entry.id === state.plan[0].id)!).logs.length, 2);
  assert.ok(stateSchema.safeParse(swapped).success);
});

test('moving a meal onto an occupied slot leaves one meal per slot', () => {
  const state = createInitialState(today);
  const next = { ...state.plan[0], id: state.plan[1].id, slot: state.plan[1].slot };
  const moved = replacePlannedMeal(state, next, state.plan[0].id);
  assert.equal(moved.plan.filter(entry => entry.date === today).length, 1);
  assert.ok(stateSchema.safeParse(moved).success);
});

test('backup round-trips local data and rejects broken or unsupported data', () => {
  const state = createInitialState(today);
  assert.deepEqual(parseBackup(serializeState(state)), state);
  for (const invalid of ['{}', 'bad JSON', JSON.stringify({ ...state, version: 99 }), JSON.stringify({ ...state, targets: { calories: -5, protein: 150 } })]) {
    assert.throws(() => parseBackup(invalid));
  }
});

test('backup rejects missing ingredient references, duplicate IDs, duplicate slots and invalid dates', () => {
  const state = createInitialState(today);
  assert.throws(() => parseBackup(JSON.stringify({ ...state, foods: state.foods.slice(1) })));
  assert.throws(() => parseBackup(JSON.stringify({ ...state, recipes: [...state.recipes, state.recipes[0]] })));
  assert.throws(() => parseBackup(JSON.stringify({ ...state, plan: [...state.plan, { ...state.plan[0], id: 'duplicate-slot' }] })));
  assert.throws(() => parseBackup(JSON.stringify({ ...state, plan: [{ ...state.plan[0], date: '2026-02-30' }] })));
  assert.throws(() => parseBackup(JSON.stringify({ ...state, pantry: { unknown: 100 } })));
});

test('local dates survive month, year and daylight-saving boundaries', () => {
  assert.equal(localDate(new Date(2026, 10, 9, 0, 1)), today);
  assert.equal(dateAfter('2026-12-31', 1), '2027-01-01');
  assert.equal(dateAfter('2026-10-24', 2), '2026-10-26');
  assert.equal(dateAfter('2028-02-28', 1), '2028-02-29');
});
