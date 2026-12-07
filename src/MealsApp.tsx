import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppState, PlanEntry, Recipe, Slot, dateAfter, dateLabel, localDate, loggedMacros, plannedMacros, recipeMacros, replacePlannedMeal, shoppingList, toggleMealLog } from './domain';
import { Backup, FoodEditor, PantryEditor, PlanEditor, RecipeDetails, RecipeEditor, Settings } from './dialogs';
import { Button, Card, Empty, ErrorText, Heading, Icon, IconName, colors, styles } from './ui';
import { useMeals } from './useMeals';
import ScanFood from './ScanFood';
import LogFood from './LogFood';
import TodayScreen from './TodayScreen';
import { saveFoodLog } from './domain';
import { FoodDraft } from './scanning';

type Tab = 'Today' | 'Recipes' | 'Plan' | 'Pantry' | 'Shop';
type Dialog = { kind: 'recipe'; id: string } | { kind: 'edit'; id?: string } |
  { kind: 'plan'; entry?: PlanEntry; recipeId?: string; date?: string; slot?: Slot } |
  { kind: 'pantry'; foodId?: string } | { kind: 'food'; draft?: FoodDraft } | { kind: 'scan' } | { kind: 'log'; entry?: AppState['logs'][number]; date?: string; meal?: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'; scan?: boolean } | { kind: 'settings' } | { kind: 'backup' };
const tabs: { name: Tab; icon: IconName }[] = [
  { name: 'Today', icon: 'grid-outline' }, { name: 'Recipes', icon: 'restaurant-outline' },
  { name: 'Plan', icon: 'calendar-outline' }, { name: 'Pantry', icon: 'cube-outline' }, { name: 'Shop', icon: 'bag-handle-outline' },
];


function RecipeCard({ recipe, state, onOpen }: { recipe: Recipe; state: AppState; onOpen: () => void }) {
  const macros = recipeMacros(recipe, state.foods);
  return <Pressable accessibilityRole="button" accessibilityLabel={`Open ${recipe.name}`} onPress={onOpen} style={({ pressed }) => [appStyles.recipeCard, { opacity: pressed ? 0.75 : 1 }]}>
    <LinearGradient colors={recipe.emoji === '🌶️' ? ['#4C352C', '#282720'] : ['#334634', '#202A22']} style={appStyles.recipeArt}>
      <View style={appStyles.plate}><Text style={{ fontSize: 55 }}>{recipe.emoji}</Text></View>
      <View style={appStyles.timeBadge}><Icon name="time-outline" size={13} /><Text style={{ color: colors.text, fontSize: 11 }}>{recipe.minutes} min</Text></View>
    </LinearGradient>
    <View style={{ padding: 18, gap: 8 }}><Text style={[styles.heading, { fontSize: 18 }]}>{recipe.name}</Text>
      <Text style={styles.body} numberOfLines={2}>{recipe.description}</Text>
      <Text style={{ color: colors.green, fontSize: 12, fontWeight: '600' }}>{Math.round(macros.protein)}g protein  ·  {Math.round(macros.calories)} kcal / serving</Text>
    </View>
  </Pressable>;
}

export default function MealsApp() {
  const { state, update, error, saving, retry } = useMeals();
  const [tab, setTab] = useState<Tab>('Today');
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [search, setSearch] = useState('');
  const [today, setToday] = useState(localDate());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const viewDate = selectedDate ?? today;
  const setViewDate = (date: string) => setSelectedDate(date === today ? null : date);
  const { width } = useWindowDimensions();
  const wide = width > 760;
  useEffect(() => {
    const timer = setInterval(() => setToday(localDate()), 30_000);
    return () => clearInterval(timer);
  }, []);
  const close = () => setDialog(null);
  const change = (transform: (current: AppState) => AppState) => update(current => current ? transform(current) : current);

  if (!state) return <SafeAreaView style={appStyles.loading}>
    <Icon name="leaf" color={colors.green} size={40} /><Text style={styles.heading}>Nexus Meals</Text>
    {error ? <><ErrorText message={error} /><Button title="Try opening again" onPress={retry} /></> : <ActivityIndicator color={colors.green} />}
  </SafeAreaView>;

  const shopping = shoppingList(state, today);
  const missing = shopping.filter(item => item.missing > 0);
  const checked = missing.filter(item => item.checked);
  const cost = missing.reduce((total, item) => total + item.cost, 0);
  const selectedRecipe = dialog && 'id' in dialog ? state.recipes.find(recipe => recipe.id === dialog.id) : undefined;

  function mealCard(entry: PlanEntry, showLog = false) {
    const recipe = state!.recipes.find(item => item.id === entry.recipeId)!;
    const macros = recipeMacros(recipe, state!.foods, entry.servings);
    const eaten = state!.logs.some(log => log.sourceId === entry.id);
    return <Card key={entry.id}>
      <View style={[styles.row, { alignItems: 'flex-start' }]}>
        <Text style={{ fontSize: 36 }}>{recipe.emoji}</Text>
        <View style={{ flex: 1, gap: 8 }}><Text style={styles.eyebrow}>{entry.slot.toUpperCase()} · {entry.servings} {entry.servings === 1 ? 'SERVING' : 'SERVINGS'}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={`Open ${recipe.name}`} onPress={() => setDialog({ kind: 'recipe', id: recipe.id })}><Text style={[styles.heading, { fontSize: 18 }]}>{recipe.name}</Text></Pressable>
          <Text style={styles.body}>{Math.round(macros.calories)} kcal · {Math.round(macros.protein)}g protein</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={`Change ${entry.slot.toLowerCase()} on ${dateLabel(entry.date)}`} style={styles.iconButton} onPress={() => setDialog({ kind: 'plan', entry })}><Icon name="swap-horizontal" size={19} /></Pressable>
      </View>
      {showLog && <Button secondary={!eaten} title={eaten ? 'Logged · tap to undo' : 'Mark as eaten'} icon={eaten ? 'checkmark-circle' : 'checkmark-circle-outline'} onPress={() => change(current => toggleMealLog(current, entry))} />}
    </Card>;
  }

  return <SafeAreaView style={appStyles.root} edges={['top', 'left', 'right']}>
    <StatusBar style="light" />
    <View style={appStyles.header}>
      <View style={styles.row}><View style={appStyles.logo}><Icon name="leaf" size={23} color={colors.background} /></View>
        <View><Text style={appStyles.brand}>NEXUS <Text style={{ color: colors.green }}>MEALS</Text></Text></View>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Settings and backup" onPress={() => setDialog({ kind: 'settings' })} style={styles.iconButton}><Icon name="options-outline" /></Pressable>
    </View>
    {error && <View style={{ padding: 16, gap: 10 }}><ErrorText message={error} /><Button secondary title="Retry saving" onPress={retry} /></View>}
    <ScrollView key={tab} keyboardShouldPersistTaps="handled" contentContainerStyle={appStyles.content}>
      <View style={[styles.row, { justifyContent: 'space-between' }]}>
        <Text style={[styles.eyebrow, { flex: 1, letterSpacing: 1 }]}>{tab === 'Today' ? dateLabel(viewDate, { weekday: 'short', day: 'numeric', month: 'short' }).toUpperCase() : 'YOUR KITCHEN, CONNECTED'}</Text>
        <View style={[styles.row, { gap: 5 }]}><View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: error ? colors.error : colors.green }} /><Text style={{ color: colors.muted, fontSize: 11 }}>{error ? 'Not saved' : saving ? 'Saving…' : 'Saved locally'}</Text></View>
      </View>
      {tab === 'Today' && <TodayScreen state={state} date={viewDate} today={today} onDate={setViewDate}
        onLog={meal => setDialog({ kind: 'log', date: viewDate, meal })}
        onScan={() => setDialog({ kind: 'log', date: viewDate, scan: true })}
        onPlan={() => setDialog({ kind: 'plan', date: viewDate })}
        onEdit={entry => setDialog({ kind: 'log', entry })}
        onDelete={id => change(current => ({ ...current, logs: current.logs.filter(log => log.id !== id) }))}
        renderMeal={entry => mealCard(entry, true)} />}
      {tab === 'Recipes' && <>
        <Heading title="Your recipe book" detail="Keep the good ones. Make them your own." action={<Button title="New" icon="add" small onPress={() => setDialog({ kind: 'edit' })} />} />
        <TextInput accessibilityLabel="Search recipes" placeholder="Find something delicious…" placeholderTextColor={colors.muted} value={search} onChangeText={setSearch} style={styles.input} />
        <View style={styles.wrap}>{state.recipes.filter(recipe => `${recipe.name} ${recipe.description}`.toLowerCase().includes(search.toLowerCase())).map(recipe =>
          <View key={recipe.id} style={{ width: wide ? '48.5%' : '100%' }}><RecipeCard recipe={recipe} state={state} onOpen={() => setDialog({ kind: 'recipe', id: recipe.id })} /></View>)}</View>
        {!state.recipes.some(recipe => `${recipe.name} ${recipe.description}`.toLowerCase().includes(search.toLowerCase())) && <Empty title="Nothing here yet" detail="Try another search or create a recipe of your own." />}
      </>}
      {tab === 'Plan' && <>
        <Heading title="A little planning goes far" detail="Five days. Two meal slots. No rigid rules." />
        <Text style={styles.body}>Servings are the amount you plan to eat at that meal, not the recipe’s batch size. Your shopping list covers these five days.</Text>
        {Array.from({ length: 5 }, (_, index) => dateAfter(today, index)).map(date => {
          const totals = plannedMacros(state, date);
          return <View key={date} style={{ gap: 12, marginBottom: 8 }}>
            <Heading title={date === today ? `Today · ${dateLabel(date)}` : dateLabel(date, { weekday: 'long', day: 'numeric', month: 'short' })} detail={`${Math.round(totals.calories)} kcal · ${Math.round(totals.protein)}g protein planned`} />
            {(['Lunch', 'Dinner'] as Slot[]).map(slot => {
              const entry = state.plan.find(item => item.date === date && item.slot === slot);
              return entry ? mealCard(entry, date === today) : <Button key={slot} secondary title={`Add ${slot.toLowerCase()}`} icon="add" onPress={() => setDialog({ kind: 'plan', date, slot })} />;
            })}
          </View>;
        })}
      </>}
      {tab === 'Pantry' && <>
        <Heading title="Start with what you have" detail="Your pantry does the heavy lifting." action={<Button title="Add" icon="add" small onPress={() => setDialog({ kind: 'pantry' })} />} />
        <Button title="Scan a food" icon="scan-outline" onPress={() => setDialog({ kind: 'scan' })} />
        <Card><View style={styles.row}><Icon name="sparkles-outline" color={colors.green} /><Text style={[styles.body, { flex: 1 }]}>Pantry quantities are subtracted from your five-day shopping list. They don’t decrease automatically when you log a meal.</Text></View></Card>
        {state.foods.filter(food => (state.pantry[food.id] ?? 0) > 0).map(food => <Card key={food.id}>
          <View style={styles.row}><View style={{ flex: 1, gap: 5 }}><Text style={styles.label}>{food.name}</Text><Text style={styles.body}>{food.category} · {state.pantry[food.id]} {food.unit} on hand</Text></View>
            <Button secondary small title="Update" onPress={() => setDialog({ kind: 'pantry', foodId: food.id })} /></View>
        </Card>)}
        {!Object.values(state.pantry).some(value => value > 0) && <Empty title="A fresh start" detail="Add a few kitchen staples to make your shopping list smarter." />}
        <Button secondary title="Create a new food" icon="add" onPress={() => setDialog({ kind: 'food' })} />
        <Text style={styles.body}>Nutrition uses per-100g or per-100ml values. Read the raw/dry/drained label on each food to keep quantities consistent.</Text>
      </>}
      {tab === 'Shop' && <>
        <Heading title="In, out, dinner sorted." detail={`${dateLabel(today)} – ${dateLabel(dateAfter(today, 4))} · Generated from your meal plan`} />
        <LinearGradient colors={['#33452D', '#202B22']} style={appStyles.hero}>
          <Text style={styles.eyebrow}>ESTIMATED SHOPPING TOTAL</Text><Text style={appStyles.heroNumber}>{cost.toFixed(2)} <Text style={{ fontSize: 22 }}>RON</Text></Text>
          <Text style={styles.body}>{missing.length} items · {checked.length} checked · Pantry already deducted</Text>
          <Text style={[styles.body, { fontSize: 12 }]}>Illustrative prices, proportional to quantities—not live prices or whole-pack checkout totals.</Text>
        </LinearGradient>
        {checked.length > 0 && <Button title={`Move ${checked.length} checked items to pantry`} icon="cube-outline" onPress={() => change(current => {
          const currentItems = shoppingList(current, today).filter(item => item.checked && item.missing > 0);
          const pantry = { ...current.pantry };
          for (const item of currentItems) pantry[item.food.id] = (pantry[item.food.id] ?? 0) + item.missing;
          return { ...current, pantry, checked: [] };
        })} />}
        {(['Protein', 'Produce', 'Grains', 'Dairy', 'Cupboard'] as const).filter(category => missing.some(item => item.food.category === category)).map(category =>
          <View key={category} style={{ gap: 10 }}><Text style={styles.eyebrow}>{category.toUpperCase()}</Text>{missing.filter(item => item.food.category === category).map(item =>
            <Pressable key={item.food.id} accessibilityRole="checkbox" accessibilityLabel={`${item.food.name}, ${Math.ceil(item.missing)} ${item.food.unit}`} accessibilityState={{ checked: item.checked }} onPress={() => change(current => ({ ...current, checked: current.checked.includes(item.checkId) ? current.checked.filter(value => value !== item.checkId) : [...current.checked, item.checkId] }))}>
              <Card><View style={styles.row}><Icon name={item.checked ? 'checkbox' : 'square-outline'} color={item.checked ? colors.green : colors.muted} />
                <View style={{ flex: 1 }}><Text style={[styles.label, item.checked && { textDecorationLine: 'line-through', color: colors.muted }]}>{item.food.name}</Text><Text style={styles.body}>{Math.ceil(item.missing)} {item.food.unit} to buy · {Math.round(item.owned)} {item.food.unit} in pantry</Text></View>
                <Text style={styles.label}>{item.cost.toFixed(2)}</Text></View></Card>
            </Pressable>)}</View>)}
        {missing.length === 0 && <Empty title={shopping.length ? 'Your pantry has it covered' : 'First, a little inspiration'} detail={shopping.length ? 'Everything in your current plan is already on hand.' : 'Add meals to your five-day plan to generate a shopping list.'}>
          <Button title="Open meal plan" onPress={() => setTab('Plan')} /></Empty>}
        {shopping.some(item => item.missing === 0) && <Card><Text style={styles.heading}>Already in your kitchen</Text>{shopping.filter(item => item.missing === 0).map(item =>
          <Text key={item.food.id} style={styles.body}>✓ {item.food.name} · {Math.round(item.needed)} {item.food.unit} needed</Text>)}</Card>}
      </>}
    </ScrollView>
    <SafeAreaView edges={['bottom']} style={appStyles.tabBar}><View style={appStyles.tabInner}>{tabs.map(item =>
      <Pressable key={item.name} accessibilityRole="tab" accessibilityLabel={item.name} accessibilityState={{ selected: tab === item.name }} onPress={() => setTab(item.name)} style={appStyles.tab}>
        <View style={[appStyles.tabIcon, tab === item.name && { backgroundColor: '#32432B' }]}><Icon name={item.icon} color={tab === item.name ? colors.green : colors.muted} size={21} /></View>
        <Text style={{ color: tab === item.name ? colors.green : colors.muted, fontSize: 10, fontWeight: tab === item.name ? '700' : '500' }}>{item.name}</Text>
      </Pressable>)}</View></SafeAreaView>
    {dialog?.kind === 'recipe' && selectedRecipe && <RecipeDetails recipe={selectedRecipe} state={state} onClose={close} onEdit={() => setDialog({ kind: 'edit', id: selectedRecipe.id })} onPlan={() => setDialog({ kind: 'plan', recipeId: selectedRecipe.id })} />}
    {dialog?.kind === 'edit' && <RecipeEditor state={state} recipe={selectedRecipe} onClose={close} onSave={recipe => {
      change(current => ({ ...current, recipes: current.recipes.some(item => item.id === recipe.id) ? current.recipes.map(item => item.id === recipe.id ? recipe : item) : [...current.recipes, recipe] })); close();
    }} />}
    {dialog?.kind === 'plan' && <PlanEditor state={state} today={today} entry={dialog.entry} recipeId={dialog.recipeId} defaultDate={dialog.date} defaultSlot={dialog.slot} onClose={close}
      onSave={entry => { change(current => replacePlannedMeal(current, entry, dialog.entry?.id)); close(); }}
      onRemove={id => { change(current => ({ ...current, plan: current.plan.filter(entry => entry.id !== id), logs: current.logs.map(log => log.sourceId === id ? { ...log, sourceId: undefined } : log) })); close(); }} />}
    {dialog?.kind === 'pantry' && <PantryEditor state={state} foodId={dialog.foodId} onClose={close} onNewFood={() => setDialog({ kind: 'food' })} onSave={(foodId, quantity) => { change(current => ({ ...current, pantry: { ...current.pantry, [foodId]: quantity } })); close(); }} />}
    {dialog?.kind === 'log' && <LogFood state={state} entry={dialog.entry} defaultDate={dialog.date} defaultMeal={dialog.meal} startScan={dialog.scan} onClose={close} onSave={entry => { change(current => saveFoodLog(current, entry)); close(); }} onDelete={id => { change(current => ({ ...current, logs: current.logs.filter(log => log.id !== id) })); close(); }} />}
    {dialog?.kind === 'scan' && <ScanFood state={state} onClose={close} onReview={draft => setDialog({ kind: 'food', draft })} />}
    {dialog?.kind === 'food' && <FoodEditor draft={dialog.draft} onClose={close} onSave={food => {
      change(current => ({ ...current, foods: current.foods.some(item => item.id === food.id) ? current.foods.map(item => item.id === food.id ? food : item) : [...current.foods, food] }));
      setDialog({ kind: 'pantry', foodId: food.id });
    }} />}
    {dialog?.kind === 'settings' && <Settings state={state} onClose={close} onSave={targets => { change(current => ({ ...current, targets })); close(); }} onBackup={() => setDialog({ kind: 'backup' })} />}
    {dialog?.kind === 'backup' && <Backup state={state} onClose={close} onRestore={restored => { update(restored); close(); }} />}
  </SafeAreaView>;
}

