import React, { useMemo, useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { ScheduleEvent } from '../../types/lifeos';
import { formatDateISO } from '../../data/initialState';

interface WeeklyAgendaCardProps {
  events: ScheduleEvent[];
  onToggleEvent: (eventId: string) => void;
  onDeleteEvent: (eventId: string) => void;
  onOpenAddBlock: (selectedDateISO: string) => void;
}

const WEEK_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const CATEGORY_COLORS: Record<ScheduleEvent['category'], string> = {
  Trabalho: 'text-slate-700',
  Pessoal: 'text-indigo-600',
  Saúde: 'text-emerald-600',
  Estudos: 'text-amber-600',
};

export function WeeklyAgendaCard({
  events,
  onToggleEvent,
  onDeleteEvent,
  onOpenAddBlock,
}: WeeklyAgendaCardProps) {
  const today = new Date();
  const todayISO = formatDateISO(today);

  const [selectedDateISO, setSelectedDateISO] = useState<string>(todayISO);

  // Build Sunday -> Saturday for current week
  const weekDays = useMemo(() => {
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      return {
        label: WEEK_LABELS[i],
        dayNum: d.getDate(),
        iso: formatDateISO(d),
      };
    });
  }, [todayISO]);

  const dayEvents = events
    .filter((e) => e.date === selectedDateISO)
    .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Agenda semanal
            </h2>
            <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
              {dayEvents.length} {dayEvents.length === 1 ? 'bloco' : 'blocos'} no dia
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenAddBlock(selectedDateISO)}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Bloco</span>
          </button>
        </div>

        {/* Dom - Sáb Selector */}
        <div className="mt-4 grid grid-cols-7 gap-1">
          {weekDays.map((wd) => {
            const count = events.filter((e) => e.date === wd.iso).length;
            const isSelected = selectedDateISO === wd.iso;
            const isToday = wd.iso === todayISO;

            return (
              <button
                key={wd.iso}
                type="button"
                onClick={() => setSelectedDateISO(wd.iso)}
                className={`py-2 rounded-xl flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-rose-600 text-white'
                    : isToday
                    ? 'bg-rose-50 text-rose-950 hover:bg-rose-100'
                    : 'hover:bg-rose-50/60 text-slate-600'
                }`}
              >
                <span
                  className={`text-[10px] font-medium ${
                    isSelected ? 'text-rose-100' : 'text-slate-400'
                  }`}
                >
                  {wd.label}
                </span>
                <span className="text-xs font-semibold tabular-nums">{wd.dayNum}</span>
                {/* Visual indicator for appointments */}
                <span
                  aria-label={count > 0 ? `${count} compromissos` : 'Sem compromissos'}
                  className={`h-1 rounded-full transition-all ${
                    count > 0
                      ? isSelected
                        ? 'w-3 bg-white'
                        : 'w-3 bg-rose-500'
                      : 'w-1 bg-transparent'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Day Events */}
        <div className="mt-4 divide-y divide-rose-100/70 max-h-[195px] overflow-y-auto pr-1">
          {dayEvents.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-xs text-slate-400">Dia livre até o momento.</p>
              <button
                type="button"
                onClick={() => onOpenAddBlock(selectedDateISO)}
                className="mt-1.5 text-xs font-semibold text-slate-900 underline underline-offset-4 cursor-pointer"
              >
                Adicionar bloco
              </button>
            </div>
          ) : (
            dayEvents.map((evt) => (
              <div
                key={evt.id}
                className="py-2.5 flex items-center justify-between gap-2 group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => onToggleEvent(evt.id)}
                    aria-label={`Marcar evento ${evt.title}`}
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 cursor-pointer ${
                      evt.completed
                        ? 'bg-rose-600 border-rose-600 text-white'
                        : 'border-rose-300 hover:border-rose-600'
                    }`}
                  >
                    {evt.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </button>

                  <span className="font-mono text-xs font-medium text-slate-500 tabular-nums shrink-0">
                    {evt.time}
                  </span>

                  <div className="min-w-0">
                    <p
                      className={`text-xs font-medium truncate ${
                        evt.completed ? 'line-through text-slate-400' : 'text-slate-800'
                      }`}
                    >
                      {evt.title}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      <span className={CATEGORY_COLORS[evt.category]}>{evt.category}</span>
                      {' · '}
                      <span className="tabular-nums">{evt.durationMinutes} min</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteEvent(evt.id)}
                  aria-label={`Remover evento ${evt.title}`}
                  className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 rounded text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
