import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import { GoalItem } from '../../types/lifeos';

interface MetasViewProps {
  goals: GoalItem[];
  onAddGoal: (input: {
    title: string;
    category: string;
    nextAction: string;
    targetDate: string;
  }) => void;
  onUpdateGoal: (goalId: string, patch: Partial<GoalItem>) => void;
  onToggleMilestone: (goalId: string, milestoneId: string) => void;
  onDeleteGoal: (goalId: string) => void;
}

type GoalStatusFilter = 'Todas' | 'Em andamento' | 'Batidas' | 'Não iniciadas';

function getGoalStatus(progress: number): Exclude<GoalStatusFilter, 'Todas'> {
  if (progress >= 100) return 'Batidas';
  if (progress <= 0) return 'Não iniciadas';
  return 'Em andamento';
}

export function MetasView({
  goals,
  onAddGoal,
  onUpdateGoal,
  onToggleMilestone,
  onDeleteGoal,
}: MetasViewProps) {
  // Create form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Carreira');
  const [nextAction, setNextAction] = useState('');
  const [targetDate, setTargetDate] = useState('31 Dez');

  // Filter & search state
  const [statusFilter, setStatusFilter] = useState<GoalStatusFilter>('Todas');
  const [areaFilter, setAreaFilter] = useState<string>('Todas');
  const [search, setSearch] = useState('');

  // Inline edit goal metadata state
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editTargetDate, setEditTargetDate] = useState('');

  // Inline new milestone input per goal
  const [milestoneDrafts, setMilestoneDrafts] = useState<Record<string, string>>({});

  // Summary metrics
  const stats = useMemo(() => {
    const total = goals.length;
    const achieved = goals.filter((g) => g.progress >= 100);
    const inProgress = goals.filter((g) => g.progress > 0 && g.progress < 100);
    const notStarted = goals.filter((g) => g.progress <= 0);
    const overallPct =
      total > 0 ? Math.round(goals.reduce((acc, g) => acc + g.progress, 0) / total) : 0;

    let totalMilestones = 0;
    let doneMilestones = 0;
    for (const g of goals) {
      totalMilestones += g.milestones.length;
      doneMilestones += g.milestones.filter((m) => m.done).length;
    }

    const areasMap = new Map<string, { total: number; achieved: number; sumProgress: number }>();
    for (const g of goals) {
      const key = g.category.trim() || 'Geral';
      const entry = areasMap.get(key) ?? { total: 0, achieved: 0, sumProgress: 0 };
      entry.total += 1;
      if (g.progress >= 100) entry.achieved += 1;
      entry.sumProgress += g.progress;
      areasMap.set(key, entry);
    }

    const byArea = Array.from(areasMap.entries()).map(([name, data]) => ({
      name,
      total: data.total,
      achieved: data.achieved,
      avgProgress: Math.round(data.sumProgress / Math.max(1, data.total)),
    }));

    return {
      total,
      achieved,
      inProgress,
      notStarted,
      overallPct,
      totalMilestones,
      doneMilestones,
      byArea,
    };
  }, [goals]);

  const categories = useMemo(
    () => Array.from(new Set(goals.map((g) => g.category.trim()).filter(Boolean))),
    [goals]
  );

  const filteredGoals = useMemo(() => {
    return goals.filter((g) => {
      const status = getGoalStatus(g.progress);
      if (statusFilter !== 'Todas' && status !== statusFilter) return false;
      if (areaFilter !== 'Todas' && g.category.trim() !== areaFilter) return false;
      if (
        search.trim() &&
        !g.title.toLowerCase().includes(search.toLowerCase()) &&
        !g.nextAction.toLowerCase().includes(search.toLowerCase()) &&
        !g.category.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [goals, statusFilter, areaFilter, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddGoal({
      title: title.trim(),
      category: category.trim() || 'Pessoal',
      nextAction: nextAction.trim() || 'Definir primeiro passo',
      targetDate: targetDate.trim() || '31 Dez',
    });
    setTitle('');
    setNextAction('');
  };

  const startEditingGoal = (g: GoalItem) => {
    setEditingGoalId(g.id);
    setEditTitle(g.title);
    setEditCategory(g.category);
    setEditTargetDate(g.targetDate);
  };

  const saveEditGoal = (e: React.FormEvent, goalId: string) => {
    e.preventDefault();
    if (!editTitle.trim()) return;
    onUpdateGoal(goalId, {
      title: editTitle.trim(),
      category: editCategory.trim() || 'Geral',
      targetDate: editTargetDate.trim() || '31 Dez',
    });
    setEditingGoalId(null);
  };

  const handleAddMilestone = (e: React.FormEvent, goal: GoalItem) => {
    e.preventDefault();
    const text = (milestoneDrafts[goal.id] ?? '').trim();
    if (!text) return;
    const nextMilestones = [
      ...goal.milestones,
      { id: `ms-${Date.now()}`, label: text, done: false },
    ];
    onUpdateGoal(goal.id, { milestones: nextMilestones });
    setMilestoneDrafts((prev) => ({ ...prev, [goal.id]: '' }));
  };

  const handleDeleteMilestone = (goal: GoalItem, milestoneId: string) => {
    onUpdateGoal(goal.id, {
      milestones: goal.milestones.filter((m) => m.id !== milestoneId),
    });
  };

  // Ring math for overall progress
  const ringRadius = 32;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - stats.overallPct / 100);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Painel de metas</h1>
          <p className="text-sm text-slate-500 mt-1">
            Acompanhe seu andamento geral, metas já batidas e próximos passos por área.
          </p>
        </div>

        <div className="text-xs text-slate-500 tabular-nums">
          {stats.achieved.length} de {stats.total} {stats.total === 1 ? 'meta batida' : 'metas batidas'}
        </div>
      </div>

      {/* Top Overview KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Andamento Geral with Progress Ring */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-5 flex items-center gap-4 shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
            <svg className="w-20 h-20 -rotate-90" viewBox="0 0 76 76" aria-hidden="true">
              <circle
                cx="38"
                cy="38"
                r={ringRadius}
                fill="none"
                stroke="#FCE7F3"
                strokeWidth="6"
              />
              <circle
                cx="38"
                cy="38"
                r={ringRadius}
                fill="none"
                stroke="#E11D48"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="transition-all duration-300"
              />
            </svg>
            <span className="absolute font-mono text-sm font-bold text-slate-900 tabular-nums">
              {stats.overallPct}%
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">Andamento geral</p>
            <p className="font-display text-lg font-bold text-slate-900 mt-0.5 tabular-nums">
              {stats.overallPct}% concluído
            </p>
            <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
              Média entre {stats.total} {stats.total === 1 ? 'meta' : 'metas'}
            </p>
          </div>
        </section>

        {/* Card 2: Metas Batidas */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Metas já batidas</span>
            <Award className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2">
            <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
              {stats.achieved.length}
            </p>
            <p className="text-xs text-emerald-700 font-medium mt-1 tabular-nums">
              {stats.total > 0
                ? `${Math.round((stats.achieved.length / stats.total) * 100)}% do total atingido`
                : 'Nenhuma meta cadastrada'}
            </p>
          </div>
        </section>

        {/* Card 3: Em Andamento */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Em andamento</span>
            <Target className="w-4 h-4 text-rose-600" />
          </div>
          <div className="mt-2">
            <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
              {stats.inProgress.length}
            </p>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              {stats.notStarted.length} ainda não iniciada(s)
            </p>
          </div>
        </section>

        {/* Card 4: Etapas / Marcos Concluídos */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Etapas concluídas</span>
            <CheckCircle2 className="w-4 h-4 text-rose-600" />
          </div>
          <div className="mt-2">
            <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
              {stats.doneMilestones}
              <span className="text-base font-normal text-slate-400">/{stats.totalMilestones}</span>
            </p>
            <div className="mt-2 h-1.5 w-full bg-rose-100/70 rounded-full overflow-hidden">
              <div
                className="h-full bg-rose-600 rounded-full transition-all duration-200"
                style={{
                  width: `${
                    stats.totalMilestones > 0
                      ? Math.round((stats.doneMilestones / stats.totalMilestones) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>
        </section>
      </div>

      {/* Mid Overview Row: Progresso por Área + Mural de Metas Batidas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        {/* Progress by Area */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Andamento por área
              </h2>
              <p className="text-xs text-slate-400">
                Clique em uma área para filtrar suas metas abaixo
              </p>
            </div>
            {areaFilter !== 'Todas' && (
              <button
                type="button"
                onClick={() => setAreaFilter('Todas')}
                className="text-xs font-medium text-rose-700 hover:text-rose-900 cursor-pointer"
              >
                Mostrar todas
              </button>
            )}
          </div>

          {stats.byArea.length === 0 ? (
            <p className="py-6 text-sm text-slate-400 text-center">
              Adicione metas para visualizar a distribuição por área.
            </p>
          ) : (
            <div className="space-y-3">
              {stats.byArea.map((area) => {
                const isSelected = areaFilter === area.name;
                return (
                  <button
                    key={area.name}
                    type="button"
                    onClick={() => setAreaFilter(isSelected ? 'Todas' : area.name)}
                    className={`w-full text-left p-2.5 rounded-xl transition-colors cursor-pointer ${
                      isSelected ? 'bg-rose-50/90' : 'hover:bg-rose-50/45'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
                      <span className="font-semibold text-slate-800">{area.name}</span>
                      <span className="text-slate-500 tabular-nums">
                        {area.achieved}/{area.total} batidas ·{' '}
                        <strong className="text-rose-700">{area.avgProgress}%</strong>
                      </span>
                    </div>
                    <div className="h-2 w-full bg-rose-100/75 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-rose-500 rounded-full transition-all duration-200"
                        style={{ width: `${area.avgProgress}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Achieved Goals Showcase ("Metas que já bati") */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 shadow-[0_1px_2px_rgba(136,19,55,0.04)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-600" />
                  <span>Metas já batidas</span>
                </h2>
                <p className="text-xs text-slate-400">
                  Conquistas finalizadas em 100%
                </p>
              </div>
              {stats.achieved.length > 0 && (
                <button
                  type="button"
                  onClick={() => setStatusFilter('Batidas')}
                  className="text-xs font-medium text-rose-700 hover:text-rose-900 cursor-pointer"
                >
                  Filtrar batidas →
                </button>
              )}
            </div>

            {stats.achieved.length === 0 ? (
              <div className="py-8 px-4 rounded-xl bg-rose-50/45 border border-dashed border-rose-200 text-center">
                <p className="text-sm font-medium text-slate-700">
                  Nenhuma meta em 100% ainda
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Avance o progresso de uma meta até 100% ou clique em &quot;Concluir&quot; para registrá-la aqui.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-rose-100 max-h-56 overflow-y-auto pr-1">
                {stats.achieved.map((g) => (
                  <div
                    key={g.id}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{g.title}</p>
                        <p className="text-xs text-slate-400">
                          {g.category} · Prazo {g.targetDate} · Batida
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onUpdateGoal(g.id, { progress: 90 })}
                      title="Reabrir meta (voltar para 90%)"
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reabrir</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="inline-flex items-center p-1 bg-white border border-rose-200/80 rounded-xl flex-wrap">
          {(
            [
              { key: 'Todas', count: stats.total },
              { key: 'Em andamento', count: stats.inProgress.length },
              { key: 'Batidas', count: stats.achieved.length },
              { key: 'Não iniciadas', count: stats.notStarted.length },
            ] as const
          ).map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                  active
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-rose-950'
                }`}
              >
                {tab.key} ({tab.count})
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            aria-label="Filtrar por área"
            className="px-3 py-2 text-xs font-medium bg-white border border-rose-200/80 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <option value="Todas">Todas as áreas</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar meta..."
              className="pl-8 pr-3 py-2 text-xs bg-white border border-rose-200/80 rounded-xl w-48 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>
        </div>
      </div>

      {/* Main Content: Create Goal Form + Goals Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 h-fit shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <h2 className="font-display text-base font-semibold text-slate-900">Criar nova meta</h2>
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Objetivo</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Ler 12 livros no ano"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Área</label>
                <input
                  type="text"
                  list="goal-areas-suggestions"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
                <datalist id="goal-areas-suggestions">
                  <option value="Carreira" />
                  <option value="Finanças" />
                  <option value="Estudos" />
                  <option value="Saúde" />
                  <option value="Pessoal" />
                  <option value="Casa" />
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Prazo</label>
                <input
                  type="text"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  placeholder="31 Dez"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Próxima ação
              </label>
              <input
                type="text"
                value={nextAction}
                onChange={(e) => setNextAction(e.target.value)}
                placeholder="Qual o próximo passo concreto?"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Adicionar meta</span>
            </button>
          </form>
        </section>

        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredGoals.length === 0 ? (
            <section className="md:col-span-2 bg-white rounded-[20px] border border-rose-200/75 p-10 text-center">
              <p className="text-sm font-medium text-slate-600">
                Nenhuma meta encontrada para os filtros selecionados.
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('Todas');
                  setAreaFilter('Todas');
                  setSearch('');
                }}
                className="mt-2 text-xs font-semibold text-rose-700 hover:text-rose-900 underline underline-offset-4 cursor-pointer"
              >
                Limpar filtros
              </button>
            </section>
          ) : (
            filteredGoals.map((g) => {
              const isAchieved = g.progress >= 100;
              const isEditing = editingGoalId === g.id;
              const doneMs = g.milestones.filter((m) => m.done).length;

              return (
                <section
                  key={g.id}
                  className={`bg-white rounded-[20px] border p-6 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)] ${
                    isAchieved ? 'border-emerald-200' : 'border-rose-200/75'
                  }`}
                >
                  <div>
                    {/* Header / Inline Edit */}
                    {isEditing ? (
                      <form onSubmit={(e) => saveEditGoal(e, g.id)} className="space-y-2.5 mb-4">
                        <input
                          type="text"
                          autoFocus
                          required
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full px-3 py-1.5 text-sm font-semibold bg-rose-50/70 border border-rose-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={editCategory}
                            onChange={(e) => setEditCategory(e.target.value)}
                            placeholder="Área"
                            className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                          />
                          <input
                            type="text"
                            value={editTargetDate}
                            onChange={(e) => setEditTargetDate(e.target.value)}
                            placeholder="Prazo"
                            className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                          />
                        </div>
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingGoalId(null)}
                            className="px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                          >
                            Cancelar
                          </button>
                          <button
                            type="submit"
                            className="px-3 py-1 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                          >
                            Salvar
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs text-slate-400 flex-wrap">
                            <span>{g.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>Prazo {g.targetDate}</span>
                            <span aria-hidden="true">·</span>
                            {isAchieved ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Batida
                              </span>
                            ) : g.progress <= 0 ? (
                              <span className="text-slate-500">Não iniciada</span>
                            ) : (
                              <span className="font-medium text-rose-700">Em andamento</span>
                            )}
                          </div>
                          <h3 className="font-display text-base font-semibold text-slate-900 mt-1">
                            {g.title}
                          </h3>
                        </div>

                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditingGoal(g)}
                            aria-label={`Editar meta ${g.title}`}
                            title="Editar meta"
                            className="p-1.5 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteGoal(g.id)}
                            aria-label={`Remover meta ${g.title}`}
                            title="Remover meta"
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Progress Slider + 1-by-1 Arrows + Concluir Button */}
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                        <span className="text-slate-500 inline-flex items-center gap-1">
                          <Target className="w-3.5 h-3.5 text-rose-600" />
                          Progresso
                        </span>
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-semibold ${
                              isAchieved ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {g.progress}%
                          </span>
                          {isAchieved ? (
                            <button
                              type="button"
                              onClick={() => onUpdateGoal(g.id, { progress: 90 })}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-rose-700 cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" />
                              Reabrir
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onUpdateGoal(g.id, { progress: 100 })}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 hover:text-emerald-800 cursor-pointer"
                            >
                              <Check className="w-3 h-3" />
                              Bater 100%
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={g.progress <= 0}
                          onClick={() =>
                            onUpdateGoal(g.id, { progress: Math.max(0, g.progress - 1) })
                          }
                          aria-label={`Diminuir progresso de ${g.title}`}
                          className="w-7 h-7 rounded-lg border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-800 disabled:opacity-35 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={g.progress}
                          onChange={(e) => onUpdateGoal(g.id, { progress: Number(e.target.value) })}
                          className="flex-1 accent-rose-600 cursor-pointer"
                        />
                        <button
                          type="button"
                          disabled={g.progress >= 100}
                          onClick={() =>
                            onUpdateGoal(g.id, { progress: Math.min(100, g.progress + 1) })
                          }
                          aria-label={`Avançar progresso de ${g.title}`}
                          className="w-7 h-7 rounded-lg border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-800 disabled:opacity-35 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Milestones / Etapas */}
                    <div className="mt-4 pt-3 border-t border-rose-100/80">
                      <div className="flex items-center justify-between text-[11px] font-medium text-slate-400 mb-2 tabular-nums">
                        <span>Etapas da meta</span>
                        <span>
                          {doneMs}/{g.milestones.length}
                        </span>
                      </div>

                      {g.milestones.length > 0 && (
                        <div className="space-y-1.5 mb-2.5">
                          {g.milestones.map((m) => (
                            <div
                              key={m.id}
                              className="flex items-center justify-between gap-2 group"
                            >
                              <button
                                type="button"
                                onClick={() => onToggleMilestone(g.id, m.id)}
                                className="flex items-center gap-2 text-left text-xs text-slate-700 hover:text-slate-950 min-w-0 flex-1 cursor-pointer"
                              >
                                {m.done ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                ) : (
                                  <Circle className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                                )}
                                <span
                                  className={`truncate ${
                                    m.done ? 'line-through text-slate-400' : ''
                                  }`}
                                >
                                  {m.label}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteMilestone(g, m.id)}
                                aria-label={`Remover etapa ${m.label}`}
                                className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-0.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      <form onSubmit={(e) => handleAddMilestone(e, g)} className="flex gap-1.5">
                        <input
                          type="text"
                          value={milestoneDrafts[g.id] ?? ''}
                          onChange={(e) =>
                            setMilestoneDrafts((prev) => ({ ...prev, [g.id]: e.target.value }))
                          }
                          placeholder="+ Adicionar etapa..."
                          className="flex-1 px-2.5 py-1.5 text-xs bg-rose-50/45 border border-rose-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 focus:bg-white"
                        />
                        {(milestoneDrafts[g.id] ?? '').trim() && (
                          <button
                            type="submit"
                            className="px-2.5 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                          >
                            Add
                          </button>
                        )}
                      </form>
                    </div>
                  </div>

                  {/* Next Action */}
                  <div className="mt-4 pt-3 border-t border-rose-100/80">
                    <div className="flex items-center justify-between text-[11px] font-medium mb-1.5">
                      <span className="text-slate-400">Próxima ação</span>
                      {g.nextActionDone && (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <Check className="w-3 h-3" />
                          Concluída
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={Boolean(g.nextActionDone)}
                        aria-label={
                          g.nextActionDone
                            ? `Desmarcar próxima ação de ${g.title}`
                            : `Marcar próxima ação de ${g.title} como concluída`
                        }
                        title={g.nextActionDone ? 'Desmarcar' : 'Marcar como concluída'}
                        disabled={!g.nextAction.trim()}
                        onClick={() =>
                          onUpdateGoal(g.id, { nextActionDone: !g.nextActionDone })
                        }
                        className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                          g.nextActionDone
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-white border-rose-300 hover:border-rose-500 text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </button>
                      <input
                        type="text"
                        value={g.nextAction}
                        placeholder="Qual o próximo passo concreto?"
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          onUpdateGoal(g.id, {
                            nextAction: nextVal,
                            ...(!nextVal.trim() ? { nextActionDone: false } : {}),
                          });
                        }}
                        className={`flex-1 min-w-0 px-3 py-1.5 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 focus:bg-white transition-colors ${
                          g.nextActionDone
                            ? 'bg-emerald-50/50 border-emerald-200 text-slate-400 line-through'
                            : 'bg-slate-50 border-slate-200 text-slate-800'
                        }`}
                      />
                    </div>
                  </div>
                </section>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