const appStyles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  loading: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center', padding: 30, gap: 20 },
  header: { width: '100%', maxWidth: 1040, alignSelf: 'center', paddingHorizontal: 24, paddingVertical: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  brand: { color: colors.text, fontSize: 18, fontWeight: '800', letterSpacing: 1.3 },
  logo: { width: 43, height: 43, borderRadius: 14, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  content: { width: '100%', maxWidth: 1040, alignSelf: 'center', padding: 24, paddingBottom: 40, gap: 28 },
  hero: { borderRadius: 24, padding: 24, borderWidth: 1, borderColor: '#49603B', gap: 12 },
  heroNumber: { color: colors.text, fontSize: 52, fontWeight: '700', letterSpacing: -2 },
  heroMark: { width: 110, height: 110, borderRadius: 55, borderWidth: 1, borderColor: '#536842', backgroundColor: '#344A2A', alignItems: 'center', justifyContent: 'center' },
  track: { height: 7, borderRadius: 10, backgroundColor: '#182118', overflow: 'hidden' },
  quickCard: { flex: 1, padding: 18, borderWidth: 1, borderColor: colors.border, borderRadius: 20, backgroundColor: colors.surface, gap: 9 },
  recipeCard: { borderRadius: 22, overflow: 'hidden', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  recipeArt: { height: 165, alignItems: 'center', justifyContent: 'center' },
  plate: { width: 116, height: 116, borderRadius: 58, borderWidth: 8, borderColor: '#A6AD8920', backgroundColor: '#B3C29715', alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-10deg' }] },
  timeBadge: { position: 'absolute', right: 12, top: 12, borderRadius: 16, backgroundColor: '#101412AA', paddingVertical: 6, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 4 },
  tabBar: { borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: '#151B17' },
  tabInner: { flexDirection: 'row', maxWidth: 800, width: '100%', alignSelf: 'center', paddingVertical: 7 },
  tab: { flex: 1, alignItems: 'center', gap: 4, minHeight: 57, justifyContent: 'center' },
  tabIcon: { borderRadius: 13, width: 48, height: 32, alignItems: 'center', justifyContent: 'center' },
});
