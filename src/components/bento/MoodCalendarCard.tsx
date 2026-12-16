import React, { useState } from 'react';
import { Calendar, CheckCircle2, Circle, Plus } from 'lucide-react';
import { MoodEntry, MoodKey, ScheduleEvent, TaskItem } from '../../types/lifeos';
import { addDaysISO, formatDateISO } from '../../data/initialState';
import { MOOD_OPTIONS } from '../../utils/formatters';

interface MoodCalendarCardProps {
  moods: Record<string, MoodEntry>;
  events: ScheduleEvent[];
  tasks: TaskItem[];
  selectedDateISO?: string;
  onSelectDate?: (dateISO: string) => void;
  onSelectMood: (dateStr: string, mood: MoodKey) => void;
  onToggleTask: (taskId: string) => void;
  onOpenAddBlock?: (dateISO: string) => void;
}

const WEEKDAY_HEADERS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

function getTaskDateISO(task: TaskItem, now: Date): string {
  const todayISO = formatDateISO(now);
  if (task.deadline === 'Hoje') return todayISO;
  if (task.deadline === 'Amanhã') return addDaysISO(now, 1);
  if (task.deadline === 'Atrasada') {
    return task.createdAt && task.createdAt < todayISO ? task.createdAt : addDaysISO(now, -1);
  }
  return task.createdAt || addDaysISO(now, 2);
}

