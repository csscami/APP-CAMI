import React, { useState } from 'react';
import { Calendar, Check, CheckSquare, Pencil, SlidersHorizontal, Sparkles } from 'lucide-react';
import { UserProfile } from '../../types/lifeos';
import { getGreetingPT } from '../../utils/formatters';

interface WelcomeCardProps {
  profile: UserProfile;
  eventsTodayCount: number;
  pendingTasksCount: number;
  habitsDoneToday: number;
  totalHabits: number;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onOpenSettings: () => void;
}

const WEEKDAYS_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function WelcomeCard({
  profile,
  eventsTodayCount,
  pendingTasksCount,
  habitsDoneToday,
  totalHabits,
  onUpdateProfile,
  onOpenSettings,
}: WelcomeCardProps) {
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.name);

  const now = new Date();
  const weekdayShort = WEEKDAYS_SHORT[now.getDay()];
  const monthLabel = now.toLocaleDateString('pt-BR', { month: 'long' });
  const monthCapitalized = monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1);
  const dayNum = now.getDate();
  const yearNum = now.getFullYear();

  const greeting = getGreetingPT(now);

  const saveName = () => {
    const clean = nameDraft.trim();
    if (clean) {
      onUpdateProfile({ name: clean });
    } else {
      setNameDraft(profile.name);
    }
    setEditingName(false);
  };

  return (
    <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
      {/* Top row: Weekday + Date */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2">
          <h2 className="font-display text-4xl font-bold tracking-tight text-slate-900 leading-none">
            {weekdayShort}
          </h2>
          <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-rose-500 mt-1" />
        </div>

        <div className="text-right text-xs text-slate-400 leading-snug tabular-nums">
          <p className="font-medium text-slate-500">
            {monthCapitalized} {dayNum}
          </p>
          <p>{yearNum}</p>
        </div>
      </div>

      {/* Middle: Dynamic greeting + summary */}
      <div className="my-6">
        {editingName ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveName();
            }}
            className="flex items-center gap-2 flex-wrap"
          >
            <span className="text-xl font-medium text-slate-700">{greeting},</span>
            <input
              type="text"
              autoFocus
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              onBlur={saveName}
              aria-label="Editar seu nome"
              className="text-xl font-semibold text-slate-900 bg-rose-50/70 border border-rose-300 rounded-lg px-2 py-0.5 w-36 focus:outline-none focus:ring-2 focus:ring-rose-600"
            />
            <button
              type="submit"
              aria-label="Salvar nome"
              className="p-1.5 rounded-lg bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
            >
              <Check className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <h1 className="text-xl sm:text-[22px] font-normal text-slate-700 leading-relaxed text-balance">
            {greeting},{' '}
            <button
              type="button"
              onClick={() => {
                setNameDraft(profile.name);
                setEditingName(true);
              }}
              title="Clique para editar seu nome"
              className="inline-flex items-center gap-1 font-semibold text-slate-900 hover:text-rose-700 transition-colors cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 rounded"
            >
              <span>{profile.name}</span>
              <Pencil className="w-3.5 h-3.5 text-rose-300 group-hover:text-rose-600 transition-colors" />
            </button>
            . Você tem{' '}
            <span className="inline-flex items-center gap-1 font-semibold text-slate-900 tabular-nums">
              <Calendar className="w-4 h-4 text-rose-600 inline" />
              {eventsTodayCount} {eventsTodayCount === 1 ? 'reunião' : 'reuniões'}
            </span>
            ,{' '}
            <span className="inline-flex items-center gap-1 font-semibold text-slate-900 tabular-nums">
              <CheckSquare className="w-4 h-4 text-pink-600 inline" />
              {pendingTasksCount} {pendingTasksCount === 1 ? 'tarefa' : 'tarefas'}
            </span>{' '}
            e{' '}
            <span className="inline-flex items-center gap-1 font-semibold text-slate-900 tabular-nums">
              <Sparkles className="w-4 h-4 text-amber-500 inline" />
              {habitsDoneToday}/{totalHabits} hábitos
            </span>{' '}
            hoje.
          </h1>
        )}
      </div>

      {/* Bottom subtle status + settings shortcut */}
      <div className="pt-3 border-t border-rose-100/80 flex items-center justify-between text-xs text-slate-400">
        <span>
          {eventsTodayCount === 0
            ? 'Você está com o dia livre de reuniões hoje.'
            : `${eventsTodayCount} compromisso(s) agendado(s) para hoje.`}
        </span>
        <button
          type="button"
          onClick={onOpenSettings}
          title="Abrir ajustes"
          aria-label="Abrir ajustes"
          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
