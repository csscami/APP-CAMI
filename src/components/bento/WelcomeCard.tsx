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
    <section className="tarot-parchment relative overflow-hidden rounded-[22px] border-[1.5px] border-[#241b1e]/80 p-6 flex flex-col justify-between shadow-[4px_4px_0_rgba(36,27,30,0.09),0_10px_24px_rgba(92,56,68,0.08)]">
      {/* Cantos ornamentais delicados inspirados no cartão antigo de referência */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t border-l border-[#241b1e]/45"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t border-r border-[#241b1e]/45"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b border-l border-[#241b1e]/45"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b border-r border-[#241b1e]/45"
      />

      {/* Topo: dia da semana serifado + carimbo de data */}
      <div className="relative z-10 flex items-start justify-between gap-4">
        <div className="flex items-baseline gap-2">
          <h2 className="font-tarot-serif text-[46px] font-bold tracking-tight text-[#231b1e] leading-none">
            {weekdayShort}
          </h2>
          <span aria-hidden="true" className="text-[#9d3a49] text-sm">
            ✦
          </span>
        </div>

        <div className="text-right font-mono text-[10.5px] leading-snug tabular-nums px-2.5 py-1 tarot-ink-stamp uppercase">
          <p className="font-semibold">
            {monthCapitalized} {dayNum}
          </p>
          <p className="text-[9.5px] opacity-85">{yearNum}</p>
        </div>
      </div>

      {/* Meio: saudação com nome em caligrafia romântica */}
      <div className="relative z-10 my-5">
        {editingName ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveName();
            }}
            className="flex items-center gap-2 flex-wrap"
          >
            <span className="font-tarot-serif italic text-2xl text-[#3e2d30]">
              {greeting},
            </span>
            <input
              type="text"
              autoFocus
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              onBlur={saveName}
              aria-label="Editar seu nome"
              className="text-xl font-semibold text-[#231b1e] bg-[#fbf6ec] border border-[#241b1e]/70 rounded-lg px-2 py-0.5 w-36 focus:outline-none focus:ring-2 focus:ring-[#9d3a49]"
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
          <h1 className="font-tarot-serif text-[23px] sm:text-[25px] font-medium text-[#3b2b2e] leading-[1.38] text-balance">
            <span className="italic">{greeting},</span>{' '}
            <button
              type="button"
              onClick={() => {
                setNameDraft(profile.name);
                setEditingName(true);
              }}
              title="Clique para editar seu nome"
              className="inline-flex items-baseline gap-1 font-tarot-script text-[40px] leading-[0.8] font-normal text-[#231b1e] hover:text-[#9d3a49] transition-colors cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9d3a49] rounded px-0.5"
            >
              <span>{profile.name}</span>
              <Pencil className="w-3 h-3 text-[#b58d99] group-hover:text-[#9d3a49] transition-colors self-center" />
            </button>
            . Você tem{' '}
            <span className="inline-flex items-center gap-1 font-semibold text-[#231b1e] tabular-nums">
              <Calendar className="w-3.5 h-3.5 text-[#9d3a49] inline" />
              {eventsTodayCount} {eventsTodayCount === 1 ? 'reunião' : 'reuniões'}
            </span>
            ,{' '}
            <span className="inline-flex items-center gap-1 font-semibold text-[#231b1e] tabular-nums">
              <CheckSquare className="w-3.5 h-3.5 text-[#a3536b] inline" />
              {pendingTasksCount} {pendingTasksCount === 1 ? 'tarefa' : 'tarefas'}
            </span>{' '}
            e{' '}
            <span className="inline-flex items-center gap-1 font-semibold text-[#231b1e] tabular-nums">
              <Sparkles className="w-3.5 h-3.5 text-[#a47b40] inline" />
              {habitsDoneToday}/{totalHabits} hábitos
            </span>{' '}
            hoje.
          </h1>
        )}
      </div>

      {/* Rodapé com divisória tracejada de caderno + atalho de ajustes */}
      <div className="relative z-10 pt-3 border-t border-dashed border-[#241b1e]/30 flex items-center justify-between text-[11px] font-mono text-[#6e5756]">
        <span>
          {eventsTodayCount === 0
            ? 'Dia livre de reuniões hoje.'
            : `${eventsTodayCount} compromisso(s) hoje.`}
        </span>
        <button
          type="button"
          onClick={onOpenSettings}
          title="Abrir ajustes"
          aria-label="Abrir ajustes"
          className="p-1.5 rounded-lg text-[#6e5756] hover:text-[#9d3a49] hover:bg-[#f1dfe4] transition-colors cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
