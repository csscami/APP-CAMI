import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Check, Target } from 'lucide-react';
import { GoalItem } from '../../types/lifeos';

interface GoalsCardProps {
  goals: GoalItem[];
  onUpdateGoal: (goalId: string, patch: Partial<GoalItem>) => void;
  onToggleMilestone: (goalId: string, milestoneId: string) => void;
}

export function GoalsCard({ goals, onUpdateGoal, onToggleMilestone }: GoalsCardProps) {
  const [expandedId, setExpandedId] = useState<string | null>(goals[0]?.id ?? null);
  const [editingActionId, setEditingActionId] = useState<string | null>(null);
  const [actionDraft, setActionDraft] = useState('');

  const averageProgress =
    goals.length > 0
      ? Math.round(goals.reduce((acc, g) => acc + g.progress, 0) / goals.length)
      : 0;

  return (
    <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Foco e metas do mês
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Clique em uma meta para expandir
            </p>
          </div>
          <span className="inline-flex items-center gap-1 font-mono text-sm font-semibold text-rose-700 tabular-nums">
            <Target className="w-4 h-4" />
            {averageProgress}%
          </span>
        </div>

        {/* Overall monthly bar */}
        <div className="mt-3 h-1.5 w-full bg-rose-100/70 rounded-full overflow-hidden">
          <div
            className="h-full bg-rose-600 rounded-full transition-all duration-200"
            style={{ width: `${averageProgress}%` }}
          />
        </div>

        {/* Expandable Goals */}
        <div className="mt-4 divide-y divide-rose-100/70">
          {goals.slice(0, 4).map((goal) => {
            const isOpen = expandedId === goal.id;
            return (
              <div key={goal.id} className="py-3 first:pt-1 last:pb-0">
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : goal.id)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-3 text-left cursor-pointer group"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-slate-900 group-hover:text-rose-700 transition-colors truncate">
                        {goal.title}
                      </span>
                      <span className="text-xs font-semibold text-slate-700 tabular-nums shrink-0">
                        {goal.progress}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full bg-rose-100/70 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-pink-500 rounded-full transition-all duration-200"
                        style={{ width: `${goal.progress}%` }}
                      />
                    </div>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="mt-3 pl-1 space-y-3">
                    {/* Next Action Editable Field */}
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-medium text-slate-400 mb-1">
                        <span className="inline-flex items-center gap-1.5">
                          <span>Próxima ação</span>
                          {goal.nextActionDone && (
                            <span className="text-emerald-700 font-semibold">· Concluída</span>
                          )}
                        </span>
                        <span>Prazo: {goal.targetDate}</span>
                      </div>

                      {editingActionId === goal.id ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const trimmed = actionDraft.trim();
                            if (trimmed) {
                              onUpdateGoal(goal.id, {
                                nextAction: trimmed,
                                ...(trimmed !== goal.nextAction ? { nextActionDone: false } : {}),
                              });
                            }
                            setEditingActionId(null);
                          }}
                          className="flex gap-1.5"
                        >
                          <input
                            type="text"
                            autoFocus
                            value={actionDraft}
                            onChange={(e) => setActionDraft(e.target.value)}
                            className="flex-1 px-2.5 py-1.5 text-xs bg-rose-50/60 border border-rose-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-600"
                          />
                          <button
                            type="submit"
                            className="px-2.5 py-1.5 text-xs font-medium text-white bg-rose-600 rounded-lg cursor-pointer"
                          >
                            OK
                          </button>
                        </form>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={Boolean(goal.nextActionDone)}
                            aria-label={
                              goal.nextActionDone
                                ? `Desmarcar próxima ação de ${goal.title}`
                                : `Marcar próxima ação de ${goal.title} como concluída`
                            }
                            title={goal.nextActionDone ? 'Desmarcar' : 'Marcar como concluída'}
                            disabled={!goal.nextAction.trim()}
                            onClick={() =>
                              onUpdateGoal(goal.id, { nextActionDone: !goal.nextActionDone })
                            }
                            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                              goal.nextActionDone
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'bg-white border-rose-300 hover:border-rose-600 text-transparent'
                            }`}
                          >
                            <Check className="w-3 h-3 stroke-[2.5]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActionDraft(goal.nextAction);
                              setEditingActionId(goal.id);
                            }}
                            title="Clique para editar próxima ação"
                            className={`flex-1 min-w-0 text-left px-2.5 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                              goal.nextActionDone
                                ? 'bg-emerald-50/60 hover:bg-emerald-50 text-slate-400 line-through'
                                : 'bg-rose-50/60 hover:bg-rose-100/70 text-slate-700'
                            }`}
                          >
                            {goal.nextAction || 'Definir próxima ação...'}
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Milestones if any */}
                    {goal.milestones.length > 0 && (
                      <div className="space-y-1.5">
                        {goal.milestones.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => onToggleMilestone(goal.id, m.id)}
                            className="w-full flex items-center gap-2 text-left text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                          >
                            <span
                              className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                                m.done
                                  ? 'bg-rose-600 border-rose-600 text-white'
                                  : 'border-rose-300 bg-white'
                              }`}
                            >
                              {m.done && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            </span>
                            <span className={m.done ? 'line-through text-slate-400' : ''}>
                              {m.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Progress quick adjust */}
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-slate-400">{goal.category}</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateGoal(goal.id, { progress: Math.max(0, goal.progress - 10) })
                          }
                          className="px-2 py-0.5 text-[11px] font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded cursor-pointer tabular-nums"
                        >
                          -10%
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateGoal(goal.id, { progress: Math.min(100, goal.progress + 10) })
                          }
                          className="px-2 py-0.5 text-[11px] font-medium bg-rose-50 hover:bg-rose-100 text-rose-700 rounded cursor-pointer tabular-nums"
                        >
                          +10%
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
