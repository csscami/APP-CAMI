import React, { useState } from 'react';
import {
  CalendarPlus,
  Check,
  CheckSquare,
  Droplets,
  NotebookPen,
  Pencil,
  Plus,
  Trash2,
  Wallet,
} from 'lucide-react';
import { HabitItem } from '../../types/lifeos';
import { addDaysISO, formatDateISO } from '../../data/initialState';
import { HABIT_ICONS } from '../../utils/habitMeta';
import { QuickModalType } from '../QuickModals';

interface HabitsCardProps {
  habits: HabitItem[];
  todayISO?: string;
  onToggleHabit: (habitId: string) => void;
  onOpenQuickModal: (type: QuickModalType) => void;
  onOpenHabitManager: (editHabitId?: string) => void;
  onDeleteHabit: (habitId: string) => void;
}

export function HabitsCard({
  habits,
  todayISO: todayProp,
  onToggleHabit,
  onOpenQuickModal,
  onOpenHabitManager,
  onDeleteHabit,
}: HabitsCardProps) {
  const [editMode, setEditMode] = useState(false);

  const todayISO = todayProp ?? formatDateISO(new Date());
  const sevenDaysAgoISO = addDaysISO(new Date(`${todayISO}T12:00:00`), -6);
  const doneCount = habits.filter((h) => h.completedDates.includes(todayISO)).length;

  const radius = 25;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="flex flex-col gap-3">
      {/* Main Habits Card */}
      <section className="bg-white rounded-[20px] border border-rose-200/75 p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <h2 className="font-display text-sm font-semibold text-slate-900">Hábitos</h2>
            <span className="text-xs font-medium text-slate-400 tabular-nums">
              {doneCount}/{habits.length} hoje
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditMode((prev) => !prev)}
              aria-pressed={editMode}
              title={editMode ? 'Concluir edição' : 'Editar ou apagar hábitos'}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                editMode
                  ? 'bg-rose-600 text-white'
                  : 'text-slate-500 hover:text-rose-800 hover:bg-rose-50'
              }`}
            >
              <Pencil className="w-3 h-3" />
              <span>{editMode ? 'Concluir' : 'Editar'}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenHabitManager()}
              className="text-xs font-medium text-rose-700 hover:text-rose-900 transition-colors cursor-pointer whitespace-nowrap"
            >
              Gerenciar →
            </button>
          </div>
        </div>

        {editMode && habits.length > 0 && (
          <p className="mt-1.5 text-[11px] text-rose-700">
            Toque em um hábito para editar ou no ícone da lixeira para apagar.
          </p>
        )}

        {/* 4-column Circular Rings Grid */}
        <div className="mt-4 grid grid-cols-4 gap-3 place-items-center">
          {habits.map((habit) => {
            const isDone = habit.completedDates.includes(todayISO);
            const Icon = HABIT_ICONS[habit.icon] ?? Droplets;
            const weeklyCount = habit.completedDates.filter(
              (d) => d >= sevenDaysAgoISO && d <= todayISO
            ).length;
            const pct = isDone
              ? Math.max(0.75, Math.min(1, weeklyCount / Math.max(1, habit.targetDaysPerWeek)))
              : Math.min(0.55, weeklyCount / Math.max(1, habit.targetDaysPerWeek));
            const dashOffset = circumference * (1 - pct);

            return (
              <div key={habit.id} className="relative flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => {
                    if (editMode) {
                      onOpenHabitManager(habit.id);
                    } else {
                      onToggleHabit(habit.id);
                    }
                  }}
                  aria-pressed={!editMode ? isDone : undefined}
                  title={
                    editMode
                      ? `Editar "${habit.label}"`
                      : `${habit.label} — ${isDone ? 'Concluído hoje' : 'Clique para concluir'}`
                  }
                  className="relative flex flex-col items-center group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 rounded-full"
                >
                  <div className="relative w-[58px] h-[58px] flex items-center justify-center">
                    <svg className="w-[58px] h-[58px] -rotate-90" viewBox="0 0 60 60" aria-hidden="true">
                      <circle
                        cx="30"
                        cy="30"
                        r={radius}
                        fill="none"
                        stroke="#FCE7F3"
                        strokeWidth="4.5"
                      />
                      <circle
                        cx="30"
                        cy="30"
                        r={radius}
                        fill="none"
                        stroke={habit.color}
                        strokeOpacity={isDone || editMode ? 1 : 0.45}
                        strokeWidth="4.5"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={dashOffset}
                        className="transition-all duration-200"
                      />
                    </svg>

                    {/* Crisp white inner disc with colored icon */}
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-transform duration-150 group-hover:scale-105 ${
                        isDone ? 'bg-white shadow-xs' : 'bg-white'
                      }`}
                    >
                      <span style={{ color: habit.color }}>
                        <Icon className="w-5 h-5" />
                      </span>
                    </div>

                    {/* Completion checkmark badge (hidden in editMode so delete/edit badges stay crisp) */}
                    {!editMode && isDone && (
                      <span
                        className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full border-2 border-white flex items-center justify-center text-white shadow-xs"
                        style={{ backgroundColor: habit.color }}
                      >
                        <Check className="w-2.5 h-2.5 stroke-[3.5]" />
                      </span>
                    )}

                    {/* Edit pencil badge when in editMode */}
                    {editMode && (
                      <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full border-2 border-white bg-rose-600 flex items-center justify-center text-white shadow-xs">
                        <Pencil className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </div>
                  <span className="sr-only">{habit.label}</span>
                </button>

                {/* Quick delete button in editMode */}
                {editMode && (
                  <button
                    type="button"
                    onClick={() => onDeleteHabit(habit.id)}
                    title={`Apagar ${habit.label}`}
                    aria-label={`Apagar ${habit.label}`}
                    className="absolute -top-1 -left-1 w-5 h-5 rounded-full bg-white border border-rose-200 text-rose-600 hover:bg-rose-600 hover:text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            );
          })}

          {/* Dashed '+' button to add habit */}
          <button
            type="button"
            onClick={() => onOpenQuickModal('habit')}
            title="Adicionar novo hábito"
            aria-label="Adicionar novo hábito"
            className="w-[58px] h-[58px] rounded-full border-2 border-dashed border-rose-200 hover:border-rose-400 hover:bg-rose-50/60 flex items-center justify-center text-rose-400 hover:text-rose-700 transition-colors cursor-pointer"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* Bottom 4 Separate Quick Action Cards */}
      <div className="grid grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={() => onOpenQuickModal('task')}
          className="bg-white rounded-2xl border border-rose-200/75 py-3 px-2 flex flex-col items-center justify-center gap-1.5 hover:border-rose-400 hover:bg-rose-50/40 transition-colors shadow-[0_1px_2px_rgba(136,19,55,0.03)] cursor-pointer"
        >
          <CheckSquare className="w-4 h-4 text-rose-600" />
          <span className="text-xs font-medium text-slate-700">Tarefa</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenQuickModal('event')}
          className="bg-white rounded-2xl border border-rose-200/75 py-3 px-2 flex flex-col items-center justify-center gap-1.5 hover:border-rose-400 hover:bg-rose-50/40 transition-colors shadow-[0_1px_2px_rgba(136,19,55,0.03)] cursor-pointer"
        >
          <CalendarPlus className="w-4 h-4 text-purple-600" />
          <span className="text-xs font-medium text-slate-700">Evento</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenQuickModal('expense')}
          className="bg-white rounded-2xl border border-rose-200/75 py-3 px-2 flex flex-col items-center justify-center gap-1.5 hover:border-rose-400 hover:bg-rose-50/40 transition-colors shadow-[0_1px_2px_rgba(136,19,55,0.03)] cursor-pointer"
        >
          <Wallet className="w-4 h-4 text-pink-600" />
          <span className="text-xs font-medium text-slate-700">Gasto</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenQuickModal('journal')}
          className="bg-white rounded-2xl border border-rose-200/75 py-3 px-2 flex flex-col items-center justify-center gap-1.5 hover:border-rose-400 hover:bg-rose-50/40 transition-colors shadow-[0_1px_2px_rgba(136,19,55,0.03)] cursor-pointer"
        >
          <NotebookPen className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-medium text-slate-700">Diário</span>
        </button>
      </div>
    </div>
  );
}
