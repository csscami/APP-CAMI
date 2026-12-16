import React from 'react';
import { Check, Droplets, Footprints, Moon, Pencil, Plus, Trash2 } from 'lucide-react';
import { HabitItem, UserProfile } from '../../types/lifeos';
import { formatDateISO } from '../../data/initialState';
import { HABIT_ICONS } from '../../utils/habitMeta';

/* ===================== SAÚDE VIEW ===================== */
interface SaudeViewProps {
  profile: UserProfile;
  habits: HabitItem[];
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onToggleHabit: (habitId: string) => void;
  onOpenHabitManager: (editHabitId?: string, addMode?: boolean) => void;
  onDeleteHabit: (habitId: string) => void;
}

export function SaudeView({
  profile,
  habits,
  onUpdateProfile,
  onToggleHabit,
  onOpenHabitManager,
  onDeleteHabit,
}: SaudeViewProps) {
  const todayISO = formatDateISO(new Date());
  const doneCount = habits.filter((h) => h.completedDates.includes(todayISO)).length;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Saúde</h1>
        <p className="text-sm text-slate-500 mt-1">
          Acompanhe hidratação, qualidade do sono e movimento diário.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600 inline-flex items-center gap-2">
              <Footprints className="w-4 h-4 text-emerald-600" /> Passos hoje
            </span>
            <span className="text-xs text-slate-400 tabular-nums">
              Meta {profile.stepsGoal.toLocaleString('pt-BR')}
            </span>
          </div>
          <p className="font-display text-3xl font-bold text-slate-900 mt-3 tabular-nums">
            {profile.stepsToday.toLocaleString('pt-BR')}
          </p>
          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateProfile({ stepsToday: Math.max(0, profile.stepsToday - 500) })
              }
              className="px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              -500
            </button>
            <button
              type="button"
              onClick={() => onUpdateProfile({ stepsToday: profile.stepsToday + 500 })}
              className="px-3 py-1.5 text-xs font-medium bg-rose-600 text-white hover:bg-rose-700 rounded-lg cursor-pointer"
            >
              +500 passos
            </button>
          </div>
        </section>

        <section className="bg-white rounded-[20px] border border-rose-200/75 p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600 inline-flex items-center gap-2">
              <Moon className="w-4 h-4 text-indigo-600" /> Sono registrado
            </span>
            <span className="text-xs text-slate-400 tabular-nums">Meta {profile.sleepGoal}h</span>
          </div>
          <p className="font-display text-3xl font-bold text-slate-900 mt-3 tabular-nums">
            {profile.sleepHours.toLocaleString('pt-BR')} horas
          </p>
          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateProfile({ sleepHours: Math.max(0, +(profile.sleepHours - 0.5).toFixed(1)) })
              }
              className="px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              -0,5 h
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateProfile({
                  sleepHours: Math.min(24, +(profile.sleepHours + 0.5).toFixed(1)),
                })
              }
              className="px-3 py-1.5 text-xs font-medium bg-rose-600 text-white hover:bg-rose-700 rounded-lg cursor-pointer"
            >
              +0,5 h
            </button>
          </div>
        </section>

        <section className="bg-white rounded-[20px] border border-rose-200/75 p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600 inline-flex items-center gap-2">
              <Droplets className="w-4 h-4 text-sky-600" /> Hidratação
            </span>
            <span className="text-xs text-slate-400 tabular-nums">
              Meta {profile.waterGoal} copos
            </span>
          </div>
          <p className="font-display text-3xl font-bold text-slate-900 mt-3 tabular-nums">
            {profile.waterGlasses} / {profile.waterGoal} copos
          </p>
          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateProfile({ waterGlasses: Math.max(0, profile.waterGlasses - 1) })
              }
              className="px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              -1 copo
            </button>
            <button
              type="button"
              onClick={() => onUpdateProfile({ waterGlasses: profile.waterGlasses + 1 })}
              className="px-3 py-1.5 text-xs font-medium bg-sky-600 text-white hover:bg-sky-700 rounded-lg cursor-pointer"
            >
              +1 copo (250 ml)
            </button>
          </div>
        </section>
      </div>

      {/* Hábitos diários */}
      <section className="bg-white rounded-[20px] border border-rose-200/75 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Hábitos diários
            </h2>
            <p className="text-xs text-slate-400 tabular-nums">
              {doneCount} de {habits.length} concluído(s) hoje
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenHabitManager(undefined, true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Novo hábito</span>
          </button>
        </div>

        {habits.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">
            Nenhum hábito cadastrado ainda. Clique em &quot;Novo hábito&quot; para começar.
          </p>
        ) : (
          <div className="divide-y divide-rose-100">
            {habits.map((habit) => {
              const isDone = habit.completedDates.includes(todayISO);
              const IconComp = HABIT_ICONS[habit.icon] ?? Droplets;
              return (
                <div
                  key={habit.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleHabit(habit.id)}
                      aria-pressed={isDone}
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        isDone ? 'text-white' : 'bg-white border-rose-200 hover:border-rose-400'
                      }`}
                      style={
                        isDone
                          ? { backgroundColor: habit.color, borderColor: habit.color }
                          : undefined
                      }
                    >
                      {isDone && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </button>

                    <div
                      className="w-9 h-9 rounded-full border flex items-center justify-center shrink-0 bg-white"
                      style={{ borderColor: habit.color, color: habit.color }}
                    >
                      <IconComp className="w-4 h-4" />
                    </div>

                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium truncate ${
                          isDone ? 'text-slate-500 line-through' : 'text-slate-900'
                        }`}
                      >
                        {habit.label}
                      </p>
                      <p className="text-xs text-slate-400 tabular-nums">
                        Meta: {habit.targetDaysPerWeek} dias/semana · {habit.completedDates.length}{' '}
                        registro(s)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenHabitManager(habit.id)}
                      title={`Editar ${habit.label}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-rose-800 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Editar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteHabit(habit.id)}
                      title={`Apagar ${habit.label}`}
                      aria-label={`Apagar ${habit.label}`}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
