import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { AppState, Food, PlanEntry, Recipe, Slot, dateAfter, dateLabel, foodSchema, makeId, parseBackup, planSchema, recipeMacros, recipeSchema, serializeState } from './domain';
import { Button, Card, Chip, ErrorText, Field, Sheet, colors, styles } from './ui';
import { FoodDraft } from './scanning';

export const numberValue = (text: string) => text.trim() ? Number(text.replace(',', '.')) : NaN;

export function RecipeDetails({ recipe, state, onClose, onEdit, onPlan }: {
  recipe: Recipe; state: AppState; onClose: () => void; onEdit: () => void; onPlan: () => void;
}) {
  const [servings, setServings] = useState(1);
  const [completed, setCompleted] = useState<number[]>([]);
  const macros = recipeMacros(recipe, state.foods, servings);
  return <Sheet title="From your recipe book" onClose={onClose}>
    <Text style={{ fontSize: 64 }}>{recipe.emoji}</Text><Text style={styles.title}>{recipe.name}</Text>
    <Text style={styles.body}>{recipe.description}</Text>
    <Text style={styles.eyebrow}>{recipe.minutes} MIN · {Math.round(macros.calories)} KCAL · {Math.round(macros.protein)}G PROTEIN</Text>
    <View style={[styles.row, { justifyContent: 'space-between' }]}>
      <Button secondary title="−" onPress={() => setServings(value => Math.max(0.5, value - 0.5))} />
      <Text style={styles.label}>{servings} {servings === 1 ? 'serving' : 'servings'}</Text>
      <Button secondary title="+" onPress={() => setServings(value => Math.min(100, value + 0.5))} />
    </View>
    <Card><Text style={styles.heading}>What goes in</Text>{recipe.ingredients.map((item, index) => {
      const food = state.foods.find(candidate => candidate.id === item.foodId)!;
      return <View key={`${item.foodId}-${index}`} style={[styles.row, { justifyContent: 'space-between' }]}>
        <Text style={[styles.body, { flex: 1 }]}>{food.name}</Text><Text style={styles.label}>{Math.round(item.quantity * servings / recipe.servings)} {food.unit}</Text>
      </View>;
    })}</Card>
    <Text style={styles.heading}>Let’s cook</Text>
    <Text style={styles.body}>Tap each step as you go. This checklist resets when you close the recipe.</Text>
    {recipe.steps.map((step, index) => <Button key={index} secondary title={`${completed.includes(index) ? '✓' : index + 1}. ${step}`}
      onPress={() => setCompleted(values => values.includes(index) ? values.filter(value => value !== index) : [...values, index])} />)}
    <Text style={styles.body}>Estimated nutrition: {Math.round(macros.carbs)}g carbs · {Math.round(macros.fat)}g fat. Quantities use raw/dry weights unless labeled otherwise. Check labels, allergens and official food-safety guidance. These are stovetop recipes, not pressure-cooker instructions.</Text>
    <Button title="Add to meal plan" icon="add" onPress={onPlan} /><Button secondary title="Edit recipe" icon="create-outline" onPress={onEdit} />
  </Sheet>;
}

