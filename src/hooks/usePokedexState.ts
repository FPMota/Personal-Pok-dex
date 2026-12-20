import { useState, useEffect, useCallback } from 'react';
import snapshotData from '../data/pokedexSnapshot.json';
import type { PokedexSnapshot, UserBackup } from '../types';

export const snapshot = snapshotData as PokedexSnapshot;

const STORAGE_KEYS = {
  caught: 'fmota_pokedex_caught_v1',
  shiny: 'fmota_pokedex_shiny_v1',
  notes: 'fmota_pokedex_notes_v1',
  theme: 'fmota_pokedex_theme_v1',
};

function readJsonSet(key: string, fallback: number[]): Set<number> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set(fallback);
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((n): n is number => typeof n === 'number'));
    }
  } catch {
    // ignore storage errors
  }
  return new Set(fallback);
}

function readJsonNotes(key: string): Record<number, string> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') return parsed as Record<number, string>;
  } catch {
    // ignore storage errors
  }
  return {};
}

export function usePokedexState() {
  const [caughtIds, setCaughtIds] = useState<Set<number>>(() =>
    readJsonSet(STORAGE_KEYS.caught, snapshot.initialCaughtIds)
  );
  const [shinyIds, setShinyIds] = useState<Set<number>>(() =>
    readJsonSet(STORAGE_KEYS.shiny, [])
  );
  const [notes, setNotes] = useState<Record<number, string>>(() =>
    readJsonNotes(STORAGE_KEYS.notes)
  );
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.caught, JSON.stringify(Array.from(caughtIds)));
    } catch {
      // ignore
    }
  }, [caughtIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.shiny, JSON.stringify(Array.from(shinyIds)));
    } catch {
      // ignore
    }
  }, [shinyIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(notes));
    } catch {
      // ignore
    }
  }, [notes]);

  const toggleCaught = useCallback((id: number) => {
    setCaughtIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const toggleShiny = useCallback((id: number) => {
    setShinyIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
    // Marking as shiny also marks it as caught for convenience
    setCaughtIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const setBulkCaught = useCallback((ids: number[], caught: boolean) => {
    setCaughtIds((prev) => {
      const next = new Set(prev);
      for (const id of ids) {
        if (caught) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }, []);

  const updateNote = useCallback((id: number, text: string) => {
    setNotes((prev) => {
      const next = { ...prev };
      if (text.trim()) next[id] = text;
      else delete next[id];
      return next;
    });
  }, []);

  const resetToSnapshot = useCallback(() => {
    setCaughtIds(new Set(snapshot.initialCaughtIds));
    setShinyIds(new Set());
    setNotes({});
  }, []);

  const exportBackup = useCallback(() => {
    const payload: UserBackup = {
      version: 1,
      exportedAt: new Date().toISOString(),
      caughtIds: Array.from(caughtIds).sort((a, b) => a - b),
      shinyIds: Array.from(shinyIds).sort((a, b) => a - b),
      notes,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fmota-pokedex-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [caughtIds, shinyIds, notes]);

  const importBackup = useCallback(async (file: File): Promise<{ count: number }> => {
    const text = await file.text();
    const parsed = JSON.parse(text) as Partial<UserBackup>;
    if (!Array.isArray(parsed.caughtIds)) {
      throw new Error('Ficheiro JSON inválido.');
    }
    const cleanCaught = parsed.caughtIds.filter((n): n is number => typeof n === 'number');
    setCaughtIds(new Set(cleanCaught));
    if (Array.isArray(parsed.shinyIds)) {
      setShinyIds(new Set(parsed.shinyIds.filter((n): n is number => typeof n === 'number')));
    }
    if (parsed.notes && typeof parsed.notes === 'object') {
      setNotes(parsed.notes);
    }
    return { count: cleanCaught.length };
  }, []);

  const syncFromPokedexTracker = useCallback(async (): Promise<{ count: number }> => {
    setSyncing(true);
    try {
      const url = `https://pokedextracker.com/api/users/${snapshot.meta.username}/dexes/${snapshot.meta.slug}/captures`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as Array<{
        captured: boolean;
        pokemon: { national_id: number };
      }>;
      const ids = new Set<number>();
      for (const item of data) {
        if (item.captured && item.pokemon?.national_id) {
          ids.add(item.pokemon.national_id);
        }
      }
      setCaughtIds(ids);
      return { count: ids.size };
    } finally {
      setSyncing(false);
    }
  }, []);

  return {
    caughtIds,
    shinyIds,
    notes,
    theme,
    syncing,
    setTheme,
    toggleCaught,
    toggleShiny,
    setBulkCaught,
    updateNote,
    resetToSnapshot,
    exportBackup,
    importBackup,
    syncFromPokedexTracker,
  };
}
