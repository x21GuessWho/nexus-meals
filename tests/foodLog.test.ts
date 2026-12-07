import test from 'node:test';
import assert from 'node:assert/strict';
import { consumedQuantity, foodPortion, loggedMacros, parseBackup, saveFoodLog, serializeState } from '../src/domain';
import { createInitialState } from '../src/seed';

test('food portions scale every nutrient without intermediate rounding', () => {
  const food = createInitialState().foods[0];
  const result = foodPortion(food, 37.5);
  for (const key of ['calories', 'protein', 'carbs', 'fat'] as const) assert.ok(Math.abs(result[key] - food.per100[key] * 0.375) < 1e-10);
  assert.throws(() => foodPortion(food, 0));
  assert.throws(() => foodPortion(food, NaN));
  assert.throws(() => foodPortion({ ...food, per100: { ...food.per100, protein: undefined } } as never, 100));
});

test('servings and kilograms/litres convert only within the known measurement basis', () => {
  const food = { ...createInitialState().foods[0], servingSize: 30 };
  assert.equal(consumedQuantity(food, 2.5, 'servings'), 75);
  assert.equal(consumedQuantity(food, 0.25, 'large'), 250);
  assert.equal(consumedQuantity({ ...food, unit: 'ml' }, 0.5, 'large'), 500);
  assert.throws(() => consumedQuantity({ ...food, servingSize: undefined }, 1, 'servings'));
});

test('repeated submission is idempotent, edits replace, pantry stays unchanged', () => {
  const state = createInitialState();
  const food = state.foods[0];
  const entry = { id: 'test-log', date: '2026-11-10', meal: 'Breakfast' as const, name: food.name, food, quantity: 125, macros: foodPortion(food, 125) };
  const once = saveFoodLog(state, entry);
  const twice = saveFoodLog(once, entry);
  assert.equal(twice.logs.length, state.logs.length + 1);
  assert.deepEqual(twice.pantry, state.pantry);
  const edited = saveFoodLog(twice, { ...entry, quantity: 50, macros: foodPortion(food, 50) });
  assert.deepEqual(loggedMacros(edited, entry.date), foodPortion(food, 50));
  assert.deepEqual(parseBackup(serializeState(edited)), edited);
  const deleted = { ...edited, logs: edited.logs.filter(log => log.id !== entry.id) };
  assert.equal(loggedMacros(deleted, entry.date).calories, 0);
});

test('legacy data loads without losing logs and invalid dates cannot be logged', () => {
  const state = createInitialState();
  assert.deepEqual(parseBackup(serializeState(state)), state);
  const food = state.foods[0];
  assert.throws(() => saveFoodLog(state, { id: 'bad', date: '2026-02-30', name: food.name, food, quantity: 10, macros: foodPortion(food, 10) }));
});
