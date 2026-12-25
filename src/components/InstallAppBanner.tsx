import { useEffect, useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'pokedex_uno_install_dismissed_v1';

interface InstallAppBannerProps {
  theme: 'dark' | 'light';
}

export function InstallAppBanner({ theme }: InstallAppBannerProps) {
  const [visible, setVisible] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    try {
      if (localStorage.getItem(DISMISS_KEY) === '1') return;
    } catch {
      // ignore
    }

    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      // iOS Safari legacy standalone flag
      Boolean((window.navigator as unknown as { standalone?: boolean }).standalone);
    if (isStandalone) return;

    const ua = window.navigator.userAgent;
    const iosDevice =
      /iPad|iPhone|iPod/.test(ua) &&
      !(window as unknown as { MSStream?: unknown }).MSStream;
    setIsIOS(iosDevice);

    if (iosDevice) {
      setVisible(true);
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleDismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore
    }
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    handleDismiss();
  };

  if (!visible) return null;

  const isDark = theme === 'dark';

  return (
    <div className="animate-toast-in fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-md">
      <div
        className={`relative flex items-start gap-3 rounded-2xl p-3.5 shadow-2xl ring-1 backdrop-blur-xl ${
          isDark
            ? 'bg-slate-900/95 text-slate-100 ring-slate-700/80'
            : 'bg-white/95 text-slate-900 ring-slate-200'
        }`}
      >
        <img
          src="/icon-192.png"
          alt="Pokédex Uno"
          className="h-11 w-11 shrink-0 rounded-xl shadow-md ring-1 ring-white/15"
        />

        <div className="min-w-0 flex-1 pr-5">
          <div className="flex items-center gap-1.5 text-xs font-bold">
            <Smartphone className="h-3.5 w-3.5 text-rose-400" />
            Instalar Pokédex Uno
          </div>

          {isIOS ? (
            <p
              className={`mt-1 text-[11px] leading-relaxed ${
                isDark ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              No Safari, toca em{' '}
              <span className="inline-flex items-center gap-0.5 rounded bg-slate-800 px-1 py-0.5 font-semibold text-sky-300">
                <Share className="h-2.5 w-2.5" /> Partilhar
              </span>{' '}
              e depois em <strong>Adicionar ao Ecrã Principal</strong>.
            </p>
          ) : (
            <div className="mt-1.5 flex items-center gap-2">
              <p
                className={`flex-1 text-[11px] leading-snug ${
                  isDark ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                Adiciona ao ecrã inicial para usar como app.
              </p>
              <button
                type="button"
                onClick={handleInstall}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 px-3 py-1.5 text-[11px] font-bold text-white shadow-sm cursor-pointer hover:brightness-110"
              >
                <Download className="h-3 w-3" />
                Instalar
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Fechar aviso"
          className={`absolute right-2.5 top-2.5 rounded-lg p-1 cursor-pointer ${
            isDark
              ? 'text-slate-400 hover:bg-slate-800 hover:text-white'
              : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
          }`}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
