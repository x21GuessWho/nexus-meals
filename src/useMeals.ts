import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from './domain';
import { createInitialState } from './seed';
import { readState, writeState } from './storage';

export function useMeals() {
  const [state, setState] = useState<AppState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const pending = useRef<Promise<void>>(Promise.resolve());
  const revision = useRef(0);
  const [reload, setReload] = useState(0);

  const persist = useCallback((next: AppState) => {
    const currentRevision = ++revision.current;
    setSaving(true);
    pending.current = pending.current.catch(() => undefined).then(() => writeState(next));
    pending.current.then(() => {
      if (revision.current === currentRevision) { setError(null); setSaving(false); }
    }).catch(() => {
      if (revision.current === currentRevision) {
        setError('Your latest changes could not be saved. Keep the app open and retry or export a backup.');
        setSaving(false);
      }
    });
  }, []);

  useEffect(() => {
    let active = true;
    readState().then(saved => {
      if (!active) return;
      const initial = saved ?? createInitialState();
      setState(initial);
      setError(null);
    }).catch(() => {
      if (active) setError('Your saved data could not be opened. It has not been overwritten. Retry opening the app.');
    });
    return () => { active = false; };
  }, [persist, reload]);

  useEffect(() => {
    if (state) persist(state);
  }, [state, persist]);

  return { state, update: setState, error, saving, retry: () => {
    if (state) persist(state);
    else setReload(value => value + 1);
  } };
}
