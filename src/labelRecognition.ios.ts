import { requireOptionalNativeModule } from 'expo';
import { RecognizedLine } from './scanning';

const reader = requireOptionalNativeModule<{ recognize(uri: string): Promise<RecognizedLine[]> }>('NexusLabelReader');
export const labelReaderAvailable = !!reader;
export async function recognizeLabel(uri: string): Promise<RecognizedLine[]> {
  if (!reader) throw new Error('Label reading requires the installed Nexus Meals iPhone build, not Expo Go.');
  return reader.recognize(uri);
}
