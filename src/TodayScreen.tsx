import { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AppState, PlanEntry, dateAfter, dateLabel, loggedMacros, plannedMacros, sumMacros } from './domain';
import { Button, Card, Heading, Icon, colors, styles } from './ui';

export default function TodayScreen({ state, date, today, onDate, onLog, onScan, onPlan, onEdit, onDelete, renderMeal }: {
  state: AppState; date: string; today: string; onDate: (date: string) => void;
  onLog: (meal?: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack') => void; onScan: () => void; onPlan: () => void;
  onEdit: (log: AppState['logs'][number]) => void; onDelete: (id: string) => void; renderMeal: (entry: PlanEntry) => ReactNode;
}) {
  const eaten = loggedMacros(state, date);
  const planned = plannedMacros(state, date);
  const plan = state.plan.filter(entry => entry.date === date);
  const logs = state.logs.filter(entry => entry.date === date);
  const remaining = state.targets.calories - eaten.calories;
  return <>
    <View style={[styles.row, { justifyContent: 'space-between' }]}>
      <View><Text style={styles.eyebrow}>YOUR DAILY PICTURE</Text><Text style={styles.title}>{date === today ? 'Today' : dateLabel(date, { day: 'numeric', month: 'short' })}</Text></View>
      <View style={styles.row}>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous day" style={styles.iconButton} onPress={() => onDate(dateAfter(date, -1))}><Icon name="chevron-back" /></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Next day" style={styles.iconButton} onPress={() => onDate(dateAfter(date, 1))}><Icon name="chevron-forward" /></Pressable>
      </View>
    </View>
    {date !== today && <Button secondary small title="Back to today" onPress={() => onDate(today)} />}
    <LinearGradient colors={['#344735', '#1C2922']} style={{ borderRadius: 24, padding: 22, gap: 18, borderWidth: 1, borderColor: '#49604A' }}>
      <View style={[styles.row, { justifyContent: 'space-between', flexWrap: 'wrap' }]}>
        <View><Text style={styles.eyebrow}>ENERGY LOGGED</Text><Text style={{ color: colors.text, fontSize: 44, fontWeight: '700', letterSpacing: -1.5 }}>{Math.round(eaten.calories)} <Text style={{ fontSize: 17, color: colors.muted }}>kcal</Text></Text></View>
        <View><Text style={styles.label}>{Math.round(Math.abs(remaining))} kcal</Text><Text style={styles.body}>{remaining >= 0 ? 'to your target' : 'over your target'}</Text></View>
      </View>
      <View accessibilityRole="progressbar" accessibilityLabel="Calories logged" accessibilityValue={{ min: 0, max: state.targets.calories, now: Math.min(eaten.calories, state.targets.calories) }} style={{ height: 8, borderRadius: 8, backgroundColor: '#101C15', overflow: 'hidden' }}>
        <View style={{ width: `${Math.min(100, eaten.calories / state.targets.calories * 100)}%`, height: '100%', backgroundColor: colors.green }} />
      </View>
      <View style={[styles.wrap, { gap: 8 }]}>{([
        ['Protein', eaten.protein, `${state.targets.protein}g target`, colors.green],
        ['Carbs', eaten.carbs, 'logged', colors.amber], ['Fat', eaten.fat, 'logged', '#C7BBE9'],
      ] as const).map(([label, value, detail, color]) => <View key={label} style={{ flex: 1, minWidth: 78, backgroundColor: '#101C1566', borderRadius: 14, padding: 12, gap: 5 }}>
        <Text style={[styles.body, { color }]}>{label}</Text><Text style={[styles.heading, { fontSize: 22 }]}>{value.toFixed(1)}<Text style={{ fontSize: 13 }}>g</Text></Text><Text style={{ color: colors.muted, fontSize: 11 }}>{detail}</Text>
      </View>)}</View>
      <Text style={[styles.body, { fontSize: 12 }]}>Daily target: {state.targets.calories} kcal · Only logged food counts.</Text>
    </LinearGradient>
    <View style={styles.stack}>
      <Button title="Log Food" icon="add" onPress={() => onLog()} />
      <View style={styles.row}><View style={{ flex: 1 }}><Button secondary title="Scan barcode" icon="barcode-outline" onPress={onScan} /></View><View style={{ flex: 1 }}><Button secondary title="Plan meal" icon="calendar-outline" onPress={onPlan} /></View></View>
    </View>
    <View><Heading title="Food diary" detail={`${logs.length} ${logs.length === 1 ? 'entry' : 'entries'} · What you actually ate`} />
      <View style={{ gap: 12 }}>{(['Breakfast', 'Lunch', 'Dinner', 'Snack'] as const).map(meal => {
        const entries = logs.filter(log => (log.meal ?? state.plan.find(entry => entry.id === log.sourceId)?.slot ?? 'Snack') === meal);
        const totals = sumMacros(entries.map(entry => entry.macros));
        return <Card key={meal} style={{ padding: 16 }}>
          <View style={[styles.row, { justifyContent: 'space-between' }]}><View style={{ flex: 1 }}><Text style={[styles.heading, { fontSize: 18 }]}>{meal === 'Snack' ? 'Snacks' : meal}</Text><Text style={styles.body}>{entries.length ? `${Math.round(totals.calories)} kcal · ${totals.protein.toFixed(1)}g protein` : 'Nothing logged yet'}</Text></View><Button secondary small title={`+ ${meal}`} onPress={() => onLog(meal)} /></View>
          {entries.map(log => <View key={log.id} style={{ borderTopWidth: 1, borderColor: colors.border, paddingTop: 12, gap: 8 }}>
            <Text style={styles.label}>{log.name}</Text><Text style={styles.body}>{log.food ? `${log.quantity} ${log.food.unit} · ` : ''}{Math.round(log.macros.calories)} kcal · P {log.macros.protein.toFixed(1)}g · C {log.macros.carbs.toFixed(1)}g · F {log.macros.fat.toFixed(1)}g</Text>
            <View style={styles.row}>{log.food && <Button secondary small title="Edit" onPress={() => onEdit(log)} />}<Button secondary small title="Delete" onPress={() => onDelete(log.id)} /></View>
          </View>)}
        </Card>;
      })}</View>
    </View>
    <View><Heading title="Your meal plan" detail={`${Math.round(planned.calories)} kcal · ${planned.protein.toFixed(1)}g protein planned. Only meals marked as eaten count above.`} />
      <View style={styles.stack}>{plan.map(renderMeal)}{!plan.length && <Card><Text style={styles.body}>No meals planned for this day. Add one when you’re ready.</Text><Button secondary title="Plan a meal" onPress={onPlan} /></Card>}</View>
    </View>
  </>;
}
