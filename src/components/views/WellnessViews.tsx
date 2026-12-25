import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  BatteryCharging,
  CalendarDays,
  Check,
  Droplets,
  Dumbbell,
  Footprints,
  Moon,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { HabitItem, HealthLog, UserProfile, WorkoutItem } from '../../types/lifeos';
import { addDaysISO, formatDateISO } from '../../data/initialState';
import { formatShortDatePT } from '../../utils/formatters';
import { HABIT_ICONS } from '../../utils/habitMeta';

/* ===================== SAÚDE VIEW ===================== */
interface SaudeViewProps {
  profile: UserProfile;
  healthLogs: HealthLog[];
  habits: HabitItem[];
  workouts: WorkoutItem[];
  todayISO?: string;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onUpsertHealthLog: (entry: HealthLog) => void;
  onClearHealthLog: (dateISO: string) => void;
  onToggleHabit: (habitId: string) => void;
  onOpenHabitManager: (editHabitId?: string, addMode?: boolean) => void;
  onDeleteHabit: (habitId: string) => void;
}

type HealthMetricTab = 'Passos' | 'Sono' | 'Água' | 'Hábitos';

const WEEKDAY_SHORT_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const ENERGY_LABELS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: 'Exausta',
  2: 'Baixa',
  3: 'Moderada',
  4: 'Boa',
  5: 'Alta',
};

