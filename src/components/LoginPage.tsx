import { useMemo, useState } from 'react';
import { ArrowRight, Heart, LockKeyhole, Mail, Sparkles } from 'lucide-react';
import { getSpriteUrl } from '../constants';
import { snapshot } from '../hooks/usePokedexState';
import { LANGUAGES, type LanguageCode } from '../i18n';
import { LOGIN_COPY } from '../loginTranslations';

interface LoginPageProps {
  language: LanguageCode;
  onLanguageChange: (language: LanguageCode) => void;
  cloudConfigured: boolean;
  onGoogleSignIn: () => Promise<void>;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onEmailSignUp: (email: string, password: string) => Promise<boolean>;
  onContinueGuest: () => void;
}

function readableAuthError(error: unknown, language: LanguageCode) {
  const message = error instanceof Error ? error.message : String(error);
  const copy = LOGIN_COPY[language];
  if (/missing oauth secret|unsupported provider/i.test(message)) {
    return 'Google sign-in is not fully configured. Add the Google Client Secret in Supabase → Authentication → Sign In / Providers → Google, then save.';
  }
  if (/invalid login credentials/i.test(message)) return copy.invalid;
  if (/email not confirmed/i.test(message)) return copy.unconfirmed;
  if (/user already registered/i.test(message)) return copy.exists;
  return message;
}
export function LoginPage({
  language,
  onLanguageChange,
  cloudConfigured,
  onGoogleSignIn,
  onEmailSignIn,
  onEmailSignUp,
  onContinueGuest,
}: LoginPageProps) {
  const copy = LOGIN_COPY[language];
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const backgroundRows = useMemo(() => {
    const pool = snapshot.pokemon.filter((pokemon) => pokemon.form === null || pokemon.formLabel);
    const count = 22;
    return Array.from({ length: 6 }, (_, row) => {
      const start = row * 13;
      const cards = Array.from({ length: count }, (_, index) => pool[(start + index * 11) % pool.length]);
      return [...cards, ...cards];
    });
  }, []);

  const handleGoogle = async () => {
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await onGoogleSignIn();
    } catch (authError) {
      setError(readableAuthError(authError, language));
      setLoading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await onEmailSignIn(email.trim(), password);
      } else {
        const needsEmailConfirmation = await onEmailSignUp(email.trim(), password);
        if (needsEmailConfirmation) {
          setSuccess(copy.signupConfirm);
          setMode('login');
        } else {
          setSuccess(copy.signupDone);
        }
      }
    } catch (authError) {
      setError(readableAuthError(authError, language));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-screen relative isolate flex min-h-screen items-center justify-center overflow-x-hidden bg-[#080b14] px-4 py-10 text-white sm:px-8">
      <div aria-hidden="true" className="login-pokemon-wall absolute inset-0 -z-10 overflow-hidden">
        {backgroundRows.map((row, rowIndex) => (
          <div className={`login-pokemon-track ${rowIndex % 2 ? 'login-pokemon-track-reverse' : ''}`} key={rowIndex}>
            {row.map((pokemon, index) => (
              <div className="login-pokemon-tile" key={`${rowIndex}-${index}`}>
                <img src={getSpriteUrl(pokemon.id)} alt="" />
              </div>
            ))}
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="absolute inset-0 -z-[5] bg-slate-950/70 backdrop-blur-[5px]" />

      <section className="login-panel relative z-10 w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/10 bg-[#0b1020]/90 shadow-[0_35px_120px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        <div className="grid md:grid-cols-2">
          <div className="flex min-h-[510px] flex-col justify-between bg-gradient-to-br from-rose-950/60 via-[#11172a] to-slate-950 p-7 sm:p-10">
            <div>
              <div className="mb-10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img src="/logo.svg" alt="Pokédex Uno" className="h-11 w-11 rounded-2xl shadow-lg shadow-rose-500/20" />
                  <div>
                    <p className="text-lg font-extrabold tracking-tight">Pokédex <span className="text-rose-400">Uno</span></p>
                    <p className="text-xs text-slate-400">{copy.tagline}</p>
                  </div>
                </div>
                <select value={language} onChange={(event) => onLanguageChange(event.target.value as LanguageCode)} aria-label="Language" className="max-w-32 rounded-lg border border-white/10 bg-slate-900 px-2 py-2 text-xs text-slate-200 outline-none">
                  {LANGUAGES.map((option) => <option key={option.code} value={option.code}>{option.flag} {option.short}</option>)}
                </select>
              </div>
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-rose-400/20 bg-rose-400/10 px-3 py-1.5 text-xs font-semibold text-rose-200">
                <Sparkles className="h-3.5 w-3.5" /> {copy.save}
              </div>
              <h1 className="max-w-md text-3xl font-black leading-tight sm:text-4xl">{copy.welcome}</h1>
              <p className="mt-4 max-w-md text-sm leading-6 text-slate-300">{copy.description}</p>
              <button
                type="button"
                onClick={() => void handleGoogle()}
                disabled={!cloudConfigured || loading}
                className="mt-8 flex min-h-12 w-full max-w-sm items-center justify-center gap-3 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-800 shadow-lg transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                title={!cloudConfigured ? 'Configure the Supabase environment variables to enable Google sign-in.' : copy.google}
              >
                <span aria-hidden="true" className="bg-gradient-to-r from-blue-500 via-emerald-500 to-amber-500 bg-clip-text text-lg font-black text-transparent">G</span>
                {copy.google}
              </button>
              {!cloudConfigured && <p className="mt-2 max-w-sm text-xs text-amber-200/80">{copy.localHint}</p>}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
              <button type="button" onClick={onContinueGuest} className="group inline-flex items-center gap-2 text-sm font-semibold text-slate-300 transition hover:text-white">
                {copy.guest} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </button>
              <a href="https://github.com/sponsors/FPMota" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-pink-400/20 bg-pink-400/10 px-3 py-2 text-xs font-bold text-pink-200 transition hover:bg-pink-400/20">
                <Heart className="h-3.5 w-3.5 fill-pink-400 text-pink-400" /> {copy.sponsor}
              </a>
            </div>
          </div>

          <div className="flex flex-col justify-center bg-white p-7 text-slate-900 sm:p-10">
            <div className="mb-7 flex rounded-xl bg-slate-100 p-1">
              <button type="button" onClick={() => { setMode('login'); setError(''); setSuccess(''); }} className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-bold transition ${mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>{copy.signIn}</button>
              <button type="button" onClick={() => { setMode('signup'); setError(''); setSuccess(''); }} className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-bold transition ${mode === 'signup' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>{copy.signUp}</button>
            </div>
            <h2 className="text-2xl font-extrabold">{mode === 'login' ? copy.signInTitle : copy.signUpTitle}</h2>
            <p className="mt-2 text-sm text-slate-500">{mode === 'login' ? copy.signInHint : copy.signUpHint}</p>
            <form onSubmit={(event) => void handleSubmit(event)} className="mt-7 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">{copy.email}</span>
                <span className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 focus-within:border-rose-400 focus-within:ring-4 focus-within:ring-rose-100">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder={language === 'pt-PT' ? 'tu@email.com' : 'you@example.com'} className="h-12 min-w-0 flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-slate-400" />
                </span>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">{copy.password}</span>
                <span className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 focus-within:border-rose-400 focus-within:ring-4 focus-within:ring-rose-100">
                  <LockKeyhole className="h-4 w-4 text-slate-400" />
                  <input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={6} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder={copy.passwordHint} className="h-12 min-w-0 flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-slate-400" />
                </span>
              </label>
              {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs leading-5 text-red-700">{error}</p>}
              {success && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs leading-5 text-emerald-700">{success}</p>}
              <button type="submit" disabled={!cloudConfigured || loading} className="flex min-h-12 w-full items-center justify-center rounded-xl bg-rose-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-rose-500/20 transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-50">
                {loading ? copy.loading : mode === 'login' ? copy.signInSubmit : copy.signUpSubmit}
              </button>
              {!cloudConfigured && <p className="text-center text-xs text-slate-500">{copy.localHint}</p>}
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