export function RecipeEditor({ recipe, state, onClose, onSave }: {
  recipe?: Recipe; state: AppState; onClose: () => void; onSave: (recipe: Recipe) => void;
}) {
  const [name, setName] = useState(recipe?.name ?? '');
  const [description, setDescription] = useState(recipe?.description ?? '');
  const [servings, setServings] = useState(String(recipe?.servings ?? 2));
  const [minutes, setMinutes] = useState(String(recipe?.minutes ?? 30));
  const [steps, setSteps] = useState(recipe?.steps.join('\n') ?? '');
  const [ingredients, setIngredients] = useState((recipe?.ingredients ?? [{ foodId: state.foods[0].id, quantity: 100 }]).map(item => ({ ...item, quantity: String(item.quantity), key: makeId() })));
  const [error, setError] = useState('');
  function save() {
    const parsed = recipeSchema.safeParse({
      id: recipe?.id ?? makeId('recipe'), name, description, servings: numberValue(servings), minutes: numberValue(minutes), emoji: recipe?.emoji ?? '🍲',
      ingredients: ingredients.map(item => ({ foodId: item.foodId, quantity: numberValue(item.quantity) })),
      steps: steps.split('\n').map(step => step.trim()).filter(Boolean),
    });
    if (!parsed.success) { setError('Add a name, at least one ingredient, positive quantities and one cooking step. Servings must be 100 or less; time must be a whole number of minutes.'); return; }
    onSave(parsed.data);
  }
  return <Sheet title={recipe ? 'Edit recipe' : 'Your next favorite'} onClose={onClose}>
    <Field label="Recipe name" value={name} onChange={setName} /><Field label="Short description" value={description} onChange={setDescription} />
    <Field label="Batch servings" value={servings} onChange={setServings} numeric /><Field label="Time in minutes" value={minutes} onChange={setMinutes} numeric />
    <Text style={styles.heading}>Ingredients for the whole batch</Text>
    <Text style={styles.body}>Use grams or milliliters as shown. Add new foods from Pantry first.</Text>
    {ingredients.map((item, index) => <Card key={item.key}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>{state.foods.map(food =>
        <Chip key={food.id} label={food.name} selected={item.foodId === food.id} onPress={() => setIngredients(values => values.map(value => value.key === item.key ? { ...value, foodId: food.id } : value))} />)}</ScrollView>
      <Field label={`Ingredient ${index + 1} quantity (${state.foods.find(food => food.id === item.foodId)?.unit})`} value={item.quantity} numeric
        onChange={quantity => setIngredients(values => values.map(value => value.key === item.key ? { ...value, quantity } : value))} />
      <Button secondary title="Remove ingredient" onPress={() => setIngredients(values => values.filter(value => value.key !== item.key))} />
    </Card>)}
    <Button secondary title="Add ingredient" icon="add" onPress={() => setIngredients(values => [...values, { foodId: state.foods[0].id, quantity: '100', key: makeId() }])} />
    <Field label="Cooking steps (one per line)" value={steps} onChange={setSteps} multiline placeholder="Prepare the ingredients…" />
    {!!error && <ErrorText message={error} />}<Button title="Save recipe" icon="checkmark" onPress={save} />
  </Sheet>;
}

export function PlanEditor({ state, today, entry, recipeId, defaultDate, defaultSlot, onSave, onRemove, onClose }: {
  state: AppState; today: string; entry?: PlanEntry; recipeId?: string; defaultDate?: string; defaultSlot?: Slot;
  onSave: (entry: PlanEntry) => void; onRemove: (id: string) => void; onClose: () => void;
}) {
  const [date, setDate] = useState(entry?.date ?? defaultDate ?? today);
  const [slot, setSlot] = useState<Slot>(entry?.slot ?? defaultSlot ?? 'Lunch');
  const [selected, setSelected] = useState(entry?.recipeId ?? recipeId ?? state.recipes[0]?.id ?? '');
  const [servings, setServings] = useState(String(entry?.servings ?? 1));
  const [error, setError] = useState('');
  const existing = state.plan.find(item => item.date === date && item.slot === slot);
  function save() {
    const parsed = planSchema.safeParse({ id: existing?.id ?? entry?.id ?? makeId('plan'), date, slot, recipeId: selected, servings: numberValue(servings) });
    if (!parsed.success || !state.recipes.some(recipe => recipe.id === selected)) { setError('Choose a recipe and a serving count greater than zero (maximum 100).'); return; }
    onSave(parsed.data);
  }
  return <Sheet title={entry ? 'Make it yours' : 'Plan a good meal'} onClose={onClose}>
    <Text style={styles.label}>Day</Text><View style={styles.wrap}>{Array.from({ length: 5 }, (_, index) => dateAfter(today, index)).map(day =>
      <Chip key={day} label={dateLabel(day)} selected={date === day} onPress={() => setDate(day)} />)}</View>
    <View style={styles.row}>{(['Lunch', 'Dinner'] as Slot[]).map(value => <Chip key={value} label={value} selected={slot === value} onPress={() => setSlot(value)} />)}</View>
    <Field label="Servings for this meal" value={servings} onChange={setServings} numeric />
    <Text style={styles.label}>Choose a recipe</Text>{state.recipes.map(recipe => {
      const macros = recipeMacros(recipe, state.foods);
      return <Chip key={recipe.id} selected={recipe.id === selected} label={`${recipe.emoji} ${recipe.name} · ${Math.round(macros.protein)}g protein/serving`} onPress={() => setSelected(recipe.id)} />;
    })}
    {existing && <Text style={styles.body}>Saving replaces the {slot.toLowerCase()} currently planned for {dateLabel(date)}. Previously logged food stays in your diary.</Text>}
    {!!error && <ErrorText message={error} />}<Button title="Save meal" onPress={save} />
    {entry && <Button secondary title="Remove planned meal" onPress={() => onRemove(entry.id)} />}
  </Sheet>;
}

