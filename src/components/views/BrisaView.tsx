import React, { useMemo, useState } from 'react';
import { Cigarette, Flame, Pencil, Plus, ShoppingBag, Star, Trash2 } from 'lucide-react';
import { BrisaPurchaseItem, BrisaSessionItem } from '../../types/lifeos';
import { addDaysISO, formatDateISO } from '../../data/initialState';
import { formatBRL } from '../../utils/formatters';
import {
  BRISA_WEEKDAY_INITIALS,
  computeBrisaPatterns,
  formatBrisaGroupDate,
  formatGramsPT,
  getHourCellColor,
} from '../../utils/brisaMeta';
import { BrisaEntryModal, BrisaModalMode } from '../BrisaEntryModal';

interface BrisaViewProps {
  sessions: BrisaSessionItem[];
  purchases: BrisaPurchaseItem[];
  todayISO?: string;
  onAddSession: (input: Omit<BrisaSessionItem, 'id'>) => void;
  onUpdateSession: (id: string, patch: Partial<Omit<BrisaSessionItem, 'id'>>) => void;
  onToggleSessionFavorite: (id: string) => void;
  onDeleteSession: (id: string) => void;
  onAddPurchase: (input: Omit<BrisaPurchaseItem, 'id'>) => void;
  onUpdatePurchase: (id: string, patch: Partial<Omit<BrisaPurchaseItem, 'id'>>) => void;
  onTogglePurchaseFavorite: (id: string) => void;
  onDeletePurchase: (id: string) => void;
}

type BrisaFilter = 'Tudo' | 'Sessões' | 'Compras';

type TimelineEntry =
  | { kind: 'session'; id: string; date: string; time: string; item: BrisaSessionItem }
  | { kind: 'purchase'; id: string; date: string; time: string; item: BrisaPurchaseItem };

