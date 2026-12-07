import { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { AppState, Food, consumedQuantity, foodPortion, localDate, makeId, saveFoodLog } from './domain';
import { FoodEditor, numberValue } from './dialogs';
import ScanFood from './ScanFood';
import { FoodDraft } from './scanning';
import { Button, Chip, ErrorText, Field, Sheet, styles } from './ui';

type Log = AppState['logs'][number];
export default function LogFood({ state, entry, defaultDate, defaultMeal, startScan, onClose, onSave, onDelete }: {
  state: AppState; entry?: Log; onClose: () => void; onSave: (entry: Log) => void; onDelete: (id: string) => void;
  defaultDate?: string; defaultMeal?: NonNullable<Log['meal']>; startScan?: boolean;
}) {
  const [stage, setStage] = useState<'choose' | 'scan' | 'review' | 'portion'>(entry?.food ? 'portion' : startScan ? 'scan' : 'choose');
  const [draft, setDraft] = useState<FoodDraft>();
  const [food, setFood] = useState<Food | undefined>(entry?.food);
  const [query, setQuery] = useState('');
  const [date, setDate] = useState(entry?.date ?? defaultDate ?? localDate());
  const [meal, setMeal] = useState<NonNullable<Log['meal']>>(entry?.meal ?? defaultMeal ?? 'Snack');
  const [quantity, setQuantity] = useState(String(entry?.quantity ?? 100));
  const [unit, setUnit] = useState<'base' | 'large' | 'servings'>('base');
  const [error, setError] = useState('');
  const submission = useRef(entry?.id ?? makeId('log'));
  const submitted = useRef(false);
  let consumed = NaN;
  let preview: ReturnType<typeof foodPortion> | undefined;
  try { if (food) { consumed = consumedQuantity(food, numberValue(quantity), unit); preview = foodPortion(food, consumed); } } catch {}
  if (stage === 'scan') return <ScanFood state={state} onClose={() => setStage('choose')} onReview={value => { setDraft(value); setStage('review'); }} />;
  if (stage === 'review') return <FoodEditor logging draft={draft} onClose={() => setStage('choose')} onSave={value => { setFood(value); setQuantity('100'); setUnit('base'); setStage('portion'); }} />;
  const recentIds = [...state.logs].reverse().flatMap(log => log.food ? [log.food.id] : []);
  const foods = [...state.foods].sort((first, second) => {
    const rank = (id: string) => recentIds.includes(id) ? recentIds.indexOf(id) : Infinity;
    return rank(first.id) - rank(second.id);
  }).filter(value => value.name.toLowerCase().includes(query.toLowerCase()));
  return <Sheet title={entry ? 'Edit food log' : 'Log Food'} onClose={onClose}>
    <Field label="Date (YYYY-MM-DD)" value={date} onChange={setDate} />
    <View style={styles.wrap}>{(['Breakfast', 'Lunch', 'Dinner', 'Snack'] as const).map(value => <Chip key={value} label={value} selected={meal === value} onPress={() => setMeal(value)} />)}</View>
    {stage === 'choose' ? <>
      <Button title="Scan barcode or nutrition label" onPress={() => setStage('scan')} />
      <Button secondary title="Enter food manually" onPress={() => { setDraft(undefined); setStage('review'); }} />
      <Field label="Search saved / recent foods" value={query} onChange={setQuery} />
      <Text style={styles.body}>Recent foods first · available offline</Text>
      {foods.slice(0, 40).map(value => <Button key={value.id} secondary title={value.name} onPress={() => { setFood(value); setStage('portion'); }} />)}
      <Text style={styles.heading}>Diary for {date}</Text>
      {state.logs.filter(log => log.date === date).map(log => <View key={log.id} style={styles.stack}>
        <Text style={styles.body}>{log.meal ?? 'Meal'} · {log.name} · {Math.round(log.macros.calories)} kcal</Text>
        {log.food && <Button secondary title="Edit entry" onPress={() => { submission.current = log.id; setFood(log.food); setQuantity(String(log.quantity ?? 100)); setMeal(log.meal ?? 'Snack'); setUnit('base'); setStage('portion'); }} />}
        <Button secondary title="Delete entry" onPress={() => onDelete(log.id)} />
      </View>)}
    </> : food && <>
      <Text style={styles.heading}>{food.name}</Text>
      <Text style={styles.body}>Per 100 {food.unit}: {food.per100.calories.toFixed(1)} kcal · P {food.per100.protein.toFixed(1)}g · C {food.per100.carbs.toFixed(1)}g · F {food.per100.fat.toFixed(1)}g</Text>
      <Field label="Amount actually consumed" numeric value={quantity} onChange={setQuantity} />
      <View style={styles.wrap}><Chip label={food.unit} selected={unit === 'base'} onPress={() => setUnit('base')} /><Chip label={food.unit === 'g' ? 'kg' : 'litres'} selected={unit === 'large'} onPress={() => setUnit('large')} />
        {food.servingSize && <Chip label={`Servings (${food.servingSize} ${food.unit} each)`} selected={unit === 'servings'} onPress={() => setUnit('servings')} />}</View>
      <Text style={styles.heading}>Contribution preview</Text>
      <Text style={styles.body}>{preview ? `${consumed} ${food.unit} → ${preview.calories.toFixed(1)} kcal · Protein ${preview.protein.toFixed(1)}g · Carbs ${preview.carbs.toFixed(1)}g · Fat ${preview.fat.toFixed(1)}g` : 'Enter a valid positive amount to see nutrition.'}</Text>
      <Text style={styles.body}>Logging saves a nutrition snapshot, without changing pantry stock.</Text>
      {!!error && <ErrorText message={error} />}
      <Button title="Save food log" disabled={!preview} onPress={() => {
        if (submitted.current || !preview) return;
        const next = { id: submission.current, date, meal, name: food.name, food, quantity: consumed, macros: preview };
        try { saveFoodLog(state, next); } catch { setError('Check the date and amount. Nothing was saved.'); return; }
        submitted.current = true;
        onSave(next);
      }} />
      <Button secondary title="Choose another food" onPress={() => setStage('choose')} />
      {entry && <Button secondary title="Delete this entry" onPress={() => onDelete(entry.id)} />}
    </>}
  </Sheet>;
}