export function PantryEditor({ state, foodId, onSave, onClose, onNewFood }: {
  state: AppState; foodId?: string; onSave: (foodId: string, quantity: number) => void; onClose: () => void; onNewFood: () => void;
}) {
  const [selected, setSelected] = useState(foodId ?? state.foods[0].id);
  const [quantity, setQuantity] = useState(String(state.pantry[selected] ?? 0));
  const [error, setError] = useState('');
  const food = state.foods.find(item => item.id === selected)!;
  return <Sheet title="What’s in your kitchen?" onClose={onClose}>
    <Text style={styles.body}>Set the total you currently have, not the amount being added. Zero removes it from your pantry.</Text>
    <View style={styles.wrap}>{state.foods.map(item => <Chip key={item.id} label={item.name} selected={selected === item.id} onPress={() => {
      setSelected(item.id); setQuantity(String(state.pantry[item.id] ?? 0));
    }} />)}</View>
    <Field label={`Total ${food.name} (${food.unit})`} value={quantity} onChange={setQuantity} numeric />
    {!!error && <ErrorText message={error} />}<Button title="Save pantry amount" onPress={() => {
      const value = numberValue(quantity);
      if (!Number.isFinite(value) || value < 0 || value > 1_000_000) { setError('Enter a quantity between 0 and 1,000,000.'); return; }
      onSave(selected, value);
    }} /><Button title="Add a new food to the catalog" secondary icon="add" onPress={onNewFood} />
  </Sheet>;
}

export function FoodEditor({ onClose, onSave, draft, logging = false }: { onClose: () => void; onSave: (food: Food) => void; draft?: FoodDraft; logging?: boolean }) {
  const [name, setName] = useState(draft?.name ?? '');
  const [unit, setUnit] = useState<Food['unit']>(draft?.unit ?? 'g');
  const [category, setCategory] = useState<Food['category']>(draft?.category ?? 'Cupboard');
  const [values, setValues] = useState({ calories: draft?.calories ?? '', protein: draft?.protein ?? '', carbs: draft?.carbs ?? '', fat: draft?.fat ?? '', price: draft?.ronPer100 ?? '' });
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [basis, setBasis] = useState<'100' | 'serving'>('100');
  const [servingSize, setServingSize] = useState('');
  const changed = () => setConfirmed(false);
  return <Sheet title={draft ? 'Review scanned food' : 'Add a food'} onClose={onClose}>
    {draft && <Card><Text style={styles.label}>Check against the package</Text>{draft.warnings.map((warning, index) => <Text key={index} style={styles.body}>{warning}</Text>)}
      {draft.barcode && <Text style={styles.body}>Barcode: {draft.barcode}</Text>}
      {draft.source?.kind === 'openfoodfacts' && <Text style={styles.body}>Source: Open Food Facts · Open Database License. Imported values are not independently verified.</Text>}
    </Card>}
    <Field label="Food name (include raw, dry or drained)" value={name} onChange={value => { setName(value); changed(); }} />
    <View style={styles.row}>{(['g', 'ml'] as const).map(value => <Chip key={value} label={value === 'g' ? 'Grams' : 'Milliliters'} selected={unit === value} onPress={() => { setUnit(value); changed(); }} />)}</View>
    <View style={styles.row}><Chip label={`Per 100 ${unit}`} selected={basis === '100'} onPress={() => { setBasis('100'); changed(); }} /><Chip label="Per serving" selected={basis === 'serving'} onPress={() => { setBasis('serving'); changed(); }} /></View>
    {basis === 'serving' && <Field label={`One serving (${unit}) — required for conversion`} numeric value={servingSize} onChange={value => { setServingSize(value); changed(); }} />}
    <Text style={styles.body}>Nutrition below is {basis === '100' ? `per 100 ${unit}` : 'per serving'}. Energy must be kcal (kJ ÷ 4.184). Price is always per 100 units.</Text>
    {(['calories', 'protein', 'carbs', 'fat', 'price'] as const).map(key => <Field key={key} label={`${key === 'price' ? 'Estimated RON' : key === 'calories' ? 'Energy (kcal)' : `${key} (g)`} ${key === 'price' || basis === '100' ? `per 100 ${unit}` : 'per serving'}`}
      numeric value={values[key]} onChange={value => { setValues(current => ({ ...current, [key]: value })); changed(); }} />)}
    <View style={styles.wrap}>{(['Protein', 'Produce', 'Grains', 'Dairy', 'Cupboard'] as const).map(value => <Chip key={value} label={value} selected={category === value} onPress={() => setCategory(value)} />)}</View>
    {(draft || logging) && <Button secondary={!confirmed} title={confirmed ? '✓ Nutrition and measurement basis checked' : 'Confirm: I checked nutrition and its measurement basis'} onPress={() => setConfirmed(value => !value)} />}
    {!!error && <ErrorText message={error} />}<Button title={logging ? 'Continue to consumed amount' : 'Save food'} disabled={!!(draft || logging) && !confirmed} onPress={() => {
      const size = basis === 'serving' ? numberValue(servingSize) : 100;
      if (!Number.isFinite(size) || size <= 0) { setError('Enter the weight or volume of one serving.'); return; }
      const parsed = foodSchema.safeParse({ id: draft?.id ?? makeId('food'), name, unit, category, ronPer100: logging && !values.price.trim() ? 0 : numberValue(values.price), barcode: draft?.barcode,
        servingSize: basis === 'serving' ? size : undefined,
        source: draft?.source ? { ...draft.source, reviewedAt: new Date().toISOString() } : undefined,
        per100: Object.fromEntries((['calories', 'protein', 'carbs', 'fat'] as const).map(key => [key, numberValue(values[key]) * 100 / size])) });
      if (!parsed.success) { setError('Enter a food name and a valid non-negative number in every field. Use 0 when appropriate.'); return; }
      onSave(parsed.data);
    }} />
  </Sheet>;
}

