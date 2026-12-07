import { SafeAreaProvider } from 'react-native-safe-area-context';
import MealsApp from './src/MealsApp';

export default function App() {
  return <SafeAreaProvider><MealsApp /></SafeAreaProvider>;
}
