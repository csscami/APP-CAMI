import React, { useState } from 'react';
import { Bell, Check, Pin, Plus, Trash2 } from 'lucide-react';
import { ReminderItem } from '../../types/lifeos';

interface RemindersCardProps {
  reminders: ReminderItem[];
  onAddReminder: (text: string, pinned?: boolean) => void;
  onToggleReminder: (id: string) => void;
  onTogglePinReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  onClearDoneReminders: () => void;
  className?: string;
}

export function RemindersCard({
  reminders,
  onAddReminder,
  onToggleReminder,
  onTogglePinReminder,
  onDeleteReminder,
  onClearDoneReminders,
  className = '',
}: RemindersCardProps) {
  const [text, setText] = useState('');

  const activeCount = reminders.filter((r) => !r.done).length;
  const doneCount = reminders.length - activeCount;

  const sortedReminders = [...reminders].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
    return 0;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAddReminder(text);
    setText('');
  };

  return (
    <section
      className={`bg-white rounded-[20px] border border-rose-200/75 p-6 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)] ${className}`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-50 border border-rose-200/70 flex items-center justify-center text-rose-600 shrink-0">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 leading-tight flex items-center gap-1.5">
                <span>Lembretes</span>
                <span className="text-xs font-medium text-rose-700 tabular-nums">
                  ({activeCount})
                </span>
              </h2>
              <p className="text-xs text-slate-400">Notas rápidas para não esquecer</p>
            </div>
          </div>

          {doneCount > 0 && (
            <button
              type="button"
              onClick={onClearDoneReminders}
              className="text-[11px] font-medium text-rose-700 hover:text-rose-800 hover:underline underline-offset-2 cursor-pointer whitespace-nowrap"
            >
              Limpar feitos
            </button>
          )}
        </div>

        {/* Input rápido inline */}
        <form onSubmit={handleSubmit} className="mt-4 flex items-center gap-2">
          <input
            type="text"
            value={text}
            maxLength={240}
            onChange={(e) => setText(e.target.value)}
            placeholder="Adicionar lembrete rápido..."
            className="flex-1 min-w-0 px-3 py-2 text-xs bg-rose-50/50 border border-rose-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-600 focus:bg-white"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            aria-label="Adicionar lembrete"
            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-45 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Salvar</span>
          </button>
        </form>

        {/* Lista de lembretes */}
        <div className="mt-4 divide-y divide-rose-100/70 max-h-[240px] overflow-y-auto pr-1">
          {sortedReminders.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">
              Nenhum lembrete salvo ainda.
            </p>
          ) : (
            sortedReminders.map((reminder) => (
              <div
                key={reminder.id}
                className="py-2.5 first:pt-1 last:pb-1 flex items-start justify-between gap-2.5 group hover:bg-rose-50/40 -mx-2 px-2 rounded-xl transition-colors"
              >
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={reminder.done}
                    aria-label={`Marcar lembrete ${reminder.text}`}
                    onClick={() => onToggleReminder(reminder.id)}
                    className={`mt-0.5 w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                      reminder.done
                        ? 'bg-rose-600 border-rose-600 text-white'
                        : 'border-rose-300 bg-white hover:border-rose-600'
                    }`}
                  >
                    {reminder.done && <Check className="w-3 h-3 stroke-[2.5]" />}
                  </button>

                  <p
                    onClick={() => onToggleReminder(reminder.id)}
                    className={`text-xs leading-relaxed cursor-pointer break-words ${
                      reminder.done
                        ? 'line-through text-slate-400'
                        : 'text-slate-800 font-medium'
                    }`}
                  >
                    {reminder.text}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onTogglePinReminder(reminder.id)}
                    aria-label={reminder.pinned ? 'Desafixar lembrete' : 'Fixar lembrete'}
                    title={reminder.pinned ? 'Desafixar' : 'Fixar no topo'}
                    className={`p-1 rounded-md transition-colors cursor-pointer ${
                      reminder.pinned
                        ? 'text-rose-600 bg-rose-50 opacity-100'
                        : 'text-slate-300 hover:text-rose-600 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100'
                    }`}
                  >
                    <Pin className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteReminder(reminder.id)}
                    aria-label={`Excluir lembrete ${reminder.text}`}
                    className="p-1 rounded-md text-slate-300 hover:text-rose-600 hover:bg-rose-50 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
