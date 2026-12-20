import { useState, useEffect, useCallback } from 'react';
import snapshotData from '../data/pokedexSnapshot.json';
import type { LanguageCode } from '../i18n';
import type { PokedexSnapshot, UserBackup } from '../types';

export const snapshot = snapshotData as PokedexSnapshot;

const STORAGE_KEYS = {
  caught: 'fmota_pokedex_caught_v2',
  shiny: 'fmota_pokedex_shiny_v2',
  notes: 'fmota_pokedex_notes_v2',
  theme: 'fmota_pokedex_theme_v1',
  lang: 'fmota_pokedex_lang_v1',
};

const VALID_LANGS: LanguageCode[] = ['pt-PT', 'pt-BR', 'en', 'es', 'fr', 'de', 'it'];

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
  const [language, setLanguage] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.lang) as LanguageCode | null;
      if (saved && VALID_LANGS.includes(saved)) return saved;
    } catch {
      // ignore
    }
    return 'pt-PT';
  });

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(STORAGE_KEYS.lang, language);
    } catch {
      // ignore
    }
  }, [language]);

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
      version: 2,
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

  return {
    caughtIds,
    shinyIds,
    notes,
    theme,
    language,
    setTheme,
    setLanguage,
    toggleCaught,
    toggleShiny,
    updateNote,
    resetToSnapshot,
    exportBackup,
    importBackup,
  };
}
