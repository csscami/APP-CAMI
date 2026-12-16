import React, { useMemo, useState } from 'react';
import {
  Activity,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Dumbbell,
  Flame,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { WorkoutFocus, WorkoutItem } from '../../types/lifeos';
import { formatDateISO } from '../../data/initialState';
import { formatShortDatePT } from '../../utils/formatters';

interface FitnessViewProps {
  workouts: WorkoutItem[];
  onAddWorkout: (input: Omit<WorkoutItem, 'id'>) => void;
  onToggleWorkout: (id: string) => void;
  onUpdateWorkout: (id: string, patch: Partial<Omit<WorkoutItem, 'id'>>) => void;
  onDeleteWorkout: (id: string) => void;
}

const FOCUS_OPTIONS: WorkoutFocus[] = [
  'Superior',
  'Inferior',
  'Full Body',
  'Cardio',
  'Mobilidade',
];

const FOCUS_META: Record<
  WorkoutFocus,
  { short: string; colorHex: string; dotClass: string; textClass: string; bgSoftClass: string }
> = {
  Superior: {
    short: 'Sup',
    colorHex: '#E11D48',
    dotClass: 'bg-rose-600',
    textClass: 'text-rose-700',
    bgSoftClass: 'bg-rose-50',
  },
  Inferior: {
    short: 'Inf',
    colorHex: '#9333EA',
    dotClass: 'bg-purple-600',
    textClass: 'text-purple-700',
    bgSoftClass: 'bg-purple-50',
  },
  'Full Body': {
    short: 'Full',
    colorHex: '#EC4899',
    dotClass: 'bg-pink-500',
    textClass: 'text-pink-700',
    bgSoftClass: 'bg-pink-50',
  },
  Cardio: {
    short: 'Car',
    colorHex: '#10B981',
    dotClass: 'bg-emerald-600',
    textClass: 'text-emerald-700',
    bgSoftClass: 'bg-emerald-50',
  },
  Mobilidade: {
    short: 'Mob',
    colorHex: '#F59E0B',
    dotClass: 'bg-amber-500',
    textClass: 'text-amber-700',
    bgSoftClass: 'bg-amber-50',
  },
};

const WEEKDAY_HEADERS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const WEEKDAY_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function inferWorkoutFocus(w: WorkoutItem): WorkoutFocus {
  if (w.focus) return w.focus;
  const lower = w.name.toLowerCase();
  if (lower.includes('superior') || lower.includes('braço') || lower.includes('costas') || lower.includes('ombro') || lower.includes('peito')) {
    return 'Superior';
  }
  if (lower.includes('inferior') || lower.includes('perna') || lower.includes('glúteo') || lower.includes('gluteo') || lower.includes('quadríceps') || lower.includes('posterior')) {
    return 'Inferior';
  }
  if (w.type === 'Cardio' || w.type === 'Corrida') return 'Cardio';
  if (w.type === 'Mobilidade') return 'Mobilidade';
  return 'Full Body';
}

function getWeekdayShort(dateISO: string): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return WEEKDAY_SHORT[dt.getDay()] ?? '';
}