export function BrisaView({
  sessions,
  purchases,
  todayISO: todayProp,
  onAddSession,
  onUpdateSession,
  onToggleSessionFavorite,
  onDeleteSession,
  onAddPurchase,
  onUpdatePurchase,
  onTogglePurchaseFavorite,
  onDeletePurchase,
}: BrisaViewProps) {
  const todayISO = todayProp ?? formatDateISO(new Date());
  const currentMonthPrefix = todayISO.slice(0, 7);

  const [filter, setFilter] = useState<BrisaFilter>('Tudo');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<BrisaModalMode>('session');
  const [editingSession, setEditingSession] = useState<BrisaSessionItem | null>(null);
  const [editingPurchase, setEditingPurchase] = useState<BrisaPurchaseItem | null>(null);

  const openNewModal = (mode: BrisaModalMode) => {
    setEditingSession(null);
    setEditingPurchase(null);
    setModalMode(mode);
    setModalOpen(true);
  };

  const openEditSession = (session: BrisaSessionItem) => {
    setEditingPurchase(null);
    setEditingSession(session);
    setModalMode('session');
    setModalOpen(true);
  };

  const openEditPurchase = (purchase: BrisaPurchaseItem) => {
    setEditingSession(null);
    setEditingPurchase(purchase);
    setModalMode('purchase');
    setModalOpen(true);
  };

  const patterns = useMemo(() => computeBrisaPatterns(sessions), [sessions]);

  const stats = useMemo(() => {
    const todaySessions = sessions.filter((s) => s.date === todayISO);
    const todayGrams = todaySessions.reduce((acc, s) => acc + (s.grams || 0), 0);

    const todayDate = new Date(`${todayISO}T12:00:00`);
    const last7Set = new Set<string>();
    for (let i = -6; i <= 0; i++) {
      last7Set.add(addDaysISO(todayDate, i));
    }
    const weekSessions = sessions.filter((s) => last7Set.has(s.date));
    const weekGrams = weekSessions.reduce((acc, s) => acc + (s.grams || 0), 0);

    const monthPurchases = purchases.filter((p) => (p.date || '').startsWith(currentMonthPrefix));
    const monthSpent = monthPurchases.reduce((acc, p) => acc + (p.price || 0), 0);

    const totalBoughtGrams = purchases.reduce((acc, p) => acc + (p.grams || 0), 0);
    const totalUsedGrams = sessions.reduce((acc, s) => acc + (s.grams || 0), 0);

    return {
      todayCount: todaySessions.length,
      todayGrams,
      weekCount: weekSessions.length,
      weekGrams,
      monthSpent,
      monthPurchasesCount: monthPurchases.length,
      hasPurchases: purchases.length > 0,
      estimatedStockGrams: totalBoughtGrams - totalUsedGrams,
      totalUsedGrams,
    };
  }, [sessions, purchases, todayISO, currentMonthPrefix]);

  const groupedEntries = useMemo(() => {
    const entries: TimelineEntry[] = [];

    if (filter === 'Tudo' || filter === 'Sessões') {
      for (const s of sessions) {
        if (onlyFavorites && !s.favorite) continue;
        entries.push({ kind: 'session', id: s.id, date: s.date, time: s.time, item: s });
      }
    }

    if (filter === 'Tudo' || filter === 'Compras') {
      for (const p of purchases) {
        if (onlyFavorites && !p.favorite) continue;
        entries.push({ kind: 'purchase', id: p.id, date: p.date, time: p.time, item: p });
      }
    }

    entries.sort((a, b) => {
      const dateCmp = (b.date || '').localeCompare(a.date || '');
      if (dateCmp !== 0) return dateCmp;
      return (b.time || '').localeCompare(a.time || '');
    });

    const groups = new Map<string, TimelineEntry[]>();
    for (const entry of entries) {
      const list = groups.get(entry.date) ?? [];
      list.push(entry);
      groups.set(entry.date, list);
    }

    return [...groups.entries()].map(([date, items]) => ({
      date,
      label: formatBrisaGroupDate(date, todayISO),
      items,
      dayGrams: items
        .filter((i): i is Extract<TimelineEntry, { kind: 'session' }> => i.kind === 'session')
        .reduce((acc, s) => acc + (s.item.grams || 0), 0),
    }));
  }, [sessions, purchases, filter, onlyFavorites, todayISO]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Brisa</h1>
          <p className="text-sm text-slate-500 mt-1">
            Registre sessões, acompanhe seus padrões por dia e horário e controle compras.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openNewModal('purchase')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#163A22] bg-white border border-[#C8DAC2] hover:bg-[#F1F6EE] rounded-xl transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Compra</span>
          </button>
          <button
            type="button"
            onClick={() => openNewModal('session')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#163A22] hover:bg-[#1F4E2E] rounded-xl transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Registrar sessão</span>
          </button>
        </div>
      </div>

      {/* Compact Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <section className="bg-white rounded-[20px] border border-[#DCE6D8] p-4 shadow-[0_1px_2px_rgba(22,58,34,0.04)]">
          <span className="text-xs text-slate-500">Hoje</span>
          <p className="font-display text-xl font-bold text-[#163A22] mt-1 tabular-nums">
            {stats.todayCount} {stats.todayCount === 1 ? 'sessão' : 'sessões'}
          </p>
          <p className="text-[11px] text-[#5B7562] mt-0.5 tabular-nums">
            {formatGramsPT(stats.todayGrams)} no total
          </p>
        </section>

        <section className="bg-white rounded-[20px] border border-[#DCE6D8] p-4 shadow-[0_1px_2px_rgba(22,58,34,0.04)]">
          <span className="text-xs text-slate-500">Últimos 7 dias</span>
          <p className="font-display text-xl font-bold text-[#163A22] mt-1 tabular-nums">
            {stats.weekCount} {stats.weekCount === 1 ? 'sessão' : 'sessões'}
          </p>
          <p className="text-[11px] text-[#5B7562] mt-0.5 tabular-nums">
            {formatGramsPT(stats.weekGrams)} consumidos
          </p>
        </section>

        <section className="bg-white rounded-[20px] border border-[#DCE6D8] p-4 shadow-[0_1px_2px_rgba(22,58,34,0.04)]">
          <span className="text-xs text-slate-500">Compras no mês</span>
          <p className="font-display text-xl font-bold text-[#163A22] mt-1 tabular-nums">
            {formatBRL(stats.monthSpent)}
          </p>
          <p className="text-[11px] text-[#5B7562] mt-0.5 tabular-nums">
            {stats.monthPurchasesCount}{' '}
            {stats.monthPurchasesCount === 1 ? 'compra registrada' : 'compras registradas'}
          </p>
        </section>

        <section className="bg-white rounded-[20px] border border-[#DCE6D8] p-4 shadow-[0_1px_2px_rgba(22,58,34,0.04)]">
          <span className="text-xs text-slate-500">
            {stats.hasPurchases ? 'Estoque estimado' : 'Total registrado'}
          </span>
          <p className="font-display text-xl font-bold text-[#163A22] mt-1 tabular-nums">
            {stats.hasPurchases
              ? formatGramsPT(Math.max(0, stats.estimatedStockGrams))
              : formatGramsPT(stats.totalUsedGrams)}
          </p>
          <p className="text-[11px] text-[#5B7562] mt-0.5 tabular-nums">
            {stats.hasPurchases
              ? stats.estimatedStockGrams < 0
                ? 'Acima das compras anotadas'
                : 'Compras menos sessões'
              : `${sessions.length} ${sessions.length === 1 ? 'sessão' : 'sessões'} no histórico`}
          </p>
        </section>
      </div>

      {/* Seus padrões card (matching reference layout) */}
      <section className="bg-white rounded-[24px] border border-[#DCE6D8] p-6 shadow-[0_2px_8px_rgba(22,58,34,0.05)]">
        <div className="mb-5">
          <h2 className="font-display text-lg font-bold text-[#163A22]">Seus padrões</h2>
          <p className="text-sm text-[#4A6150] mt-0.5 tabular-nums">
            {patterns.mostActiveWeekdayLabel || patterns.peakHour !== null ? (
              <>
                Dia mais ativo:{' '}
                <strong className="font-semibold text-[#163A22]">
                  {patterns.mostActiveWeekdayLabel ?? '—'}
                </strong>
                {' · '}
                Pico:{' '}
                <strong className="font-semibold text-[#163A22]">
                  {patterns.peakHour !== null ? `${patterns.peakHour}h` : '—'}
                </strong>
              </>
            ) : (
              'Registre suas sessões para visualizar os dias e horários mais ativos.'
            )}
          </p>
        </div>

        {/* 7-day rounded bars */}
        <div className="grid grid-cols-7 gap-3 sm:gap-5 items-end h-28 pt-2">
          {patterns.weekdayCounts.map((count, idx) => {
            const heightPct =
              patterns.maxWeekdayCount > 0 && count > 0
                ? Math.max(18, Math.round((count / patterns.maxWeekdayCount) * 100))
                : 10;
            return (
              <div
                key={idx}
                title={`${count} ${count === 1 ? 'sessão' : 'sessões'}`}
                className="flex flex-col items-center justify-end h-full gap-2"
              >
                <div className="w-full flex-1 flex items-end justify-center">
                  <div
                    className={`w-full max-w-[92px] rounded-lg transition-all duration-300 ${
                      count > 0 ? 'bg-[#163A22]' : 'bg-[#D7E2D4]'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span className="text-xs font-medium text-[#4A6150]">
                  {BRISA_WEEKDAY_INITIALS[idx]}
                </span>
              </div>
            );
          })}
        </div>

        {/* 24-hour heatmap strip */}
        <div className="mt-6">
          <div className="grid grid-cols-24 gap-1 sm:gap-1.5 items-center">
            {patterns.hourCounts.map((count, hour) => (
              <div
                key={hour}
                title={`${hour}h: ${count} ${count === 1 ? 'sessão' : 'sessões'}`}
                className="h-7 sm:h-8 rounded-md transition-colors"
                style={{ backgroundColor: getHourCellColor(count, patterns.maxHourCount) }}
              />
            ))}
          </div>
          <div className="flex items-center justify-between text-[11px] font-medium text-[#5B7562] mt-2 tabular-nums">
            <span>0h</span>
            <span>6h</span>
            <span>12h</span>
            <span>18h</span>
            <span>23h</span>
          </div>
        </div>
      </section>

      {/* Filter Pills (matching reference layout) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setFilter('Tudo')}
            className={`px-5 py-2 text-sm font-semibold rounded-full border transition-colors cursor-pointer ${
              filter === 'Tudo'
                ? 'bg-[#163A22] text-white border-[#163A22]'
                : 'bg-white text-[#163A22] border-[#163A22]/75 hover:bg-[#F1F6EE]'
            }`}
          >
            Tudo
          </button>

          <button
            type="button"
            onClick={() => setFilter('Sessões')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-full border transition-colors cursor-pointer ${
              filter === 'Sessões'
                ? 'bg-[#163A22] text-white border-[#163A22]'
                : 'bg-white text-[#163A22] border-[#163A22]/75 hover:bg-[#F1F6EE]'
            }`}
          >
            <Flame className="w-4 h-4" />
            <span>Sessões</span>
          </button>

          <button
            type="button"
            onClick={() => setFilter('Compras')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-full border transition-colors cursor-pointer ${
              filter === 'Compras'
                ? 'bg-[#163A22] text-white border-[#163A22]'
                : 'bg-white text-[#163A22] border-[#163A22]/75 hover:bg-[#F1F6EE]'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Compras</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setOnlyFavorites((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full border transition-colors cursor-pointer ${
            onlyFavorites
              ? 'bg-amber-50 border-amber-300 text-amber-800'
              : 'bg-white border-[#DCE6D8] text-[#4A6150] hover:bg-[#F5F9F2]'
          }`}
        >
          <Star
            className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-amber-400 text-amber-500' : ''}`}
          />
          <span>Favoritos</span>
        </button>
      </div>

      {/* Chronological Feed Grouped by Day */}
      {groupedEntries.length === 0 ? (
        <section className="bg-white rounded-[24px] border border-[#DCE6D8] p-10 text-center shadow-[0_1px_2px_rgba(22,58,34,0.04)]">
          <div className="w-12 h-12 rounded-2xl bg-[#E3F1DC] text-[#163A22] flex items-center justify-center mx-auto mb-3">
            <Cigarette className="w-6 h-6" />
          </div>
          <p className="font-display text-base font-semibold text-[#163A22]">
            {onlyFavorites
              ? 'Nenhum registro favoritado ainda'
              : filter === 'Compras'
              ? 'Nenhuma compra registrada ainda'
              : 'Nenhum registro por aqui ainda'}
          </p>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            Comece adicionando sua primeira sessão ou compra para montar seu histórico e padrões.
          </p>
          <button
            type="button"
            onClick={() => openNewModal(filter === 'Compras' ? 'purchase' : 'session')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#163A22] hover:bg-[#1F4E2E] rounded-xl transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{filter === 'Compras' ? 'Registrar compra' : 'Registrar sessão'}</span>
          </button>
        </section>
      ) : (
        <div className="space-y-6">
          {groupedEntries.map((group) => (
            <div key={group.date} className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-sm font-semibold text-[#3C5542]">{group.label}</h3>
                {group.dayGrams > 0 && (
                  <span className="text-xs font-medium text-[#5B7562] tabular-nums">
                    {formatGramsPT(group.dayGrams)}
                  </span>
                )}
              </div>

              <div className="space-y-2.5">
                {group.items.map((entry) => {
                  if (entry.kind === 'session') {
                    const s = entry.item;
                    const subtitleParts = [s.material];
                    if (s.effects && s.effects.length > 0) {
                      subtitleParts.push(s.effects.join(', '));
                    }
                    return (
                      <article
                        key={`s-${s.id}`}
                        className="group bg-white rounded-[20px] border border-[#E2EBDE] px-4 py-3.5 flex items-center justify-between gap-3 shadow-[0_1px_2px_rgba(22,58,34,0.03)] hover:border-[#BFD3B8] transition-colors"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-12 h-12 rounded-2xl bg-[#E3F1DC] text-[#163A22] flex items-center justify-center shrink-0">
                            <Cigarette className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[15px] font-semibold text-[#163A22] truncate tabular-nums">
                              {s.type}
                              {s.grams > 0 ? ` · ${formatGramsPT(s.grams)}` : ''}
                            </p>
                            <p className="text-xs text-[#546B59] truncate mt-0.5">
                              {subtitleParts.join(' · ')}
                            </p>
                            {s.notes && (
                              <p className="text-[11px] text-slate-400 truncate mt-0.5">
                                {s.notes}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="hidden sm:flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={() => openEditSession(s)}
                              aria-label="Editar sessão"
                              title="Editar"
                              className="p-1.5 text-slate-400 hover:text-[#163A22] hover:bg-[#F1F6EE] rounded-lg cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteSession(s.id)}
                              aria-label="Apagar sessão"
                              title="Apagar"
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex flex-col items-end gap-1">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditSession(s)}
                                aria-label="Editar sessão"
                                className="sm:hidden p-1 text-slate-400 hover:text-[#163A22] cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteSession(s.id)}
                                aria-label="Apagar sessão"
                                className="sm:hidden p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleSessionFavorite(s.id)}
                                aria-label={
                                  s.favorite ? 'Remover dos favoritos' : 'Marcar como favorito'
                                }
                                className="p-1 text-slate-400 hover:text-amber-500 transition-colors cursor-pointer"
                              >
                                <Star
                                  className={`w-4 h-4 ${
                                    s.favorite ? 'fill-amber-400 text-amber-500' : ''
                                  }`}
                                />
                              </button>
                            </div>
                            <span className="text-xs font-medium text-[#5B7562] tabular-nums">
                              {s.time}
                            </span>
                          </div>
                        </div>
                      </article>
                    );
                  }

                  const p = entry.item;
                  return (
                    <article
                      key={`p-${p.id}`}
                      className="group bg-white rounded-[20px] border border-[#E2EBDE] px-4 py-3.5 flex items-center justify-between gap-3 shadow-[0_1px_2px_rgba(22,58,34,0.03)] hover:border-[#BFD3B8] transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-800 border border-amber-200/70 flex items-center justify-center shrink-0">
                          <ShoppingBag className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[15px] font-semibold text-[#163A22] truncate tabular-nums">
                            {p.title?.trim() || 'Compra'} · {formatGramsPT(p.grams)}
                          </p>
                          <p className="text-xs text-[#546B59] truncate mt-0.5 tabular-nums">
                            {p.material}
                            {p.price > 0 ? ` · ${formatBRL(p.price)}` : ''}
                          </p>
                          {p.notes && (
                            <p className="text-[11px] text-slate-400 truncate mt-0.5">{p.notes}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="hidden sm:flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={() => openEditPurchase(p)}
                            aria-label="Editar compra"
                            title="Editar"
                            className="p-1.5 text-slate-400 hover:text-[#163A22] hover:bg-[#F1F6EE] rounded-lg cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeletePurchase(p.id)}
                            aria-label="Apagar compra"
                            title="Apagar"
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditPurchase(p)}
                              aria-label="Editar compra"
                              className="sm:hidden p-1 text-slate-400 hover:text-[#163A22] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeletePurchase(p.id)}
                              aria-label="Apagar compra"
                              className="sm:hidden p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onTogglePurchaseFavorite(p.id)}
                              aria-label={
                                p.favorite ? 'Remover dos favoritos' : 'Marcar como favorito'
                              }
                              className="p-1 text-slate-400 hover:text-amber-500 transition-colors cursor-pointer"
                            >
                              <Star
                                className={`w-4 h-4 ${
                                  p.favorite ? 'fill-amber-400 text-amber-500' : ''
                                }`}
                              />
                            </button>
                          </div>
                          <span className="text-xs font-medium text-[#5B7562] tabular-nums">
                            {p.time}
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <BrisaEntryModal
        isOpen={modalOpen}
        initialMode={modalMode}
        editingSession={editingSession}
        editingPurchase={editingPurchase}
        todayISO={todayISO}
        onClose={() => setModalOpen(false)}
        onSaveSession={(input, editId) => {
          if (editId) {
            onUpdateSession(editId, input);
          } else {
            onAddSession(input);
          }
        }}
        onSavePurchase={(input, editId) => {
          if (editId) {
            onUpdatePurchase(editId, input);
          } else {
            onAddPurchase(input);
          }
        }}
      />
    </div>
  );
}