export function Settings({ state, onClose, onSave, onBackup }: { state: AppState; onClose: () => void; onSave: (targets: AppState['targets']) => void; onBackup: () => void }) {
  const [calories, setCalories] = useState(String(state.targets.calories));
  const [protein, setProtein] = useState(String(state.targets.protein));
  const [error, setError] = useState('');
  return <Sheet title="Your Nexus Meals" onClose={onClose}>
    <Text style={styles.heading}>Personal targets</Text><Text style={styles.body}>The starter targets are editable placeholders, not dietary advice.</Text>
    <Field label="Daily calories (kcal)" value={calories} onChange={setCalories} numeric /><Field label="Daily protein (g)" value={protein} onChange={setProtein} numeric />
    {!!error && <ErrorText message={error} />}<Button title="Save targets" onPress={() => {
      const targets = { calories: numberValue(calories), protein: numberValue(protein) };
      if (!Number.isFinite(targets.calories) || targets.calories <= 0 || targets.calories > 20_000 || !Number.isFinite(targets.protein) || targets.protein <= 0 || targets.protein > 1000) {
        setError('Enter positive targets: up to 20,000 kcal and 1,000g protein.'); return;
      }
      onSave(targets);
    }} />
    <View style={styles.divider} /><Text style={styles.heading}>Local by design</Text>
    <Text style={styles.body}>Your meals stay on this device. There is no account, cloud sync, paid API or AI dependency. Barcode lookups send the barcode to Open Food Facts; label photos are read on your iPhone, not uploaded. Saved foods and nutrition work offline. The browser preview has separate storage.</Text>
    <Button secondary icon="download-outline" title="Backup & restore" onPress={onBackup} />
    <Text style={styles.heading}>Scanning & sources</Text><Text style={styles.body}>Use Pantry → Scan a food for EAN/UPC product lookup and label reading. Label photos require the installed iPhone build, not Expo Go. Open Food Facts is community-maintained data under the Open Database License (openfoodfacts.org/terms-of-use). Review labels, units and all values before saving. No allergen validation is provided. Apple conversational AI is not implemented.</Text>
    <Text style={styles.body}>Sample nutrition and RON prices are illustrative estimates, not live store prices or verified label data. Two meals are not intended as a complete daily diet. Edit targets and recipes for your needs.</Text>
  </Sheet>;
}

export function Backup({ state, onClose, onRestore }: { state: AppState; onClose: () => void; onRestore: (state: AppState) => void }) {
  const [text, setText] = useState('');
  const [pending, setPending] = useState<AppState | null>(null);
  const [error, setError] = useState('');
  return <Sheet title="Backup & restore" onClose={onClose}>
    <Text style={styles.body}>Generate a backup, then select all and copy the text into a file or note you control. To restore, paste a backup below. Backups include all of your local app data.</Text>
    <Button secondary title="Generate backup text" onPress={() => { setText(serializeState(state)); setPending(null); setError(''); }} />
    <Field label="Backup JSON" value={text} onChange={value => { setText(value); setPending(null); }} multiline />
    {!!error && <ErrorText message={error} />}
    <Button secondary title="Validate backup for restore" onPress={() => {
      try { setPending(parseBackup(text)); setError(''); } catch { setPending(null); setError('Invalid or unsupported backup. Nothing has been changed.'); }
    }} />
    {pending && <Card><Text style={styles.label}>Replace all current data?</Text><Text style={styles.body}>This backup contains {pending.recipes.length} recipes and {pending.plan.length} planned meals. Export your current data first if you want to keep it.</Text>
      <Button title="Confirm: replace current data" onPress={() => onRestore(pending)} /></Card>}
  </Sheet>;
}
