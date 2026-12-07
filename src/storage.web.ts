import { AppState, parseBackup } from './domain';

const key = 'nexus-meals:v1';
export async function readState(): Promise<AppState | null> {
  const stored = localStorage.getItem(key);
  return stored ? parseBackup(stored) : null;
}
export async function writeState(state: AppState): Promise<void> {
  localStorage.setItem(key, JSON.stringify(state));
}
