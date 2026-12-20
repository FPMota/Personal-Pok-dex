import { Code2, Database, Layers, Rocket, Target, X } from 'lucide-react';
import { snapshot } from '../hooks/usePokedexState';

interface DocsModalProps {
  theme: 'dark' | 'light';
  onClose: () => void;
}

export function DocsModal({ theme, onClose }: DocsModalProps) {
  const isDark = theme === 'dark';

  const cardClass = isDark
    ? 'rounded-2xl bg-slate-900/75 p-4 ring-1 ring-slate-800'
    : 'rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`animate-modal-in relative w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-3xl p-6 ring-1 shadow-2xl ${
          isDark
            ? 'bg-[#0d1326] text-slate-100 ring-slate-700/80'
            : 'bg-white text-slate-900 ring-slate-200'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar documentação"
          className={`absolute right-4 top-4 rounded-xl p-2 transition cursor-pointer ${
            isDark
              ? 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <X className="h-4 w-4" />
        </button>

        <div className="pr-8">
          <span className="rounded-full bg-rose-500/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-rose-400 ring-1 ring-rose-500/25">
            DOCUMENTAÇÃO DO PROJETO
          </span>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight">
            Sobre a Personal Pokédex
          </h2>
          <p className={`mt-1 text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Objetivos, arquitetura técnica, fontes de dados e decisões de design deste projeto pessoal.
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className={cardClass}>
            <div className="mb-2 flex items-center gap-2 font-bold text-rose-400">
              <Target className="h-4 w-4" />
              Objetivo &amp; Motivação
            </div>
            <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Organizar de forma visual, rápida e agradável todas as capturas feitas ao longo dos jogos Pokémon — desde <strong>X &amp; Y (3DS)</strong> até <strong>Legends: Arceus (Switch)</strong>.
              O site inspira-se no <a href={snapshot.meta.sourceUrl} target="_blank" rel="noreferrer" className="text-sky-400 underline">PokedexTracker</a>, adicionando filtros rápidos por jogo, vista em Boxes, notas pessoais, tracking de Shinies e controlo total do código num repositório público.
            </p>
          </div>

          <div className={cardClass}>
            <div className="mb-2 flex items-center gap-2 font-bold text-sky-400">
              <Code2 className="h-4 w-4" />
              Stack Tecnológica
            </div>
            <ul className={`space-y-1.5 text-xs ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              <li><strong className="text-white">React 18 + TypeScript:</strong> componentes modulares, tipagem estrita e <code>React.memo</code> para cliques instantâneos.</li>
              <li><strong className="text-white">Vite 6:</strong> build ultra-rápido e bundle otimizado para estático.</li>
              <li><strong className="text-white">Tailwind CSS v4:</strong> design responsivo, modo escuro/claro e UI moderna.</li>
              <li><strong className="text-white">Lucide Icons:</strong> iconografia vetorial leve e consistente.</li>
            </ul>
          </div>

          <div className={cardClass}>
            <div className="mb-2 flex items-center gap-2 font-bold text-emerald-400">
              <Database className="h-4 w-4" />
              Dados &amp; Performance
            </div>
            <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Em vez de fazer dezenas de pedidos lentos cada vez que o utilizador abre o site, o script <code className="font-mono text-emerald-300">scripts/fetch-data.mjs</code> descarrega um snapshot estático combinando:
            </p>
            <ul className={`mt-2 space-y-1 text-xs ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              <li>• <strong>PokedexTracker API:</strong> estado inicial real de <strong>@{snapshot.meta.username}</strong> ({snapshot.meta.caughtEntriesInTracker}/{snapshot.meta.totalEntriesInTracker}).</li>
              <li>• <strong>PokéAPI GraphQL v1beta2:</strong> tipos, stats base, gerações e Pokédex regionais oficiais.</li>
              <li>• <strong>Sprites CDN (lazy-loaded):</strong> carregados sob demanda para abertura imediata.</li>
            </ul>
          </div>

          <div className={cardClass}>
            <div className="mb-2 flex items-center gap-2 font-bold text-amber-400">
              <Layers className="h-4 w-4" />
              Persistência &amp; Backups
            </div>
            <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Qualquer alteração feita na interface (capturas, Shinies e notas) fica guardada automaticamente em <code>localStorage</code>.
              Também podes <strong>Sincronizar</strong> com o PokedexTracker, <strong>Exportar/Importar JSON</strong> ou repor o snapshot inicial quando quiseres.
            </p>
          </div>
        </div>

        <div className={`mt-4 ${cardClass} flex flex-wrap items-center justify-between gap-3`}>
          <div className="flex items-center gap-2 text-xs">
            <Rocket className="h-4 w-4 text-violet-400" />
            <span>
              <strong>Deploy contínuo:</strong> cada commit na branch <code>main</code> é publicado automaticamente via <strong>Vercel</strong>.
            </span>
          </div>
          <span className={`font-mono text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Último snapshot: {new Date(snapshot.meta.syncedAt).toLocaleDateString('pt-PT')}
          </span>
        </div>
      </div>
    </div>
  );
}
