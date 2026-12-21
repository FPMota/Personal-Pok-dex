import { useState, useEffect, useCallback } from 'react';
import snapshotData from '../data/pokedexSnapshot.json';
import type { LanguageCode } from '../i18n';
import type { PokedexSnapshot, UserBackup } from '../types';
import { getSupabaseClient, supabaseConfigured } from '../lib/supabase';
import type { User } from '@supabase/supabase-js';

export const snapshot = snapshotData as PokedexSnapshot;

const STORAGE_KEYS = {
  caught: 'fmota_pokedex_caught_v2',
  shiny: 'fmota_pokedex_shiny_v2',
  notes: 'fmota_pokedex_notes_v2',
  theme: 'fmota_pokedex_theme_v1',
  lang: 'fmota_pokedex_lang_v2',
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
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!supabaseConfigured);
  const [cloudReady, setCloudReady] = useState(!supabaseConfigured);
  const [cloudRetry, setCloudRetry] = useState(0);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<'local' | 'loading' | 'synced' | 'error'>(
    supabaseConfigured ? 'loading' : 'local'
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
    return 'en';
  });

  useEffect(() => {
    let active = true;
    let unsubscribe = () => {};
    void getSupabaseClient().then((client) => {
      if (!active || !client) return;
      void client.auth.getSession().then(({ data, error }) => {
        if (!active) return;
        setAuthReady(true);
        if (error) {
          setCloudSyncStatus('error');
          setCloudReady(true);
        }
        setUser(data.session?.user ?? null);
      });
      const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
        const nextUser = session?.user ?? null;
        // Supabase may emit TOKEN_REFRESHED when a background tab becomes active.
        // Keep the existing object for the same account so this does not restart
        // the cloud load and replace the Pokédex with its loading screen.
        setUser((currentUser) => currentUser?.id === nextUser?.id ? currentUser : nextUser);
        setAuthReady(true);
      });
      unsubscribe = () => listener.subscription.unsubscribe();
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabaseConfigured || !user) {
      setCloudReady(true);
      setCloudSyncStatus('local');
      return;
    }
    let active = true;
    let stopRealtime = () => {};
    setCloudReady(false);
    setCloudSyncStatus('loading');
    void (async () => {
      const client = await getSupabaseClient();
      if (!client) return;
      const { data, error } = await client
        .from('pokedex_state')
        .select('caught_ids, shiny_ids, notes')
        .eq('user_id', user.id)
        .maybeSingle();
      if (!active) return;
      if (error) {
        setCloudSyncStatus('error');
        return;
      }

      if (data) {
        setCaughtIds(new Set((data.caught_ids ?? []).map(Number)));
        setShinyIds(new Set((data.shiny_ids ?? []).map(Number)));
        setNotes((data.notes ?? {}) as Record<number, string>);
      }
      setCloudReady(true);
      setCloudSyncStatus('synced');

      const channel = client
        .channel(`pokedex-state-${user.id}`)
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'pokedex_state',
          filter: `user_id=eq.${user.id}`,
        }, (payload) => {
          const row = payload.new as { user_id?: string; caught_ids?: number[]; shiny_ids?: number[]; notes?: Record<number, string> };
          if (row.user_id !== user.id) return;
          const remoteCaught = (row.caught_ids ?? []).map(Number);
          const remoteShiny = (row.shiny_ids ?? []).map(Number);
          setCaughtIds((current) => current.size === remoteCaught.length && remoteCaught.every((id) => current.has(id)) ? current : new Set(remoteCaught));
          setShinyIds((current) => current.size === remoteShiny.length && remoteShiny.every((id) => current.has(id)) ? current : new Set(remoteShiny));
          const remoteNotes = row.notes ?? {};
          setNotes((current) => JSON.stringify(current) === JSON.stringify(remoteNotes) ? current : remoteNotes);
          setCloudSyncStatus('synced');
        })
        .subscribe();
      stopRealtime = () => { void client.removeChannel(channel); };
    })();
    return () => {
      active = false;
      stopRealtime();
    };
  }, [user, cloudRetry]);

  useEffect(() => {
    if (!supabaseConfigured || !user || !cloudReady || cloudSyncStatus === 'error') return;
    const timer = window.setTimeout(async () => {
      const client = await getSupabaseClient();
      if (!client) return;
      setCloudSyncStatus('loading');
      const { error } = await client.from('pokedex_state').upsert({
        user_id: user.id,
        caught_ids: Array.from(caughtIds),
        shiny_ids: Array.from(shinyIds),
        notes,
        updated_at: new Date().toISOString(),
      });
      setCloudSyncStatus(error ? 'error' : 'synced');
    }, 500);
    return () => window.clearTimeout(timer);
  }, [user, cloudReady, caughtIds, shinyIds, notes]);

  const signInWithGoogle = useCallback(async () => {
    const client = await getSupabaseClient();
    if (!client) throw new Error('Configura o Supabase para ativar o login Google.');
    const { error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    if (error) throw error;
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    const client = await getSupabaseClient();
    if (!client) throw new Error('Configura o Supabase para ativar o login.');
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }, []);

  const signUpWithEmail = useCallback(async (email: string, password: string) => {
    const client = await getSupabaseClient();
    if (!client) throw new Error('Configura o Supabase para criar uma conta.');
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin },
    });
    if (error) throw error;
    return !data.session;
  }, []);

  const signOut = useCallback(async () => {
    const client = await getSupabaseClient();
    if (!client) return;
    const { error } = await client.auth.signOut();
    if (error) throw error;
  }, []);

  const retryCloudLoad = useCallback(() => {
    setCloudReady(false);
    setCloudRetry((current) => current + 1);
  }, []);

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
    a.download = `pokedex-backup-${new Date().toISOString().slice(0, 10)}.json`;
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
    userEmail: user?.email ?? null,
    userName: (user?.user_metadata?.full_name as string | undefined)
      ?? (user?.user_metadata?.name as string | undefined)
      ?? (user?.user_metadata?.preferred_username as string | undefined)
      ?? user?.email?.split('@')[0]
      ?? 'Trainer',
    authReady,
    cloudSyncStatus,
    cloudReady,
    cloudConfigured: supabaseConfigured,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    signOut,
    retryCloudLoad,
  };
}
