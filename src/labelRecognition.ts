import { RecognizedLine } from './scanning';

export const labelReaderAvailable = false;
export async function recognizeLabel(_uri: string): Promise<RecognizedLine[]> {
  throw new Error('On-device label reading requires the installed iPhone build. You can still enter or paste label text.');
}
