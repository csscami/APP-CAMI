import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Flame,
  Pencil,
  Plus,
  Trash2,
  Utensils,
} from 'lucide-react';
import { MealItem } from '../../types/lifeos';
import { addDaysISO, formatDateISO } from '../../data/initialState';
import { formatShortDatePT } from '../../utils/formatters';

interface NutricaoViewProps {
  meals: MealItem[];
  caloriesGoal: number;
  onUpdateCaloriesGoal: (goal: number) => void;
  onAddMeal: (input: Omit<MealItem, 'id'>) => void;
  onToggleMeal: (id: string) => void;
  onUpdateMeal: (id: string, patch: Partial<Omit<MealItem, 'id'>>) => void;
  onDeleteMeal: (id: string) => void;
}

const PERIOD_ORDER: MealItem['period'][] = ['Café da manhã', 'Almoço', 'Lanche', 'Jantar'];
const WEEKDAY_HEADERS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const WEEKDAY_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function parseISODate(dateISO: string): Date {
  const [y, m, d] = dateISO.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function shiftDateISO(dateISO: string, offsetDays: number): string {
  return addDaysISO(parseISODate(dateISO), offsetDays);
}

function isMealCompleted(meal: MealItem, todayISO: string): boolean {
  return meal.completed ?? meal.date <= todayISO;
}

function formatDayHeadline(dateISO: string, todayISO: string): string {
  const dt = parseISODate(dateISO);
  const full = dt.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  });
  const cap = full.charAt(0).toUpperCase() + full.slice(1);
  if (dateISO === todayISO) return `Hoje · ${cap}`;
  if (dateISO === shiftDateISO(todayISO, -1)) return `Ontem · ${cap}`;
  if (dateISO === shiftDateISO(todayISO, 1)) return `Amanhã · ${cap}`;
  return cap;
}

