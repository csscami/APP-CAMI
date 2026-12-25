import { Cloud, Loader2 } from 'lucide-react';
import { User } from 'firebase/auth';
import { NAV_TABS, NavTab } from '../types/lifeos';
import { SyncStatus } from '../hooks/useLifeOSStore';

interface TopNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  panelName?: string;
  user: User | null;
  syncStatus: SyncStatus;
  authBusy?: boolean;
  onSignInGoogle: () => void;
}

export function TopNav({
  activeTab,
  onSelectTab,
  panelName,
  user,
  syncStatus,
  authBusy = false,
  onSignInGoogle,
}: TopNavProps) {
  const firstName = user?.displayName?.split(' ')[0] || 'Conta';
  const brandLabel = panelName?.trim() || 'Cami';

  return (
    <header className="sticky top-0 z-30 bg-[#FDF5F7]/95 backdrop-blur-sm border-b border-rose-200/70">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 sm:gap-6 h-14">
          <button
            type="button"
            onClick={() => onSelectTab('Início')}
            className="font-display text-lg font-bold tracking-tight text-rose-950 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 rounded"
          >
            {brandLabel}
          </button>

          <nav
            aria-label="Navegação principal"
            className="flex items-center gap-1 overflow-x-auto no-scrollbar py-1 min-w-0"
          >
            {NAV_TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => onSelectTab(tab)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative px-2.5 py-1.5 text-[13px] font-medium whitespace-nowrap shrink-0 rounded-lg transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 ${
                    isActive
                      ? 'text-rose-950 bg-white shadow-[0_1px_2px_rgba(136,19,55,0.08)] font-semibold'
                      : 'text-rose-900/60 hover:text-rose-950 hover:bg-rose-100/60'
                  }`}
                >
                  {tab}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-2.5 right-2.5 -bottom-[1px] h-[2px] bg-rose-600 rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            {user ? (
              <button
                type="button"
                onClick={() => onSelectTab('Ajustes')}
                title="Gerenciar sincronização na nuvem"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-950 bg-white border border-rose-200/80 hover:bg-rose-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {syncStatus === 'connecting' ? (
                  <Loader2 className="w-3.5 h-3.5 text-rose-600 animate-spin" />
                ) : (
                  <Cloud className="w-3.5 h-3.5 text-rose-600" />
                )}
                <span className="hidden sm:inline">{firstName}</span>
                <span className="sm:hidden">Nuvem</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={onSignInGoogle}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {authBusy ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Cloud className="w-3.5 h-3.5" />
                )}
                <span>{authBusy ? 'Entrando...' : 'Sincronizar'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
