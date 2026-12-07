import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Platform, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { File } from 'expo-file-system';
import { AppState } from './domain';
import { labelReaderAvailable, recognizeLabel } from './labelRecognition';
import { FoodDraft, draftFromFood, labelTextFromLines, lookupProduct, matchingFood, normalizeBarcode, parseNutritionLabel } from './scanning';
import { Button, Card, Chip, ErrorText, Field, Sheet, colors, styles } from './ui';

export default function ScanFood({ state, onClose, onReview }: { state: AppState; onClose: () => void; onReview: (draft: FoodDraft) => void }) {
  const [mode, setMode] = useState<'barcode' | 'label'>('barcode');
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraActive, setCameraActive] = useState(false);
  const [barcode, setBarcode] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const alive = useRef(true);
  const inFlight = useRef(false);
  const controller = useRef<AbortController | null>(null);
  const lastRequest = useRef(0);

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; controller.current?.abort(); };
  }, []);

  async function findProduct(raw: string) {
    if (inFlight.current) return;
    setCameraActive(false);
    setBarcode(raw);
    setError('');
    const code = normalizeBarcode(raw);
    if (!code) { setError('This is not a valid EAN/UPC food barcode. Try again or type the digits printed below it.'); return; }
    const saved = matchingFood(state.foods, code);
    if (saved) { onReview(draftFromFood(saved)); return; }
    if (Date.now() - lastRequest.current < 5000) { setError('Please wait a few seconds before another product lookup.'); return; }
    lastRequest.current = Date.now();
    inFlight.current = true;
    setBusy(true);
    controller.current = new AbortController();
    const timer = setTimeout(() => controller.current?.abort(), 12_000);
    try {
      const draft = await lookupProduct(code, controller.current.signal);
      if (alive.current) onReview(draft);
    } catch (reason) {
      if (alive.current) setError(reason instanceof Error ? reason.message : 'Product lookup failed. Try a label scan or manual entry.');
    } finally {
      clearTimeout(timer);
      inFlight.current = false;
      if (alive.current) setBusy(false);
    }
  }

  async function startCamera() {
    setError('');
    try {
      const result = permission?.granted ? permission : await requestPermission();
      if (result.granted) setCameraActive(true);
      else setError('Camera access is off. You can still type the barcode or enable Camera in iPhone Settings.');
    } catch { setError('The camera could not be started. Try entering the barcode manually.'); }
  }

  async function readPhoto(useCamera: boolean) {
    if (inFlight.current || !labelReaderAvailable) return;
    inFlight.current = true;
    setError('');
    setBusy(true);
    let temporaryUri: string | undefined;
    try {
      if (useCamera) {
        const access = await ImagePicker.requestCameraPermissionsAsync();
        if (!access.granted) throw new Error('Camera access is off. Choose an existing photo or enable Camera in iPhone Settings.');
      }
      const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1, allowsEditing: false, exif: false };
      const result = useCamera ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
      if (result.canceled) return;
      temporaryUri = result.assets[0].uri;
      const lines = await recognizeLabel(temporaryUri);
      const recognized = labelTextFromLines(lines);
      if (alive.current) {
        setText(recognized);
        if (!recognized.trim()) setError('No readable text was found. Try a sharper, well-lit photo of only the nutrition table.');
      }
    } catch (reason) {
      if (alive.current) setError(reason instanceof Error ? reason.message : 'The label could not be read. Try again or enter its text.');
    } finally {
      if (temporaryUri) { try { new File(temporaryUri).delete(); } catch {} }
      inFlight.current = false;
      if (alive.current) setBusy(false);
    }
  }

  return <Sheet title="Scan a food" onClose={onClose}>
    <View style={styles.row}>{(['barcode', 'label'] as const).map(value => <Chip key={value} selected={mode === value} label={value === 'barcode' ? 'Barcode' : 'Nutrition label'} onPress={() => {
      if (inFlight.current) return;
      setMode(value); setCameraActive(false); setError('');
    }} />)}</View>
    {mode === 'barcode' ? <>
      <Text style={styles.body}>Scan an EAN/UPC barcode to find a saved food, or look it up online in Open Food Facts. Only the barcode is sent—no camera images. You review the result before saving.</Text>
      {cameraActive && permission?.granted && <View style={{ height: 280, borderRadius: 20, overflow: 'hidden', backgroundColor: colors.raised }}>
        <CameraView style={{ flex: 1 }} facing="back" barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a'] }}
          onBarcodeScanned={({ data }) => { void findProduct(data); }} onMountError={() => { setCameraActive(false); setError('Camera preview failed. Type the barcode instead.'); }} />
      </View>}
      {Platform.OS === 'web' ? <Text style={styles.body}>Camera scanning is available in the iPhone app. You can test manual barcode lookup here.</Text> :
        <Button secondary title={cameraActive ? 'Stop camera' : 'Start barcode camera'} icon="barcode-outline" disabled={busy} onPress={() => cameraActive ? setCameraActive(false) : void startCamera()} />}
      <Field label="Barcode digits" numeric value={barcode} onChange={setBarcode} placeholder="e.g. 3017620422003" />
      <Button title="Find product" icon="search" disabled={busy} onPress={() => { void findProduct(barcode); }} />
      <Text style={styles.body}>Previously saved products can be matched offline. New products need internet. A missing product can be added by label scan or manual entry.</Text>
    </> : <>
      <Text style={styles.body}>Photograph the nutrition table straight on, without glare. Apple Vision reads it on your iPhone—no AI subscription or image upload. Capture the per-100g/100ml header too.</Text>
      {labelReaderAvailable ? <View style={styles.stack}>
        <Button title="Photograph nutrition label" icon="camera-outline" disabled={busy} onPress={() => { void readPhoto(true); }} />
        <Button secondary title="Choose a label photo" icon="image-outline" disabled={busy} onPress={() => { void readPhoto(false); }} />
      </View> : <Card><Text style={styles.label}>Installed iPhone build needed</Text><Text style={styles.body}>Apple label reading is not available in Expo Go or the browser. You can still paste label text to test the review flow.</Text></Card>}
      <Field label="Recognized label text" value={text} onChange={setText} multiline placeholder={'Per 100 g\nEnergy 250 kcal\nFat 10 g\nCarbohydrate 20 g\nProtein 15 g'} />
      <Button title="Review nutrition values" disabled={busy || !text.trim()} onPress={() => onReview(parseNutritionLabel(text, barcode))} />
      <Text style={styles.body}>Single-column English/Romanian labels are supported. Unclear columns, per-serving-only labels and missing values require manual entry. The photo is not added to your cookbook.</Text>
    </>}
    {busy && <View style={styles.row}><ActivityIndicator color={colors.green} /><Text style={styles.body}>{mode === 'barcode' ? 'Finding your product…' : 'Reading on this iPhone…'}</Text></View>}
    {!!error && <ErrorText message={error} />}
    <Button secondary title="Enter nutrition manually" disabled={busy} onPress={() => onReview({ name: '', unit: 'g', calories: '', protein: '', carbs: '', fat: '', barcode: normalizeBarcode(barcode) ?? undefined, warnings: ['Enter and confirm the package nutrition values.'] })} />
    {permission && !permission.granted && !permission.canAskAgain && Platform.OS !== 'web' && <Button secondary title="Open iPhone Settings" onPress={() => { void Linking.openSettings(); }} />}
  </Sheet>;
}