export function NutricaoView({
  meals,
  caloriesGoal,
  onUpdateCaloriesGoal,
  onAddMeal,
  onToggleMeal,
  onUpdateMeal,
  onDeleteMeal,
}: NutricaoViewProps) {
  const now = new Date();
  const todayISO = formatDateISO(now);

  // Selected day & calendar month navigation
  const [selectedDate, setSelectedDate] = useState<string>(todayISO);
  const [viewYear, setViewYear] = useState<number>(now.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(now.getMonth());

  // Editable daily calorie goal
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(String(caloriesGoal));

  // Add / Edit meal form state
  const [editingMealId, setEditingMealId] = useState<string | null>(null);
  const [period, setPeriod] = useState<MealItem['period']>('Almoço');
  const [description, setDescription] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [markedDone, setMarkedDone] = useState<boolean>(true);

  const selectDay = (dateISO: string) => {
    setSelectedDate(dateISO);
    const dt = parseISODate(dateISO);
    setViewYear(dt.getFullYear());
    setViewMonth(dt.getMonth());
    if (!editingMealId) {
      setMarkedDone(dateISO <= todayISO);
    }
  };

  // Day stats
  const dayMeals = useMemo(() => {
    return meals
      .filter((m) => m.date === selectedDate)
      .sort((a, b) => PERIOD_ORDER.indexOf(a.period) - PERIOD_ORDER.indexOf(b.period));
  }, [meals, selectedDate]);

  const consumedMeals = dayMeals.filter((m) => isMealCompleted(m, todayISO));
  const plannedMeals = dayMeals.filter((m) => !isMealCompleted(m, todayISO));

  const consumedCalories = consumedMeals.reduce((acc, m) => acc + m.calories, 0);
  const plannedCalories = plannedMeals.reduce((acc, m) => acc + m.calories, 0);
  const totalDayCalories = consumedCalories + plannedCalories;
  const totalDayProtein = dayMeals.reduce((acc, m) => acc + m.proteinGrams, 0);
  const consumedProtein = consumedMeals.reduce((acc, m) => acc + m.proteinGrams, 0);

  const safeGoal = Math.max(1, caloriesGoal);
  const consumedPct = Math.min(100, Math.round((consumedCalories / safeGoal) * 100));
  const totalPct = Math.min(100, Math.round((totalDayCalories / safeGoal) * 100));
  const remainingKcal = caloriesGoal - totalDayCalories;

  // 7-day rolling average (ending today)
  const sevenDayStats = useMemo(() => {
    let sumKcal = 0;
    let sumProt = 0;
    let trackedDays = 0;
    for (let i = 0; i < 7; i++) {
      const dISO = shiftDateISO(todayISO, -i);
      const list = meals.filter((m) => m.date === dISO && isMealCompleted(m, todayISO));
      if (list.length > 0) {
        trackedDays += 1;
        sumKcal += list.reduce((acc, m) => acc + m.calories, 0);
        sumProt += list.reduce((acc, m) => acc + m.proteinGrams, 0);
      }
    }
    return {
      trackedDays,
      avgCalories: trackedDays > 0 ? Math.round(sumKcal / trackedDays) : 0,
      avgProtein: trackedDays > 0 ? Math.round(sumProt / trackedDays) : 0,
    };
  }, [meals, todayISO]);

  // 7-day strip around selectedDate (Sun -> Sat)
  const weekStrip = useMemo(() => {
    const dt = parseISODate(selectedDate);
    const startOfWeek = new Date(dt);
    startOfWeek.setDate(dt.getDate() - dt.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      const iso = formatDateISO(d);
      const list = meals.filter((m) => m.date === iso);
      const kcal = list.reduce((acc, m) => acc + m.calories, 0);
      const hasPlannedOnly = list.length > 0 && list.every((m) => !isMealCompleted(m, todayISO));
      return {
        iso,
        weekday: WEEKDAY_SHORT[i],
        dayNum: d.getDate(),
        kcal,
        count: list.length,
        hasPlannedOnly,
      };
    });
  }, [selectedDate, meals, todayISO]);

  // Monthly calendar grid
  const monthName = new Date(viewYear, viewMonth, 1).toLocaleDateString('pt-BR', {
    month: 'long',
    year: 'numeric',
  });
  const formattedMonth = monthName.charAt(0).toUpperCase() + monthName.slice(1);
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const calendarCells: (number | null)[] = [];
  for (let i = 0; i < firstWeekday; i++) calendarCells.push(null);
  for (let d = 1; d <= daysInMonth; d++) calendarCells.push(d);

  // Previous day's meals for quick copy into selected day
  const prevDayISO = shiftDateISO(selectedDate, -1);
  const prevDayMeals = meals.filter((m) => m.date === prevDayISO);

  const handleCopyPreviousDay = () => {
    if (prevDayMeals.length === 0) return;
    const defaultDone = selectedDate <= todayISO;
    for (const m of prevDayMeals) {
      onAddMeal({
        date: selectedDate,
        period: m.period,
        description: m.description,
        calories: m.calories,
        proteinGrams: m.proteinGrams,
        completed: defaultDone,
      });
    }
  };

  const handleDuplicateToTomorrow = (meal: MealItem) => {
    const nextDate = shiftDateISO(meal.date, 1);
    onAddMeal({
      date: nextDate,
      period: meal.period,
      description: meal.description,
      calories: meal.calories,
      proteinGrams: meal.proteinGrams,
      completed: nextDate <= todayISO,
    });
  };

  const handleSaveGoal = () => {
    const num = parseInt(goalDraft, 10);
    if (!isNaN(num) && num >= 500 && num <= 10000) {
      onUpdateCaloriesGoal(num);
    } else {
      setGoalDraft(String(caloriesGoal));
    }
    setEditingGoal(false);
  };

  const handleStartEdit = (m: MealItem) => {
    setEditingMealId(m.id);
    setPeriod(m.period);
    setDescription(m.description);
    setCalories(String(m.calories));
    setProtein(String(m.proteinGrams));
    setMarkedDone(isMealCompleted(m, todayISO));
  };

  const handleCancelEdit = () => {
    setEditingMealId(null);
    setDescription('');
    setCalories('');
    setProtein('');
    setMarkedDone(selectedDate <= todayISO);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    const payload: Omit<MealItem, 'id'> = {
      date: selectedDate,
      period,
      description: description.trim(),
      calories: Math.max(0, Number(calories) || 350),
      proteinGrams: Math.max(0, Number(protein) || 20),
      completed: markedDone,
    };

    if (editingMealId) {
      onUpdateMeal(editingMealId, payload);
      setEditingMealId(null);
    } else {
      onAddMeal(payload);
    }
    setDescription('');
    setCalories('');
    setProtein('');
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

  const isFutureDay = selectedDate > todayISO;

  return (
    <div className="space-y-6">
      {/* Header + Day Switcher */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Nutrição</h1>
          <p className="text-sm text-slate-500 mt-1">
            Acompanhe sua alimentação dia a dia, revise o histórico ou planeje os próximos dias.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => selectDay(shiftDateISO(selectedDate, -1))}
            aria-label="Dia anterior"
            className="p-2 bg-white border border-rose-200/80 rounded-xl text-slate-600 hover:text-rose-800 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => e.target.value && selectDay(e.target.value)}
            aria-label="Selecionar data"
            className="px-3 py-1.5 text-xs font-medium bg-white border border-rose-200/80 rounded-xl text-slate-800 tabular-nums focus:outline-none focus:ring-2 focus:ring-rose-500"
          />

          <button
            type="button"
            onClick={() => selectDay(shiftDateISO(selectedDate, 1))}
            aria-label="Próximo dia"
            className="p-2 bg-white border border-rose-200/80 rounded-xl text-slate-600 hover:text-rose-800 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {selectedDate !== todayISO && (
            <button
              type="button"
              onClick={() => selectDay(todayISO)}
              className="px-3 py-1.5 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors cursor-pointer"
            >
              Voltar para hoje
            </button>
          )}
        </div>
      </div>

      {/* Top KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: Calorias do dia + Meta editável */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">
              {isFutureDay ? 'Calorias planejadas' : 'Calorias do dia'}
            </span>
            <Flame className="w-4 h-4 text-rose-600" />
          </div>

          <div className="mt-2">
            <div className="flex items-baseline gap-1.5 flex-wrap tabular-nums">
              <span className="font-display text-2xl font-bold text-slate-900">
                {totalDayCalories}
              </span>
              <span className="text-xs text-slate-400">de</span>
              {editingGoal ? (
                <input
                  type="number"
                  autoFocus
                  min={500}
                  max={10000}
                  value={goalDraft}
                  onChange={(e) => setGoalDraft(e.target.value)}
                  onBlur={handleSaveGoal}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveGoal()}
                  className="w-20 px-1.5 py-0.5 text-xs font-semibold bg-rose-50 border border-rose-300 rounded tabular-nums"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setGoalDraft(String(caloriesGoal));
                    setEditingGoal(true);
                  }}
                  title="Clique para editar meta diária"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-rose-700 cursor-pointer"
                >
                  <span>{caloriesGoal} kcal</span>
                  <Pencil className="w-3 h-3 text-slate-400" />
                </button>
              )}
            </div>

            <div className="mt-2 h-1.5 w-full bg-rose-100/70 rounded-full overflow-hidden flex">
              <div
                className="h-full bg-rose-600 transition-all duration-200"
                style={{ width: `${consumedPct}%` }}
              />
              {totalPct > consumedPct && (
                <div
                  className="h-full bg-rose-300 transition-all duration-200"
                  style={{ width: `${totalPct - consumedPct}%` }}
                />
              )}
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5 tabular-nums">
              {remainingKcal >= 0
                ? `${remainingKcal} kcal restantes (${totalPct}%)`
                : `${Math.abs(remainingKcal)} kcal acima da meta`}
            </p>
          </div>
        </section>

        {/* KPI 2: Proteína do dia */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Proteína do dia</span>
            <Utensils className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2">
            <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
              {totalDayProtein}g
            </p>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              {consumedProtein}g já consumidas · {totalDayProtein - consumedProtein}g planejadas
            </p>
          </div>
        </section>

        {/* KPI 3: Status das Refeições */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Refeições neste dia</span>
            <Check className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2">
            <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
              {consumedMeals.length}
              <span className="text-base font-normal text-slate-400">/{dayMeals.length}</span>
            </p>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              {plannedMeals.length > 0
                ? `${plannedMeals.length} planejada(s) para concluir`
                : dayMeals.length > 0
                ? 'Todas concluídas no dia'
                : 'Nenhuma refeição registrada'}
            </p>
          </div>
        </section>

        {/* KPI 4: Média últimos 7 dias */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Média últimos 7 dias</span>
            <Calendar className="w-4 h-4 text-rose-600" />
          </div>
          <div className="mt-2">
            <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {sevenDayStats.avgCalories} <span className="text-sm font-normal text-slate-500">kcal/dia</span>
            </p>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              {sevenDayStats.avgProtein}g proteína/dia · {sevenDayStats.trackedDays}/7 dias ativos
            </p>
          </div>
        </section>
      </div>

      {/* Main Grid: Left (Month Calendar + Add/Plan Meal Form) | Right (Week Strip + Day Meals) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column */}
        <div className="flex flex-col gap-5">
          {/* Monthly Nutrition Calendar */}
          <section className="bg-white rounded-[20px] border border-rose-200/75 p-5 shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Calendário alimentar
                </h2>
                <p className="text-xs text-slate-400">{formattedMonth}</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={goPrevMonth}
                  aria-label="Mês anterior"
                  className="p-1.5 rounded-lg border border-rose-200/80 text-slate-600 hover:bg-rose-50 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={goNextMonth}
                  aria-label="Próximo mês"
                  className="p-1.5 rounded-lg border border-rose-200/80 text-slate-600 hover:bg-rose-50 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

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
              {calendarCells.map((day, idx) => {
                if (!day) return <div key={`empty-${idx}`} className="h-9" />;
                const dateISO = formatDateISO(new Date(viewYear, viewMonth, day));
                const list = meals.filter((m) => m.date === dateISO);
                const hasConsumed = list.some((m) => isMealCompleted(m, todayISO));
                const hasPlanned = list.some((m) => !isMealCompleted(m, todayISO));
                const isToday = dateISO === todayISO;
                const isSelected = dateISO === selectedDate;

                return (
                  <button
                    key={dateISO}
                    type="button"
                    onClick={() => selectDay(dateISO)}
                    aria-pressed={isSelected}
                    title={
                      list.length > 0
                        ? `${formatShortDatePT(dateISO)} · ${list.length} refeição(ões)`
                        : formatShortDatePT(dateISO)
                    }
                    className={`h-9 rounded-lg flex flex-col items-center justify-center text-xs tabular-nums transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-rose-600 text-white font-semibold shadow-xs'
                        : isToday
                        ? 'ring-2 ring-rose-500 bg-rose-50 text-rose-900 font-bold'
                        : list.length > 0
                        ? 'bg-rose-50/85 border border-rose-200/80 text-rose-950 font-medium hover:bg-rose-100'
                        : 'text-slate-600 hover:bg-rose-50/50'
                    }`}
                  >
                    <span className="leading-none">{day}</span>
                    {list.length > 0 && (
                      <span className="flex items-center gap-0.5 mt-0.5">
                        {hasConsumed && (
                          <span
                            className={`w-1 h-1 rounded-full ${
                              isSelected ? 'bg-white' : 'bg-emerald-600'
                            }`}
                          />
                        )}
                        {hasPlanned && (
                          <span
                            className={`w-1 h-1 rounded-full ${
                              isSelected ? 'bg-amber-200' : 'bg-rose-500'
                            }`}
                          />
                        )}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 pt-2.5 border-t border-rose-100 flex items-center gap-4 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                Consumidas
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                Planejadas
              </span>
            </div>
          </section>

          {/* Add / Plan Meal Form */}
          <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 h-fit shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  {editingMealId
                    ? 'Editar refeição'
                    : isFutureDay
                    ? `Planejar · ${formatShortDatePT(selectedDate)}`
                    : `Registrar · ${formatShortDatePT(selectedDate)}`}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {isFutureDay
                    ? 'Adicione refeições ao cardápio planejado'
                    : 'Salve ou ajuste o registro deste dia'}
                </p>
              </div>
              {editingMealId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Cancelar
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Refeição</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {PERIOD_ORDER.map((p) => {
                    const active = period === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPeriod(p)}
                        className={`py-1.5 px-2 text-xs font-medium rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-rose-600 border-rose-600 text-white'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-rose-50'
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Descrição</label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ex: Omelete com espinafre e torrada"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Calorias (kcal)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={calories}
                    onChange={(e) => setCalories(e.target.value)}
                    placeholder="400"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Proteína (g)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={protein}
                    onChange={(e) => setProtein(e.target.value)}
                    placeholder="25"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={markedDone}
                  onChange={(e) => setMarkedDone(e.target.checked)}
                  className="w-4 h-4 accent-rose-600 rounded cursor-pointer"
                />
                <span>Refeição já consumida</span>
              </label>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {editingMealId
                    ? 'Salvar alterações'
                    : markedDone
                    ? 'Registrar refeição'
                    : 'Planejar refeição'}
                </span>
              </button>
            </form>
          </section>
        </div>

        {/* Right 2 Columns: 7-Day Strip + Selected Day Diary/Plan */}
        <section className="lg:col-span-2 bg-white rounded-[20px] border border-rose-200/75 p-6 shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          {/* 7-day strip */}
          <div className="grid grid-cols-7 gap-1.5 pb-5 border-b border-rose-100">
            {weekStrip.map((wd) => {
              const isSelected = wd.iso === selectedDate;
              const isToday = wd.iso === todayISO;
              const barPct = Math.min(100, Math.round((wd.kcal / safeGoal) * 100));

              return (
                <button
                  key={wd.iso}
                  type="button"
                  onClick={() => selectDay(wd.iso)}
                  className={`py-2 px-1 rounded-xl flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-rose-600 text-white'
                      : isToday
                      ? 'bg-rose-50 text-rose-950 hover:bg-rose-100'
                      : 'hover:bg-rose-50/60 text-slate-700'
                  }`}
                >
                  <span
                    className={`text-[10px] font-medium ${
                      isSelected ? 'text-rose-100' : 'text-slate-400'
                    }`}
                  >
                    {wd.weekday}
                  </span>
                  <span className="text-xs font-semibold tabular-nums">{wd.dayNum}</span>
                  <span
                    className={`text-[10px] tabular-nums ${
                      isSelected
                        ? 'text-rose-100'
                        : wd.kcal > 0
                        ? 'text-slate-500'
                        : 'text-slate-300'
                    }`}
                  >
                    {wd.kcal > 0 ? `${wd.kcal}` : '—'}
                  </span>
                  <div
                    className={`w-8 h-1 rounded-full overflow-hidden ${
                      isSelected ? 'bg-white/25' : 'bg-rose-100'
                    }`}
                  >
                    <div
                      className={`h-full rounded-full ${
                        isSelected
                          ? 'bg-white'
                          : wd.hasPlannedOnly
                          ? 'bg-rose-300'
                          : 'bg-rose-500'
                      }`}
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Day Title + Quick Copy Action */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                {formatDayHeadline(selectedDate, todayISO)}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                {consumedCalories} kcal consumidas · {plannedCalories} kcal planejadas ·{' '}
                {totalDayProtein}g proteína total
              </p>
            </div>

            {prevDayMeals.length > 0 && (
              <button
                type="button"
                onClick={handleCopyPreviousDay}
                title={`Copiar as ${prevDayMeals.length} refeições de ${formatShortDatePT(prevDayISO)}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Repetir dia anterior</span>
              </button>
            )}
          </div>

          {/* Segmented Daily Progress Bar (Consumed + Planned) */}
          <div className="h-2.5 w-full bg-rose-100/70 rounded-full overflow-hidden flex mb-5">
            <div
              className="h-full bg-rose-600 transition-all duration-200"
              style={{ width: `${consumedPct}%` }}
            />
            {totalPct > consumedPct && (
              <div
                className="h-full bg-rose-300 transition-all duration-200"
                style={{ width: `${totalPct - consumedPct}%` }}
              />
            )}
          </div>

          {/* Meals List */}
          <div className="divide-y divide-rose-100/70">
            {dayMeals.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <p className="text-sm text-slate-500">
                  {isFutureDay
                    ? 'Nenhuma refeição planejada para este dia ainda.'
                    : 'Nenhuma refeição registrada neste dia.'}
                </p>
                <p className="text-xs text-slate-400">
                  Use o formulário ao lado para adicionar ou copie o cardápio do dia anterior.
                </p>
              </div>
            ) : (
              dayMeals.map((m) => {
                const done = isMealCompleted(m, todayISO);
                return (
                  <div
                    key={m.id}
                    className="py-3.5 flex items-center justify-between gap-4 group"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => onToggleMeal(m.id)}
                        aria-label={`Marcar ${m.description} como ${done ? 'planejada' : 'consumida'}`}
                        title={done ? 'Consumida — clique para marcar como planejada' : 'Planejada — clique para marcar como consumida'}
                        className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                          done
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-rose-300 bg-white hover:border-rose-600'
                        }`}
                      >
                        {done && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </button>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-semibold text-rose-800">{m.period}</span>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span className={done ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'}>
                            {done ? 'Consumida' : 'Planejada'}
                          </span>
                        </div>
                        <p
                          className={`text-sm font-medium mt-0.5 ${
                            done ? 'text-slate-900' : 'text-slate-700'
                          }`}
                        >
                          {m.description}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                          {m.calories} kcal · {m.proteinGrams}g proteína
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleDuplicateToTomorrow(m)}
                        title="Copiar para o dia seguinte"
                        aria-label={`Copiar ${m.description} para o dia seguinte`}
                        className="p-1.5 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStartEdit(m)}
                        title={`Editar ${m.description}`}
                        aria-label={`Editar ${m.description}`}
                        className="p-1.5 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteMeal(m.id)}
                        title={`Remover ${m.description}`}
                        aria-label={`Remover ${m.description}`}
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
