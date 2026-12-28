import React, { useMemo, useState } from 'react';
import { Cigarette, Plus, ShoppingBag, Star } from 'lucide-react';
import { BrisaPurchaseItem, BrisaSessionItem } from '../../types/lifeos';
import { formatDateISO } from '../../data/initialState';
import { formatBRL } from '../../utils/formatters';
import {
  BRISA_WEEKDAY_INITIALS,
  computeBrisaPatterns,
  formatGramsPT,
} from '../../utils/brisaMeta';
import { BrisaEntryModal, BrisaModalMode } from '../BrisaEntryModal';

interface BrisaCardProps {
  sessions: BrisaSessionItem[];
  purchases: BrisaPurchaseItem[];
  todayISO?: string;
  className?: string;
  onAddSession: (input: Omit<BrisaSessionItem, 'id'>) => void;
  onAddPurchase: (input: Omit<BrisaPurchaseItem, 'id'>) => void;
  onToggleSessionFavorite: (id: string) => void;
  onTogglePurchaseFavorite: (id: string) => void;
  onOpenBrisaTab: () => void;
}

export function BrisaCard({
  sessions,
  purchases,
  todayISO: todayProp,
  className = '',
  onAddSession,
  onAddPurchase,
  onToggleSessionFavorite,
  onTogglePurchaseFavorite,
  onOpenBrisaTab,
}: BrisaCardProps) {
  const todayISO = todayProp ?? formatDateISO(new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<BrisaModalMode>('session');

  const patterns = useMemo(() => computeBrisaPatterns(sessions), [sessions]);

  const { todayCount, todayGrams, recentEntries } = useMemo(() => {
    const todaySessions = sessions.filter((s) => s.date === todayISO);
    const grams = todaySessions.reduce((acc, s) => acc + (s.grams || 0), 0);

    const combined = [
      ...sessions.map((item) => ({
        kind: 'session' as const,
        id: item.id,
        date: item.date,
        time: item.time,
        item,
      })),
      ...purchases.map((item) => ({
        kind: 'purchase' as const,
        id: item.id,
        date: item.date,
        time: item.time,
        item,
      })),
    ]
      .sort((a, b) => {
        const dc = (b.date || '').localeCompare(a.date || '');
        if (dc !== 0) return dc;
        return (b.time || '').localeCompare(a.time || '');
      })
      .slice(0, 3);

    return {
      todayCount: todaySessions.length,
      todayGrams: grams,
      recentEntries: combined,
    };
  }, [sessions, purchases, todayISO]);

  return (
    <section
      className={`bg-white rounded-[20px] border border-rose-200/75 p-6 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)] ${className}`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-[#e6ede3] text-[#395243] inline-flex items-center justify-center">
                <Cigarette className="w-3.5 h-3.5" />
              </span>
              <span>Brisa</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
              {todayCount} {todayCount === 1 ? 'sessão' : 'sessões'} hoje ·{' '}
              {formatGramsPT(todayGrams)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setModalMode('session');
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#395243] hover:bg-[#4a6855] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Registrar</span>
          </button>
        </div>

        {/* Mini weekly pattern strip */}
        <div className="mt-4 p-3 rounded-2xl bg-[#f5f0e7] border border-[#e3e8dd]">
          <div className="flex items-center justify-between text-[11px] text-[#5a7060] mb-2 tabular-nums">
            <span>Seus padrões</span>
            <span>
              {patterns.peakHour !== null ? `Pico: ${patterns.peakHour}h` : 'Sem registros'}
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1.5 items-end h-11">
            {patterns.weekdayCounts.map((count, idx) => {
              const heightPct =
                patterns.maxWeekdayCount > 0 && count > 0
                  ? Math.max(24, Math.round((count / patterns.maxWeekdayCount) * 100))
                  : 16;
              return (
                <div
                  key={idx}
                  title={`${count} ${count === 1 ? 'sessão' : 'sessões'}`}
                  className="flex flex-col items-center justify-end h-full gap-1"
                >
                  <div className="w-full flex-1 flex items-end">
                    <div
                      className={`w-full rounded ${
                        count > 0 ? 'bg-[#395243]' : 'bg-[#d7ded2]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-medium text-[#687b6b] leading-none">
                    {BRISA_WEEKDAY_INITIALS[idx]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Latest entries */}
        <div className="mt-4 space-y-2">
          {recentEntries.length === 0 ? (
            <p className="py-3 text-center text-xs text-slate-400">
              Nenhuma sessão registrada ainda. Clique em &quot;+ Registrar&quot;.
            </p>
          ) : (
            recentEntries.map((entry) => {
              if (entry.kind === 'session') {
                const s = entry.item;
                const subtitle = [s.material, ...(s.effects.length > 0 ? [s.effects.join(', ')] : [])].join(' · ');
                return (
                  <div
                    key={`s-${s.id}`}
                    className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-[#faf4e8] border border-[#e8ede4]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[#e6ede3] text-[#395243] flex items-center justify-center shrink-0">
                        <Cigarette className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#395243] truncate tabular-nums">
                          {s.type}
                          {s.grams > 0 ? ` · ${formatGramsPT(s.grams)}` : ''}
                        </p>
                        <p className="text-[11px] text-[#627666] truncate">{subtitle}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end shrink-0 gap-0.5">
                      <button
                        type="button"
                        onClick={() => onToggleSessionFavorite(s.id)}
                        aria-label="Favoritar"
                        className="text-slate-400 hover:text-amber-500 cursor-pointer"
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${
                            s.favorite ? 'fill-amber-400 text-amber-500' : ''
                          }`}
                        />
                      </button>
                      <span className="text-[10px] text-[#687b6b] tabular-nums">{s.time}</span>
                    </div>
                  </div>
                );
              }

              const p = entry.item;
              return (
                <div
                  key={`p-${p.id}`}
                  className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-[#faf4e8] border border-[#e8ede4]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-800 flex items-center justify-center shrink-0">
                      <ShoppingBag className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#395243] truncate tabular-nums">
                        {p.title?.trim() || 'Compra'} · {formatGramsPT(p.grams)}
                      </p>
                      <p className="text-[11px] text-[#627666] truncate tabular-nums">
                        {p.material}
                        {p.price > 0 ? ` · ${formatBRL(p.price)}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end shrink-0 gap-0.5">
                    <button
                      type="button"
                      onClick={() => onTogglePurchaseFavorite(p.id)}
                      aria-label="Favoritar"
                      className="text-slate-400 hover:text-amber-500 cursor-pointer"
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${
                          p.favorite ? 'fill-amber-400 text-amber-500' : ''
                        }`}
                      />
                    </button>
                    <span className="text-[10px] text-[#687b6b] tabular-nums">{p.time}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-rose-100/80 flex items-center justify-between">
        <span className="text-[11px] text-slate-400 tabular-nums">
          {sessions.length} {sessions.length === 1 ? 'sessão' : 'sessões'} · {purchases.length}{' '}
          {purchases.length === 1 ? 'compra' : 'compras'}
        </span>
        <button
          type="button"
          onClick={onOpenBrisaTab}
          className="text-xs font-semibold text-[#395243] hover:underline underline-offset-2 cursor-pointer"
        >
          Ver aba Brisa
        </button>
      </div>

      <BrisaEntryModal
        isOpen={modalOpen}
        initialMode={modalMode}
        todayISO={todayISO}
        onClose={() => setModalOpen(false)}
        onSaveSession={(input) => onAddSession(input)}
        onSavePurchase={(input) => onAddPurchase(input)}
      />
    </section>
  );
}