export function SaudeView({
  profile,
  healthLogs,
  habits,
  workouts,
  todayISO: todayProp,
  onUpdateProfile,
  onUpsertHealthLog,
  onClearHealthLog,
  onToggleHabit,
  onOpenHabitManager,
  onDeleteHabit,
}: SaudeViewProps) {
  const todayISO = todayProp ?? formatDateISO(new Date());
  const now = new Date(`${todayISO}T12:00:00`);
  const prevTodayRef = useRef(todayISO);

  // Metric tab for 7-day tracking chart
  const [chartMetric, setChartMetric] = useState<HealthMetricTab>('Passos');

  // Inline goal editing states
  const [editingGoal, setEditingGoal] = useState<'steps' | 'sleep' | 'water' | null>(null);
  const [goalDraft, setGoalDraft] = useState('');

  // Daily health log editor (starts empty for unlogged days)
  const [logDate, setLogDate] = useState(todayISO);
  const [logSteps, setLogSteps] = useState('');
  const [logSleep, setLogSleep] = useState('');
  const [logWater, setLogWater] = useState('');
  const [logEnergy, setLogEnergy] = useState<1 | 2 | 3 | 4 | 5 | undefined>(undefined);
  const [logNote, setLogNote] = useState('');
  const [logSavedNotice, setLogSavedNotice] = useState(false);

  // Advance selected date automatically if midnight passes while viewing today
  useEffect(() => {
    if (prevTodayRef.current !== todayISO) {
      if (logDate === prevTodayRef.current) {
        setLogDate(todayISO);
      }
      prevTodayRef.current = todayISO;
    }
  }, [todayISO, logDate]);

  const logsByDate = useMemo(() => {
    const map = new Map<string, HealthLog>();
    for (const log of healthLogs) {
      map.set(log.date, log);
    }
    return map;
  }, [healthLogs]);

  // Today's metrics come strictly from today's log entry so a new day always starts at 0
  const todayLog = logsByDate.get(todayISO);
  const stepsToday = todayLog?.steps ?? 0;
  const sleepHoursToday = todayLog?.sleepHours ?? 0;
  const waterGlassesToday = todayLog?.waterGlasses ?? 0;

  // Sync form inputs when selected date or saved log changes
  useEffect(() => {
    const existing = logsByDate.get(logDate);
    if (existing) {
      setLogSteps(existing.steps > 0 ? String(existing.steps) : '');
      setLogSleep(existing.sleepHours > 0 ? String(existing.sleepHours) : '');
      setLogWater(existing.waterGlasses > 0 ? String(existing.waterGlasses) : '');
      setLogEnergy(existing.energyLevel);
      setLogNote(existing.note ?? '');
    } else {
      setLogSteps('');
      setLogSleep('');
      setLogWater('');
      setLogEnergy(undefined);
      setLogNote('');
    }
  }, [logDate, logsByDate]);

  const updateTodayMetrics = (patch: Partial<Pick<HealthLog, 'steps' | 'sleepHours' | 'waterGlasses'>>) => {
    const nextSteps = patch.steps ?? stepsToday;
    const nextSleep = patch.sleepHours ?? sleepHoursToday;
    const nextWater = patch.waterGlasses ?? waterGlassesToday;
    onUpsertHealthLog({
      date: todayISO,
      steps: Math.max(0, Math.round(nextSteps)),
      sleepHours: Math.min(24, Math.max(0, +nextSleep.toFixed(1))),
      waterGlasses: Math.max(0, Math.round(nextWater)),
      ...(todayLog?.energyLevel ? { energyLevel: todayLog.energyLevel } : {}),
      ...(todayLog?.note ? { note: todayLog.note } : {}),
    });
  };

  const selectedLogExists = logsByDate.has(logDate);
  const doneCount = habits.filter((h) => h.completedDates.includes(todayISO)).length;

  // Progress percentages for today
  const stepsPct = Math.min(100, Math.round((stepsToday / Math.max(1, profile.stepsGoal)) * 100));
  const sleepPct = Math.min(100, Math.round((sleepHoursToday / Math.max(0.5, profile.sleepGoal)) * 100));
  const waterPct = Math.min(100, Math.round((waterGlassesToday / Math.max(1, profile.waterGoal)) * 100));
  const habitsPct = habits.length > 0 ? Math.round((doneCount / habits.length) * 100) : 0;
  const overallScore = Math.round((stepsPct + sleepPct + waterPct + habitsPct) / 4);

  // Last 7 days tracking series
  const last7Days = useMemo(() => {
    const days: {
      date: string;
      weekday: string;
      dayNum: string;
      steps: number;
      sleepHours: number;
      waterGlasses: number;
      habitsDone: number;
      habitsTotal: number;
      energyLevel?: 1 | 2 | 3 | 4 | 5;
      note?: string;
    }[] = [];

    for (let offset = -6; offset <= 0; offset++) {
      const iso = addDaysISO(now, offset);
      const [y, m, d] = iso.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      const entry = logsByDate.get(iso);
      const habitsDone = habits.filter((h) => h.completedDates.includes(iso)).length;

      days.push({
        date: iso,
        weekday: offset === 0 ? 'Hoje' : WEEKDAY_SHORT_PT[dt.getDay()],
        dayNum: String(d).padStart(2, '0'),
        steps: entry?.steps ?? 0,
        sleepHours: entry?.sleepHours ?? 0,
        waterGlasses: entry?.waterGlasses ?? 0,
        habitsDone,
        habitsTotal: habits.length,
        energyLevel: entry?.energyLevel,
        note: entry?.note,
      });
    }
    return days;
  }, [logsByDate, habits, todayISO]);

  // Weekly averages & workout stats
  const weeklyStats = useMemo(() => {
    const loggedDays = last7Days.filter(
      (d) => d.steps > 0 || d.sleepHours > 0 || d.waterGlasses > 0
    );
    const divisor = Math.max(1, loggedDays.length);
    const avgSteps = Math.round(loggedDays.reduce((s, d) => s + d.steps, 0) / divisor);
    const avgSleep = +(loggedDays.reduce((s, d) => s + d.sleepHours, 0) / divisor).toFixed(1);
    const avgWater = +(loggedDays.reduce((s, d) => s + d.waterGlasses, 0) / divisor).toFixed(1);

    const last7Set = new Set(last7Days.map((d) => d.date));
    const workoutsWeek = workouts.filter((w) => w.completed && last7Set.has(w.date));
    const workoutMinutesWeek = workoutsWeek.reduce((s, w) => s + w.durationMin, 0);

    const daysStepsMet = last7Days.filter((d) => d.steps >= profile.stepsGoal).length;
    const daysSleepMet = last7Days.filter((d) => d.sleepHours >= profile.sleepGoal).length;
    const daysWaterMet = last7Days.filter((d) => d.waterGlasses >= profile.waterGoal).length;

    return {
      avgSteps,
      avgSleep,
      avgWater,
      workoutsWeekCount: workoutsWeek.length,
      workoutMinutesWeek,
      daysStepsMet,
      daysSleepMet,
      daysWaterMet,
    };
  }, [last7Days, workouts, profile.stepsGoal, profile.sleepGoal, profile.waterGoal]);

  const recentNotes = useMemo(
    () =>
      [...logsByDate.values()]
        .filter((l) => l.note && l.note.trim().length > 0)
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 4),
    [logsByDate]
  );

  const saveGoal = (type: 'steps' | 'sleep' | 'water') => {
    const parsed = Number(goalDraft.replace(',', '.'));
    if (Number.isFinite(parsed) && parsed > 0) {
      if (type === 'steps') {
        onUpdateProfile({ stepsGoal: Math.max(500, Math.round(parsed)) });
      } else if (type === 'sleep') {
        onUpdateProfile({ sleepGoal: Math.min(16, Math.max(3, +parsed.toFixed(1))) });
      } else {
        onUpdateProfile({ waterGoal: Math.min(30, Math.max(1, Math.round(parsed))) });
      }
    }
    setEditingGoal(null);
  };

  const handleSaveHealthLog = (e: React.FormEvent) => {
    e.preventDefault();
    const steps = Math.max(0, Math.round(Number(logSteps) || 0));
    const sleepHours = Math.min(24, Math.max(0, +(Number(logSleep.replace(',', '.')) || 0).toFixed(1)));
    const waterGlasses = Math.max(0, Math.round(Number(logWater) || 0));

    onUpsertHealthLog({
      date: logDate,
      steps,
      sleepHours,
      waterGlasses,
      ...(logEnergy !== undefined ? { energyLevel: logEnergy } : {}),
      ...(logNote.trim() ? { note: logNote.trim() } : {}),
    });

    setLogSavedNotice(true);
    window.setTimeout(() => setLogSavedNotice(false), 2200);
  };

  return (
    <div className="space-y-6">
      {/* Header + Resumo Geral */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Painel de Saúde</h1>
          <p className="text-sm text-slate-500 mt-1">
            Acompanhe movimento, sono, hidratação, energia e consistência da semana.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-rose-200/80 rounded-xl text-xs text-slate-600 shadow-[0_1px_2px_rgba(136,19,55,0.04)] tabular-nums">
          <Sparkles className="w-4 h-4 text-rose-600" />
          <span>Índice de bem-estar hoje:</span>
          <strong className="font-display text-sm font-bold text-rose-700">{overallScore}%</strong>
        </div>
      </div>

      {/* Painel de Resumo Semanal (4 indicadores) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-4 shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Média de passos (7d)</span>
            <Footprints className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="font-display text-xl font-bold text-slate-900 mt-1.5 tabular-nums">
            {weeklyStats.avgSteps.toLocaleString('pt-BR')}
          </p>
          <p className="text-[11px] text-slate-400 mt-1 tabular-nums">
            Meta batida em {weeklyStats.daysStepsMet}/7 dias
          </p>
        </section>

        <section className="bg-white rounded-[20px] border border-rose-200/75 p-4 shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Média de sono (7d)</span>
            <Moon className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="font-display text-xl font-bold text-slate-900 mt-1.5 tabular-nums">
            {weeklyStats.avgSleep.toLocaleString('pt-BR')} h
          </p>
          <p className="text-[11px] text-slate-400 mt-1 tabular-nums">
            Meta batida em {weeklyStats.daysSleepMet}/7 dias
          </p>
        </section>

        <section className="bg-white rounded-[20px] border border-rose-200/75 p-4 shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Hidratação média (7d)</span>
            <Droplets className="w-4 h-4 text-sky-600" />
          </div>
          <p className="font-display text-xl font-bold text-slate-900 mt-1.5 tabular-nums">
            {weeklyStats.avgWater.toLocaleString('pt-BR')} copos
          </p>
          <p className="text-[11px] text-slate-400 mt-1 tabular-nums">
            {Math.round(weeklyStats.avgWater * 250)} ml/dia · {weeklyStats.daysWaterMet}/7 na meta
          </p>
        </section>

        <section className="bg-white rounded-[20px] border border-rose-200/75 p-4 shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Treinos na semana</span>
            <Dumbbell className="w-4 h-4 text-rose-600" />
          </div>
          <p className="font-display text-xl font-bold text-slate-900 mt-1.5 tabular-nums">
            {weeklyStats.workoutsWeekCount} treino{weeklyStats.workoutsWeekCount === 1 ? '' : 's'}
          </p>
          <p className="text-[11px] text-slate-400 mt-1 tabular-nums">
            {weeklyStats.workoutMinutesWeek} min ativos nos últimos 7 dias
          </p>
        </section>
      </div>

      {/* Controles Diários com Barra de Progresso e Metas Editáveis */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Passos hoje */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-600 inline-flex items-center gap-2">
              <Footprints className="w-4 h-4 text-emerald-600" /> Passos hoje
            </span>

            {editingGoal === 'steps' ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveGoal('steps');
                }}
                className="inline-flex items-center gap-1"
              >
                <input
                  type="number"
                  min={500}
                  step={500}
                  autoFocus
                  value={goalDraft}
                  onChange={(e) => setGoalDraft(e.target.value)}
                  className="w-20 px-2 py-0.5 text-xs bg-rose-50 border border-rose-300 rounded-md tabular-nums"
                />
                <button
                  type="submit"
                  aria-label="Salvar meta de passos"
                  className="p-1 text-white bg-rose-600 rounded cursor-pointer"
                >
                  <Check className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingGoal(null)}
                  aria-label="Cancelar"
                  className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setGoalDraft(String(profile.stepsGoal));
                  setEditingGoal('steps');
                }}
                className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-rose-700 tabular-nums cursor-pointer"
              >
                <span>Meta {profile.stepsGoal.toLocaleString('pt-BR')}</span>
                <Pencil className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="flex items-baseline justify-between gap-2 mt-3">
            <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
              {stepsToday.toLocaleString('pt-BR')}
            </p>
            <span className="text-xs font-semibold text-emerald-700 tabular-nums">{stepsPct}%</span>
          </div>

          <div className="mt-3 h-2 w-full bg-emerald-100/80 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-200"
              style={{ width: `${stepsPct}%` }}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => updateTodayMetrics({ steps: Math.max(0, stepsToday - 500) })}
              className="px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              -500
            </button>
            <button
              type="button"
              onClick={() => updateTodayMetrics({ steps: stepsToday + 500 })}
              className="px-3 py-1.5 text-xs font-medium bg-rose-600 text-white hover:bg-rose-700 rounded-lg cursor-pointer"
            >
              +500 passos
            </button>
            <button
              type="button"
              onClick={() => updateTodayMetrics({ steps: stepsToday + 1000 })}
              className="px-3 py-1.5 text-xs font-medium bg-emerald-50 text-emerald-800 hover:bg-emerald-100 rounded-lg cursor-pointer"
            >
              +1.000
            </button>
          </div>
        </section>

        {/* Sono registrado */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-600 inline-flex items-center gap-2">
              <Moon className="w-4 h-4 text-indigo-600" /> Sono registrado
            </span>

            {editingGoal === 'sleep' ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveGoal('sleep');
                }}
                className="inline-flex items-center gap-1"
              >
                <input
                  type="number"
                  min={3}
                  max={16}
                  step={0.5}
                  autoFocus
                  value={goalDraft}
                  onChange={(e) => setGoalDraft(e.target.value)}
                  className="w-16 px-2 py-0.5 text-xs bg-rose-50 border border-rose-300 rounded-md tabular-nums"
                />
                <button
                  type="submit"
                  aria-label="Salvar meta de sono"
                  className="p-1 text-white bg-rose-600 rounded cursor-pointer"
                >
                  <Check className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingGoal(null)}
                  aria-label="Cancelar"
                  className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setGoalDraft(String(profile.sleepGoal));
                  setEditingGoal('sleep');
                }}
                className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-rose-700 tabular-nums cursor-pointer"
              >
                <span>Meta {profile.sleepGoal}h</span>
                <Pencil className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="flex items-baseline justify-between gap-2 mt-3">
            <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
              {sleepHoursToday.toLocaleString('pt-BR')} horas
            </p>
            <span className="text-xs font-semibold text-indigo-700 tabular-nums">{sleepPct}%</span>
          </div>

          <div className="mt-3 h-2 w-full bg-indigo-100/80 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all duration-200"
              style={{ width: `${sleepPct}%` }}
            />
          </div>

          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                updateTodayMetrics({ sleepHours: Math.max(0, +(sleepHoursToday - 0.5).toFixed(1)) })
              }
              className="px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              -0,5 h
            </button>
            <button
              type="button"
              onClick={() =>
                updateTodayMetrics({
                  sleepHours: Math.min(24, +(sleepHoursToday + 0.5).toFixed(1)),
                })
              }
              className="px-3 py-1.5 text-xs font-medium bg-rose-600 text-white hover:bg-rose-700 rounded-lg cursor-pointer"
            >
              +0,5 h
            </button>
          </div>
        </section>

        {/* Hidratação */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-600 inline-flex items-center gap-2">
              <Droplets className="w-4 h-4 text-sky-600" /> Hidratação
            </span>

            {editingGoal === 'water' ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveGoal('water');
                }}
                className="inline-flex items-center gap-1"
              >
                <input
                  type="number"
                  min={1}
                  max={30}
                  autoFocus
                  value={goalDraft}
                  onChange={(e) => setGoalDraft(e.target.value)}
                  className="w-16 px-2 py-0.5 text-xs bg-rose-50 border border-rose-300 rounded-md tabular-nums"
                />
                <button
                  type="submit"
                  aria-label="Salvar meta de água"
                  className="p-1 text-white bg-rose-600 rounded cursor-pointer"
                >
                  <Check className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingGoal(null)}
                  aria-label="Cancelar"
                  className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setGoalDraft(String(profile.waterGoal));
                  setEditingGoal('water');
                }}
                className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-rose-700 tabular-nums cursor-pointer"
              >
                <span>Meta {profile.waterGoal} copos</span>
                <Pencil className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="flex items-baseline justify-between gap-2 mt-3">
            <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
              {waterGlassesToday} / {profile.waterGoal} copos
            </p>
            <span className="text-xs font-semibold text-sky-700 tabular-nums">
              {(waterGlassesToday * 0.25).toLocaleString('pt-BR', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{' '}
              L
            </span>
          </div>

          <div className="mt-3 h-2 w-full bg-sky-100/80 rounded-full overflow-hidden">
            <div
              className="h-full bg-sky-500 rounded-full transition-all duration-200"
              style={{ width: `${waterPct}%` }}
            />
          </div>

          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateTodayMetrics({ waterGlasses: Math.max(0, waterGlassesToday - 1) })}
              className="px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              -1 copo
            </button>
            <button
              type="button"
              onClick={() => updateTodayMetrics({ waterGlasses: waterGlassesToday + 1 })}
              className="px-3 py-1.5 text-xs font-medium bg-sky-600 text-white hover:bg-sky-700 rounded-lg cursor-pointer"
            >
              +1 copo (250 ml)
            </button>
          </div>
        </section>
      </div>

      {/* Evolução da Semana + Registro de Dia */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Gráfico / Evolução dos últimos 7 dias */}
        <section className="lg:col-span-2 bg-white rounded-[20px] border border-rose-200/75 p-6 shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
                <Activity className="w-4 h-4 text-rose-600" />
                <span>Evolução dos últimos 7 dias</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Clique em qualquer dia para visualizar ou editar os dados registrados.
              </p>
            </div>

            <div className="inline-flex items-center p-1 bg-rose-100/60 border border-rose-200/70 rounded-xl">
              {(['Passos', 'Sono', 'Água', 'Hábitos'] as const).map((tab) => {
                const active = chartMetric === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setChartMetric(tab)}
                    className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                      active
                        ? 'bg-white text-rose-950 shadow-sm font-semibold'
                        : 'text-rose-900/65 hover:text-rose-950'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 7-day bar chart */}
          <div className="grid grid-cols-7 gap-2.5 items-end h-48 pt-4 border-b border-rose-100 pb-3">
            {last7Days.map((day) => {
              let value = 0;
              let target = 1;
              let display = '';
              let barColor = 'bg-rose-500';

              if (chartMetric === 'Passos') {
                value = day.steps;
                target = Math.max(1, profile.stepsGoal);
                display = value >= 1000 ? `${(value / 1000).toFixed(1)}k` : String(value);
                barColor = value >= target ? 'bg-emerald-500' : 'bg-emerald-300';
              } else if (chartMetric === 'Sono') {
                value = day.sleepHours;
                target = Math.max(1, profile.sleepGoal);
                display = `${value}h`;
                barColor = value >= target ? 'bg-indigo-500' : 'bg-indigo-300';
              } else if (chartMetric === 'Água') {
                value = day.waterGlasses;
                target = Math.max(1, profile.waterGoal);
                display = `${value}c`;
                barColor = value >= target ? 'bg-sky-500' : 'bg-sky-300';
              } else {
                value = day.habitsDone;
                target = Math.max(1, day.habitsTotal);
                display = `${day.habitsDone}/${day.habitsTotal}`;
                barColor = value >= target && target > 0 ? 'bg-rose-600' : 'bg-rose-300';
              }

              const heightPct = value <= 0 ? 0 : Math.max(6, Math.min(100, Math.round((value / target) * 100)));
              const isSelected = day.date === logDate;

              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() => setLogDate(day.date)}
                  className={`flex flex-col items-center justify-end h-full rounded-xl px-1 py-1.5 transition-colors cursor-pointer ${
                    isSelected ? 'bg-rose-50 ring-1 ring-rose-300' : 'hover:bg-rose-50/50'
                  }`}
                >
                  <span className="text-[11px] font-medium text-slate-600 tabular-nums mb-1.5">
                    {display}
                  </span>
                  <div className="w-full max-w-[34px] flex-1 bg-slate-100 rounded-lg overflow-hidden flex items-end">
                    <div
                      className={`w-full rounded-lg transition-all duration-200 ${barColor}`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-700 mt-2">
                    {day.weekday}
                  </span>
                  <span className="text-[10px] text-slate-400 tabular-nums">{day.dayNum}</span>
                </button>
              );
            })}
          </div>

          {/* Notas recentes de bem-estar */}
          <div className="mt-4">
            <p className="text-xs font-medium text-slate-500 mb-2">Anotações recentes de saúde</p>
            {recentNotes.length === 0 ? (
              <p className="text-xs text-slate-400">
                Use o formulário ao lado para registrar energia e observações do dia.
              </p>
            ) : (
              <div className="space-y-2">
                {recentNotes.map((entry) => (
                  <div
                    key={entry.date}
                    className="flex items-start justify-between gap-3 px-3 py-2 rounded-xl bg-rose-50/50 border border-rose-100 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-rose-800">
                        {formatShortDatePT(entry.date)}
                      </span>
                      {entry.energyLevel && (
                        <span className="text-slate-400">
                          {' '}
                          · Energia {ENERGY_LABELS[entry.energyLevel]}
                        </span>
                      )}
                      <p className="text-slate-700 mt-0.5">{entry.note}</p>
                    </div>
                    <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                      {entry.sleepHours}h · {entry.waterGlasses} copos
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Registrar / Atualizar Dia */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-rose-600" />
              <span>Registro do dia</span>
            </h2>
            <div className="flex items-center gap-2">
              {logSavedNotice && (
                <span className="text-xs font-medium text-emerald-700">Salvo!</span>
              )}
              {selectedLogExists && (
                <button
                  type="button"
                  onClick={() => onClearHealthLog(logDate)}
                  className="text-xs font-medium text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                >
                  Zerar dia
                </button>
              )}
            </div>
          </div>

          <form onSubmit={handleSaveHealthLog} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Data</label>
              <input
                type="date"
                max={todayISO}
                value={logDate}
                onChange={(e) => setLogDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Passos</label>
                <input
                  type="number"
                  min={0}
                  step={100}
                  placeholder="0"
                  value={logSteps}
                  onChange={(e) => setLogSteps(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Sono (h)</label>
                <input
                  type="number"
                  min={0}
                  max={24}
                  step={0.5}
                  placeholder="0"
                  value={logSleep}
                  onChange={(e) => setLogSleep(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Copos</label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  placeholder="0"
                  value={logWater}
                  onChange={(e) => setLogWater(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5 flex items-center gap-1.5">
                <BatteryCharging className="w-3.5 h-3.5 text-amber-600" />
                <span>
                  Nível de energia ({logEnergy !== undefined ? ENERGY_LABELS[logEnergy] : 'Não selecionado'})
                </span>
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {([1, 2, 3, 4, 5] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLogEnergy((prev) => (prev === lvl ? undefined : lvl))}
                    className={`py-1.5 text-xs font-semibold rounded-xl border transition-colors cursor-pointer tabular-nums ${
                      logEnergy === lvl
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-rose-50'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Observação (opcional)
              </label>
              <textarea
                rows={2}
                value={logNote}
                onChange={(e) => setLogNote(e.target.value)}
                placeholder="Ex: Dormi super bem, caminhei ao ar livre..."
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors cursor-pointer"
            >
              Salvar registro de saúde
            </button>
          </form>
        </section>
      </div>

      {/* Hábitos diários */}
      <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Hábitos diários
            </h2>
            <p className="text-xs text-slate-400 tabular-nums">
              {doneCount} de {habits.length} concluído(s) hoje ({habitsPct}%)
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
              const weekCount = last7Days.filter((d) =>
                habit.completedDates.includes(d.date)
              ).length;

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
                        Esta semana: {weekCount}/{habit.targetDaysPerWeek} dias ·{' '}
                        {habit.completedDates.length} registro(s) no total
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
