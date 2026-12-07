import { AppState, parseBackup } from './domain';

const database = import('expo-sqlite').then(async SQLite => {
  const connection = await SQLite.openDatabaseAsync('nexus-meals.db');
  await connection.execAsync('PRAGMA journal_mode = WAL; CREATE TABLE IF NOT EXISTS app_state (id INTEGER PRIMARY KEY CHECK (id = 1), data TEXT NOT NULL);');
  return connection;
});

export async function readState(): Promise<AppState | null> {
  const connection = await database;
  const row = await connection.getFirstAsync<{ data: string }>('SELECT data FROM app_state WHERE id = 1');
  return row ? parseBackup(row.data) : null;
}

export async function writeState(state: AppState): Promise<void> {
  const connection = await database;
  await connection.runAsync('INSERT INTO app_state (id, data) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data', JSON.stringify(state));
}
