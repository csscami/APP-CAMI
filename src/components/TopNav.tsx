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

const RECREIO_CHILD_TABS: NavTab[] = [
  'Entretenimento',
  'Tarot',
  'Sudoku',
  'Metas',
  'Diário',
];
const SAUDE_CHILD_TABS: NavTab[] = ['Fitness', 'Nutrição'];
const HIDDEN_TOP_NAV_TABS: NavTab[] = [...RECREIO_CHILD_TABS, ...SAUDE_CHILD_TABS];

export function TopNav({
  activeTab,
  onSelectTab,
  panelName,
  user,
  syncStatus,
  authBusy = false,
  onSignInGoogle,
}: TopNavProps) {
  const brandLabel = panelName?.trim() || 'Cami';
  const visibleTabs = NAV_TABS.filter((tab) => !HIDDEN_TOP_NAV_TABS.includes(tab));

  return (
    <header className="sticky top-0 z-30 bg-[#f6ece9]/92 backdrop-blur-sm border-b border-dashed border-[#241b1e]/35">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 sm:gap-6 h-[60px]">
          <button
            type="button"
            onClick={() => onSelectTab('Início')}
            className="inline-flex items-center gap-1.5 font-tarot-script text-[34px] leading-none text-[#231b1e] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#9d3a49] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9d3a49] rounded pr-1"
          >
            <span>{brandLabel}</span>
            <span aria-hidden="true" className="text-[#9d3a49] text-[13px] font-serif -mt-2">
              ✶
            </span>
          </button>

          <nav
            aria-label="Navegação principal"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 min-w-0"
          >
            {visibleTabs.map((tab) => {
              const isActive =
                activeTab === tab ||
                (tab === 'Recreio' && RECREIO_CHILD_TABS.includes(activeTab)) ||
                (tab === 'Saúde' && SAUDE_CHILD_TABS.includes(activeTab));
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => onSelectTab(tab)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative px-2.5 py-1.5 text-[13px] whitespace-nowrap shrink-0 rounded-lg transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9d3a49] ${
                    isActive
                      ? 'text-[#231b1e] bg-[#faf4e8] border border-[#241b1e]/75 shadow-[2px_2px_0_rgba(36,27,30,0.14)] font-semibold'
                      : 'text-[#5b4346] border border-transparent hover:text-[#231b1e] hover:bg-[#f2dfe4]/70 hover:border-[#241b1e]/20 font-medium'
                  }`}
                >
                  {tab === 'Recreio' ? 'Journal' : tab}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-2 right-2 bottom-[2px] h-[1.5px] bg-[#9d3a49]/80 rounded-full"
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
                aria-label="Gerenciar sincronização na nuvem"
                className="inline-flex items-center justify-center p-2 text-[#231b1e] bg-[#faf4e8] border border-[#241b1e]/70 shadow-[2px_2px_0_rgba(36,27,30,0.12)] hover:bg-[#f3e4e7] rounded-lg transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9d3a49]"
              >
                {syncStatus === 'connecting' ? (
                  <Loader2 className="w-4 h-4 text-[#9d3a49] animate-spin" />
                ) : (
                  <Cloud className="w-4 h-4 text-[#9d3a49]" />
                )}
              </button>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={onSignInGoogle}
                title={authBusy ? 'Entrando...' : 'Sincronizar'}
                aria-label={authBusy ? 'Entrando na nuvem' : 'Sincronizar'}
                className="inline-flex items-center justify-center p-2 text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-60 rounded-lg transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9d3a49]"
              >
                {authBusy ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Cloud className="w-4 h-4" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