function formatTotalHours(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h}h` : `${h}h ${m}min`;
}

export function FitnessView({
  workouts,
  onAddWorkout,
  onToggleWorkout,
  onUpdateWorkout,
  onDeleteWorkout,
}: FitnessViewProps) {
  const now = new Date();
  const todayISO = formatDateISO(now);

  // Calendar navigation & day selection
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayISO);

  // Filters
  const [focusFilter, setFocusFilter] = useState<'Todos' | WorkoutFocus>('Todos');
  const [statusFilter, setStatusFilter] = useState<'Todos' | 'Concluídos' | 'Planejados'>('Todos');
  const [search, setSearch] = useState('');

  // Form state (create or edit)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [focus, setFocus] = useState<WorkoutFocus>('Superior');
  const [type, setType] = useState<WorkoutItem['type']>('Força');
  const [durationMin, setDurationMin] = useState('45');
  const [calories, setCalories] = useState('300');
  const [notes, setNotes] = useState('');
  const [completed, setCompleted] = useState(true);

  // Stats computation
  const stats = useMemo(() => {
    const completedList = workouts.filter((w) => w.completed);
    const totalMinutes = completedList.reduce((acc, w) => acc + w.durationMin, 0);
    const totalCalories = completedList.reduce((acc, w) => acc + w.calories, 0);

    // Current week (Sunday to Saturday)
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    const startISO = formatDateISO(startOfWeek);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    const endISO = formatDateISO(endOfWeek);

    const weekCompleted = completedList.filter((w) => w.date >= startISO && w.date <= endISO);
    const weekDaysSet = new Set(weekCompleted.map((w) => w.date));
    const weekMinutes = weekCompleted.reduce((acc, w) => acc + w.durationMin, 0);

    const byFocus: Record<WorkoutFocus, { count: number; minutes: number }> = {
      Superior: { count: 0, minutes: 0 },
      Inferior: { count: 0, minutes: 0 },
      'Full Body': { count: 0, minutes: 0 },
      Cardio: { count: 0, minutes: 0 },
      Mobilidade: { count: 0, minutes: 0 },
    };

    for (const w of completedList) {
      const f = inferWorkoutFocus(w);
      byFocus[f].count += 1;
      byFocus[f].minutes += w.durationMin;
    }

    const supCount = byFocus.Superior.count;
    const infCount = byFocus.Inferior.count;
    const supInfTotal = supCount + infCount;
    const supPct = supInfTotal > 0 ? Math.round((supCount / supInfTotal) * 100) : 50;

    return {
      completedCount: completedList.length,
      totalCount: workouts.length,
      totalMinutes,
      totalCalories,
      weekDaysCount: weekDaysSet.size,
      weekWorkoutsCount: weekCompleted.length,
      weekMinutes,
      byFocus,
      supCount,
      infCount,
      supPct,
    };
  }, [workouts, todayISO]);

  // Calendar grid
  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('pt-BR', {
    month: 'long',
    year: 'numeric',
  });
  const formattedMonth = monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1);
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const calendarCells: (number | null)[] = [];
  for (let i = 0; i < firstWeekday; i++) calendarCells.push(null);
  for (let d = 1; d <= daysInMonth; d++) calendarCells.push(d);

  const selectedDayWorkouts = useMemo(
    () => workouts.filter((w) => w.date === selectedDate),
    [workouts, selectedDate]
  );

  const filteredHistory = useMemo(() => {
    return [...workouts]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((w) => {
        const f = inferWorkoutFocus(w);
        if (focusFilter !== 'Todos' && f !== focusFilter) return false;
        if (statusFilter === 'Concluídos' && !w.completed) return false;
        if (statusFilter === 'Planejados' && w.completed) return false;
        if (
          search.trim() &&
          !w.name.toLowerCase().includes(search.toLowerCase()) &&
          !(w.notes ?? '').toLowerCase().includes(search.toLowerCase()) &&
          !f.toLowerCase().includes(search.toLowerCase())
        ) {
          return false;
        }
        return true;
      });
  }, [workouts, focusFilter, statusFilter, search]);

  const handleSelectFocusInForm = (nextFocus: WorkoutFocus) => {
    setFocus(nextFocus);
    if (nextFocus === 'Cardio') setType('Cardio');
    else if (nextFocus === 'Mobilidade') setType('Mobilidade');
    else setType('Força');
  };

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setNotes('');
    setDurationMin('45');
    setCalories('300');
    setCompleted(selectedDate <= todayISO);
  };

  const handleStartEdit = (w: WorkoutItem) => {
    setEditingId(w.id);
    setSelectedDate(w.date);
    setName(w.name);
    setFocus(inferWorkoutFocus(w));
    setType(w.type);
    setDurationMin(String(w.durationMin));
    setCalories(String(w.calories));
    setNotes(w.notes ?? '');
    setCompleted(w.completed);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const defaultNameByFocus: Record<WorkoutFocus, string> = {
      Superior: 'Treino de Superiores',
      Inferior: 'Treino de Inferiores',
      'Full Body': 'Treino Full Body',
      Cardio: 'Treino Cardio',
      Mobilidade: 'Mobilidade e Alongamento',
    };
    const finalName = name.trim() || defaultNameByFocus[focus];

    const payload = {
      date: selectedDate,
      name: finalName,
      type,
      focus,
      durationMin: Math.max(5, Number(durationMin) || 30),
      calories: Math.max(0, Number(calories) || 0),
      notes: notes.trim() || undefined,
      completed,
    };

    if (editingId) {
      onUpdateWorkout(editingId, payload);
      setEditingId(null);
    } else {
      onAddWorkout(payload);
    }
    setName('');
    setNotes('');
  };

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Painel Fitness</h1>
          <p className="text-sm text-slate-500 mt-1">
            Acompanhe seus dias de treino, divisão entre Superior e Inferior, frequência e cargas.
          </p>
        </div>

        <div className="text-xs text-slate-500 tabular-nums">
          {stats.completedCount} treino(s) concluído(s) · {formatTotalHours(stats.totalMinutes)} acumulados
        </div>
      </div>

      {/* Top KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: Treinos concluídos */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Treinos concluídos</span>
            <Dumbbell className="w-4 h-4 text-rose-600" />
          </div>
          <div className="mt-2">
            <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
              {stats.completedCount}
              <span className="text-base font-normal text-slate-400">/{stats.totalCount}</span>
            </p>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              {stats.totalCount > 0
                ? `${Math.round((stats.completedCount / stats.totalCount) * 100)}% do planejado`
                : 'Nenhum treino registrado'}
            </p>
          </div>
        </section>

        {/* KPI 2: Frequência da semana */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Frequência esta semana</span>
            <Activity className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2">
            <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
              {stats.weekDaysCount} <span className="text-base font-medium text-slate-500">dias</span>
            </p>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              {stats.weekWorkoutsCount} sessão(ões) · {stats.weekMinutes} min na semana
            </p>
          </div>
        </section>

        {/* KPI 3: Equilíbrio Superior vs Inferior */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Superior vs Inferior</span>
            <span className="text-[11px] font-medium text-slate-400 tabular-nums">
              {stats.supCount + stats.infCount} treinos
            </span>
          </div>
          <div className="mt-2">
            <div className="flex items-baseline justify-between text-sm font-semibold tabular-nums">
              <span className="text-rose-700">{stats.supCount} Superior</span>
              <span className="text-purple-700">{stats.infCount} Inferior</span>
            </div>
            <div className="mt-2 h-2 w-full bg-purple-100 rounded-full overflow-hidden flex">
              <div
                className="h-full bg-rose-600 transition-all duration-200"
                style={{ width: `${stats.supPct}%` }}
              />
              <div
                className="h-full bg-purple-600 transition-all duration-200"
                style={{ width: `${100 - stats.supPct}%` }}
              />
            </div>
          </div>
        </section>

        {/* KPI 4: Tempo e Calorias */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Volume total</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2">
            <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {formatTotalHours(stats.totalMinutes)}
            </p>
            <p className="text-xs text-slate-500 mt-1 tabular-nums inline-flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-400" />
              {stats.totalCalories.toLocaleString('pt-BR')} kcal acumuladas
            </p>
          </div>
        </section>
      </div>

      {/* Mid Overview Row: Training Calendar (Superior/Inferior days) + Focus Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* Monthly Workout Calendar */}
        <section className="lg:col-span-2 bg-white rounded-[20px] border border-rose-200/75 p-6 shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-rose-600" />
                <span>Calendário de treinos · {formattedMonth}</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Veja em quais dias treinou Superior, Inferior, Cardio e clique em um dia para detalhar ou registrar
              </p>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={goPrevMonth}
                aria-label="Mês anterior"
                className="p-1.5 rounded-lg border border-rose-200/80 text-slate-600 hover:bg-rose-50 hover:text-rose-800 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewYear(now.getFullYear());
                  setViewMonth(now.getMonth());
                  setSelectedDate(todayISO);
                }}
                className="px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer"
              >
                Hoje
              </button>
              <button
                type="button"
                onClick={goNextMonth}
                aria-label="Próximo mês"
                className="p-1.5 rounded-lg border border-rose-200/80 text-slate-600 hover:bg-rose-50 hover:text-rose-800 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 mb-1">
            {WEEKDAY_HEADERS.map((w, idx) => (
              <div
                key={idx}
                className="text-center text-[11px] font-semibold text-slate-400 py-1"
              >
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarCells.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} className="h-14" />;
              const dateISO = formatDateISO(new Date(viewYear, viewMonth, day));
              const dayWorkouts = workouts.filter((w) => w.date === dateISO);
              const isToday = dateISO === todayISO;
              const isSelected = selectedDate === dateISO;

              const primaryWorkout = dayWorkouts[0];
              const primaryFocus = primaryWorkout ? inferWorkoutFocus(primaryWorkout) : null;
              const primaryMeta = primaryFocus ? FOCUS_META[primaryFocus] : null;
              const hasCompleted = dayWorkouts.some((w) => w.completed);

              return (
                <button
                  key={dateISO}
                  type="button"
                  onClick={() => setSelectedDate(dateISO)}
                  aria-pressed={isSelected}
                  className={`h-14 rounded-xl p-1.5 flex flex-col items-center justify-between transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-rose-600 text-white shadow-xs'
                      : isToday
                      ? 'ring-2 ring-rose-500 bg-rose-50/70 text-rose-900'
                      : dayWorkouts.length > 0
                      ? 'bg-rose-50/60 border border-rose-200/80 hover:bg-rose-100/70 text-slate-900'
                      : 'border border-transparent hover:bg-rose-50/50 text-slate-600'
                  }`}
                >
                  <span className="text-xs font-semibold tabular-nums leading-none">{day}</span>

                  {primaryMeta ? (
                    <span
                      className={`text-[10px] font-semibold leading-none px-1.5 py-0.5 rounded-md truncate max-w-full ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : hasCompleted
                          ? `${primaryMeta.bgSoftClass} ${primaryMeta.textClass}`
                          : 'border border-dashed border-slate-300 text-slate-500'
                      }`}
                    >
                      {primaryMeta.short}
                      {dayWorkouts.length > 1 ? `+${dayWorkouts.length - 1}` : ''}
                    </span>
                  ) : (
                    <span className="h-3" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="mt-4 pt-3 border-t border-rose-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
              {FOCUS_OPTIONS.map((f) => (
                <span key={f} className="inline-flex items-center gap-1.5">
                  <span className={`w-2.5 h-2.5 rounded-full ${FOCUS_META[f].dotClass}`} />
                  <span>
                    {f} ({FOCUS_META[f].short})
                  </span>
                </span>
              ))}
            </div>
            <span className="text-[11px] text-slate-400">
              Borda tracejada = planejado
            </span>
          </div>

          {/* Selected Day Details */}
          <div className="mt-4 pt-4 border-t border-rose-100">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <h3 className="text-xs font-semibold text-slate-900">
                Treinos em {getWeekdayShort(selectedDate)}, {formatShortDatePT(selectedDate)}
              </h3>
              <span className="text-xs text-slate-400 tabular-nums">
                {selectedDayWorkouts.length} registro(s)
              </span>
            </div>

            {selectedDayWorkouts.length === 0 ? (
              <p className="text-xs text-slate-400 py-1">
                Nenhum treino registrado neste dia. Use o formulário abaixo para adicionar para {formatShortDatePT(selectedDate)}.
              </p>
            ) : (
              <div className="space-y-2">
                {selectedDayWorkouts.map((w) => {
                  const f = inferWorkoutFocus(w);
                  const meta = FOCUS_META[f];
                  return (
                    <div
                      key={w.id}
                      className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-rose-50/55 border border-rose-100"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <button
                          type="button"
                          onClick={() => onToggleWorkout(w.id)}
                          aria-label={`Marcar ${w.name}`}
                          className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 cursor-pointer ${
                            w.completed
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-slate-300 bg-white hover:border-rose-500'
                          }`}
                        >
                          {w.completed && <Check className="w-3 h-3 stroke-[3]" />}
                        </button>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 truncate">{w.name}</p>
                          <p className="text-[11px] text-slate-500 tabular-nums">
                            <span className={`font-semibold ${meta.textClass}`}>{f}</span>
                            {' · '}
                            {w.type} · {w.durationMin} min · {w.calories} kcal
                            {w.notes ? ` · ${w.notes}` : ''}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleStartEdit(w)}
                        title="Editar treino"
                        className="p-1.5 text-slate-400 hover:text-rose-700 rounded-lg cursor-pointer shrink-0"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Right Breakdown: Divisão por Foco Muscular */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Divisão por foco
              </h2>
              <p className="text-xs text-slate-400">
                Clique para filtrar o histórico abaixo
              </p>
            </div>
            {focusFilter !== 'Todos' && (
              <button
                type="button"
                onClick={() => setFocusFilter('Todos')}
                className="text-xs font-medium text-rose-700 hover:text-rose-900 cursor-pointer"
              >
                Ver todos
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {FOCUS_OPTIONS.map((f) => {
              const info = stats.byFocus[f];
              const meta = FOCUS_META[f];
              const pct =
                stats.completedCount > 0
                  ? Math.round((info.count / stats.completedCount) * 100)
                  : 0;
              const isActive = focusFilter === f;

              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFocusFilter(isActive ? 'Todos' : f)}
                  className={`w-full text-left p-2.5 rounded-xl transition-colors cursor-pointer ${
                    isActive ? 'bg-rose-50/90' : 'hover:bg-rose-50/45'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
                    <span className="inline-flex items-center gap-2 font-semibold text-slate-800">
                      <span className={`w-2.5 h-2.5 rounded-full ${meta.dotClass}`} />
                      {f}
                    </span>
                    <span className="text-slate-500 tabular-nums">
                      {info.count}x · {info.minutes} min ·{' '}
                      <strong className={meta.textClass}>{pct}%</strong>
                    </span>
                  </div>
                  <div className="h-2 w-full bg-rose-100/70 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-200"
                      style={{ width: `${pct}%`, backgroundColor: meta.colorHex }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom Row: Form (Create/Edit) + Complete History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 h-fit shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-slate-900">
              {editingId ? 'Editar treino' : 'Registrar treino'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Cancelar edição
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Foco do treino
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {FOCUS_OPTIONS.map((opt) => {
                  const active = focus === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleSelectFocusInForm(opt)}
                      className={`py-1.5 px-2 text-xs font-medium rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-rose-600 border-rose-600 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-rose-50'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Nome do treino
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={
                  focus === 'Superior'
                    ? 'Ex: Costas, ombros e bíceps'
                    : focus === 'Inferior'
                    ? 'Ex: Quadríceps e glúteos'
                    : 'Ex: Corrida ou circuito'
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Data</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Modalidade</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as WorkoutItem['type'])}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="Força">Força</option>
                  <option value="Cardio">Cardio</option>
                  <option value="Corrida">Corrida</option>
                  <option value="Mobilidade">Mobilidade</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Duração (min)
                </label>
                <input
                  type="number"
                  min={5}
                  value={durationMin}
                  onChange={(e) => setDurationMin(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Calorias (kcal)
                </label>
                <input
                  type="number"
                  min={0}
                  value={calories}
                  onChange={(e) => setCalories(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Exercícios, cargas ou observações
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: Agachamento 4x10 (40kg), leg press..."
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={completed}
                onChange={(e) => setCompleted(e.target.checked)}
                className="w-4 h-4 accent-rose-600 rounded cursor-pointer"
              />
              <span>Treino já concluído</span>
            </label>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{editingId ? 'Salvar alterações' : 'Adicionar treino'}</span>
            </button>
          </form>
        </section>

        {/* Full History & Filters */}
        <section className="lg:col-span-2 bg-white rounded-[20px] border border-rose-200/75 p-6 shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
              <Dumbbell className="w-4 h-4 text-rose-600" />
              <span>Histórico completo de treinos</span>
            </h2>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar treino ou carga..."
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl w-48 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-rose-100">
            <div className="inline-flex items-center p-1 bg-rose-50/80 rounded-xl border border-rose-100 flex-wrap">
              {(['Todos', ...FOCUS_OPTIONS] as const).map((tab) => {
                const active = focusFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFocusFilter(tab)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-white text-rose-950 shadow-xs'
                        : 'text-rose-900/60 hover:text-rose-950'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl">
              {(['Todos', 'Concluídos', 'Planejados'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    statusFilter === st
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-rose-100/70">
            {filteredHistory.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm text-slate-500">
                  Nenhum treino encontrado para este filtro.
                </p>
              </div>
            ) : (
              filteredHistory.map((w) => {
                const f = inferWorkoutFocus(w);
                const meta = FOCUS_META[f];
                return (
                  <div
                    key={w.id}
                    className="py-3.5 flex items-start justify-between gap-4 group"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => onToggleWorkout(w.id)}
                        aria-label={`Marcar ${w.name}`}
                        className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 cursor-pointer ${
                          w.completed
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-slate-300 hover:border-rose-600'
                        }`}
                      >
                        {w.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </button>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p
                            className={`text-sm font-medium ${
                              w.completed ? 'text-slate-900' : 'text-slate-700'
                            }`}
                          >
                            {w.name}
                          </p>
                          <span className={`text-xs font-semibold ${meta.textClass}`}>
                            {f}
                          </span>
                        </div>

                        <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                          {getWeekdayShort(w.date)}, {formatShortDatePT(w.date)} · {w.type} ·{' '}
                          {w.durationMin} min · {w.calories} kcal ·{' '}
                          <span className={w.completed ? 'text-emerald-700 font-medium' : 'text-slate-500'}>
                            {w.completed ? 'Concluído' : 'Planejado'}
                          </span>
                        </p>

                        {w.notes && (
                          <p className="text-xs text-slate-500 mt-1">{w.notes}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(w)}
                        title={`Editar ${w.name}`}
                        aria-label={`Editar ${w.name}`}
                        className="p-1.5 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteWorkout(w.id)}
                        title={`Apagar ${w.name}`}
                        aria-label={`Apagar ${w.name}`}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