export function MoodCalendarCard({
  moods,
  events,
  tasks,
  selectedDateISO: controlledSelectedDateISO,
  onSelectDate,
  onSelectMood,
  onToggleTask,
  onOpenAddBlock,
}: MoodCalendarCardProps) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const todayISO = formatDateISO(now);
  const todayDate = now.getDate();

  const [internalSelectedDateISO, setInternalSelectedDateISO] = useState<string>(todayISO);
  const [moodPickerOpen, setMoodPickerOpen] = useState<boolean>(false);

  const selectedDateISO = controlledSelectedDateISO ?? internalSelectedDateISO;
  const handleSelectDay = (dateISO: string) => {
    if (onSelectDate) {
      onSelectDate(dateISO);
    } else {
      setInternalSelectedDateISO(dateISO);
    }
    setMoodPickerOpen(false);
  };

  const monthName = now.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const formattedMonth = monthName.charAt(0).toUpperCase() + monthName.slice(1);

  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  // Events and tasks for the selected day
  const selectedEvents = events
    .filter((e) => e.date === selectedDateISO)
    .sort((a, b) => a.time.localeCompare(b.time));
  const selectedTasks = tasks.filter((t) => getTaskDateISO(t, now) === selectedDateISO);

  const selectedMoodEntry = moods[selectedDateISO];
  const selectedMoodMeta = MOOD_OPTIONS.find((m) => m.key === selectedMoodEntry?.mood);

  const [, selM, selD] = selectedDateISO.split('-').map(Number);
  const selectedDateLabel = new Date(year, (selM || month + 1) - 1, selD || todayDate).toLocaleDateString(
    'pt-BR',
    { day: '2-digit', month: 'short' }
  );

  const isSelectedFuture = selectedDateISO > todayISO;

  return (
    <section className="bg-white text-slate-900 rounded-[20px] border border-rose-200/75 overflow-hidden flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
      {/* Subtle top gradient bar */}
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-r from-pink-400 via-rose-500 to-amber-300"
      />

      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">Este mês</h2>
              <p className="text-xs text-slate-400">{formattedMonth}</p>
            </div>

            <button
              type="button"
              disabled={isSelectedFuture}
              onClick={() => setMoodPickerOpen((prev) => !prev)}
              title="Registrar humor do dia selecionado"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200/80 text-xs font-medium text-rose-950 disabled:opacity-45 transition-colors cursor-pointer"
            >
              <span>{selectedMoodMeta ? selectedMoodMeta.emoji : '🙂'}</span>
              <span>{selectedMoodMeta ? selectedMoodMeta.label : 'Humor'}</span>
            </button>
          </div>

          {/* Inline Mood Picker when open */}
          {moodPickerOpen && !isSelectedFuture && (
            <div className="mt-2.5 p-2 rounded-xl bg-rose-50/80 border border-rose-200">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-medium text-rose-900">
                  Humor em {selectedDateLabel}
                </span>
                <button
                  type="button"
                  onClick={() => setMoodPickerOpen(false)}
                  className="text-[11px] text-rose-600 hover:text-rose-800 cursor-pointer"
                >
                  Fechar
                </button>
              </div>
              <div className="grid grid-cols-5 gap-1">
                {MOOD_OPTIONS.map((opt) => {
                  const isSelected = moods[selectedDateISO]?.mood === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => {
                        onSelectMood(selectedDateISO, opt.key);
                        setMoodPickerOpen(false);
                      }}
                      className={`py-1 rounded-lg flex flex-col items-center gap-0.5 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-rose-600 text-white'
                          : 'bg-white hover:bg-rose-100 text-slate-700'
                      }`}
                    >
                      <span className="text-sm leading-none">{opt.emoji}</span>
                      <span className="text-[9px] truncate max-w-full px-0.5">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Monthly Calendar Grid with visible day numbers + event/task markers */}
          <div className="mt-3">
            <div className="grid grid-cols-7 gap-1 mb-1">
              {WEEKDAY_HEADERS.map((w, idx) => (
                <div
                  key={idx}
                  className="text-center text-[10px] font-semibold text-slate-400 py-0.5"
                >
                  {w}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {cells.map((day, idx) => {
                if (!day) return <div key={`empty-${idx}`} className="h-8" />;
                const dateISO = formatDateISO(new Date(year, month, day));
                const dayEventsCount = events.filter((e) => e.date === dateISO).length;
                const dayTasksCount = tasks.filter((t) => getTaskDateISO(t, now) === dateISO).length;
                const hasEvent = dayEventsCount > 0;
                const hasTask = dayTasksCount > 0;
                const hasAnything = hasEvent || hasTask;

                const isToday = day === todayDate;
                const isSelected = selectedDateISO === dateISO;

                return (
                  <button
                    key={dateISO}
                    type="button"
                    onClick={() => handleSelectDay(dateISO)}
                    aria-pressed={isSelected}
                    title={`Dia ${day}${hasEvent ? ` · ${dayEventsCount} evento(s)` : ''}${
                      hasTask ? ` · ${dayTasksCount} tarefa(s)` : ''
                    }`}
                    className={`h-8 rounded-lg flex flex-col items-center justify-center text-xs tabular-nums transition-colors cursor-pointer relative ${
                      isSelected
                        ? 'bg-rose-600 text-white font-semibold shadow-xs'
                        : isToday
                        ? 'ring-2 ring-rose-500 bg-rose-50 text-rose-800 font-bold'
                        : hasAnything
                        ? 'bg-rose-50/85 border border-rose-200/80 text-rose-950 font-medium hover:bg-rose-100'
                        : 'text-slate-600 hover:bg-rose-50/50'
                    }`}
                  >
                    <span className="leading-none">{day}</span>
                    {hasAnything && (
                      <span className="flex items-center gap-0.5 mt-0.5">
                        {hasEvent && (
                          <span
                            className={`w-1 h-1 rounded-full ${
                              isSelected ? 'bg-white' : 'bg-rose-600'
                            }`}
                          />
                        )}
                        {hasTask && (
                          <span
                            className={`w-1 h-1 rounded-full ${
                              isSelected ? 'bg-amber-200' : 'bg-amber-500'
                            }`}
                          />
                        )}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Selected Day Events & Tasks Details */}
        <div className="pt-2.5 border-t border-rose-100">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-900">{selectedDateLabel}</span>
              <span className="text-slate-400">·</span>
              <span className="text-[11px] text-slate-500 tabular-nums">
                {selectedEvents.length} evento(s), {selectedTasks.length} tarefa(s)
              </span>
            </div>

            {onOpenAddBlock && (
              <button
                type="button"
                onClick={() => onOpenAddBlock(selectedDateISO)}
                title="Adicionar evento neste dia"
                className="inline-flex items-center gap-0.5 text-[11px] font-medium text-rose-700 hover:text-rose-900 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Evento</span>
              </button>
            )}
          </div>

          <div className="max-h-24 overflow-y-auto space-y-1.5 pr-0.5">
            {selectedEvents.length === 0 && selectedTasks.length === 0 ? (
              <p className="text-xs text-slate-400 py-1">
                Nenhum evento ou tarefa marcado neste dia.
              </p>
            ) : (
              <>
                {selectedEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="flex items-center justify-between gap-2 px-2 py-1 rounded-lg bg-rose-50/70 text-xs"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Calendar className="w-3 h-3 text-rose-600 shrink-0" />
                      <span className="font-mono text-[11px] text-rose-800 tabular-nums shrink-0">
                        {evt.time}
                      </span>
                      <span className="text-slate-800 font-medium truncate">{evt.title}</span>
                    </div>
                    <span className="text-[10px] text-rose-700/80 shrink-0">{evt.category}</span>
                  </div>
                ))}

                {selectedTasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    className="w-full flex items-center justify-between gap-2 px-2 py-1 rounded-lg bg-amber-50/70 hover:bg-amber-100/60 text-left text-xs transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      {task.completed ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      )}
                      <span
                        className={`truncate ${
                          task.completed ? 'line-through text-slate-400' : 'text-slate-800'
                        }`}
                      >
                        {task.title}
                      </span>
                    </div>
                    <span className="text-[10px] text-amber-700 shrink-0">Tarefa</span>
                  </button>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
