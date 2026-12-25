import React, { useEffect, useRef, useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { TaskDeadline, TaskItem, TaskPriority } from '../../types/lifeos';

interface TasksCardProps {
  tasks: TaskItem[];
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onOpenAddTask: () => void;
}

const PRIORITY_TEXT: Record<TaskPriority, string> = {
  Alta: 'text-rose-700 font-semibold',
  Média: 'text-amber-700 font-medium',
  Baixa: 'text-slate-500 font-normal',
};

const DEADLINE_TEXT: Record<TaskDeadline, string> = {
  Atrasada: 'text-rose-600 font-semibold',
  Hoje: 'text-slate-900 font-medium',
  Amanhã: 'text-slate-500',
  'Esta semana': 'text-slate-400',
};

export function TasksCard({
  tasks,
  onToggleTask,
  onDeleteTask,
  onOpenAddTask,
}: TasksCardProps) {
  const [filter, setFilter] = useState<'Hoje' | 'Todas'>('Hoje');
  const prevTopTaskIdRef = useRef<string | undefined>(tasks[0]?.id);
  const prevTasksCountRef = useRef<number>(tasks.length);

  // If the user just added a task whose deadline isn't Hoje/Atrasada, switch to Todas so it's immediately visible
  useEffect(() => {
    const newTop = tasks[0];
    if (
      tasks.length > prevTasksCountRef.current &&
      newTop &&
      newTop.id !== prevTopTaskIdRef.current &&
      filter === 'Hoje' &&
      newTop.deadline !== 'Hoje' &&
      newTop.deadline !== 'Atrasada'
    ) {
      setFilter('Todas');
    }
    prevTopTaskIdRef.current = newTop?.id;
    prevTasksCountRef.current = tasks.length;
  }, [tasks, filter]);

  const pendingCount = tasks.filter((t) => !t.completed).length;
  const todayCount = tasks.filter((t) => t.deadline === 'Hoje' || t.deadline === 'Atrasada').length;

  const visibleTasks = tasks.filter((t) => {
    if (filter === 'Hoje') {
      return t.deadline === 'Hoje' || t.deadline === 'Atrasada';
    }
    return true;
  });

  // Sort pending first, then Atrasada/Hoje, then completed
  const sortedTasks = [...visibleTasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const deadlineOrder: Record<TaskDeadline, number> = {
      Atrasada: 0,
      Hoje: 1,
      Amanhã: 2,
      'Esta semana': 3,
    };
    return deadlineOrder[a.deadline] - deadlineOrder[b.deadline];
  });

  return (
    <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <span className="font-display text-4xl font-bold text-rose-700 tabular-nums leading-none">
              {pendingCount}
            </span>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 leading-tight">
                {pendingCount === 1 ? 'Tarefa pendente' : 'Tarefas pendentes'}
              </h2>
              <p className="text-xs text-slate-400">
                {tasks.filter((t) => t.completed).length} concluída(s)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Segmented Filter */}
            <div className="inline-flex items-center p-1 bg-rose-50/90 rounded-xl border border-rose-100">
              {(['Hoje', 'Todas'] as const).map((tab) => {
                const active = filter === tab;
                const count = tab === 'Hoje' ? todayCount : tasks.length;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                      active
                        ? 'bg-white text-rose-950 shadow-sm'
                        : 'text-rose-900/60 hover:text-rose-950'
                    }`}
                  >
                    {tab} ({count})
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onOpenAddTask}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tarefa</span>
            </button>
          </div>
        </div>

        {/* Task List */}
        <div className="mt-5 divide-y divide-rose-100/70 max-h-[260px] overflow-y-auto pr-1">
          {sortedTasks.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-slate-500">
                Nenhuma tarefa encontrada para este filtro.
              </p>
              <button
                type="button"
                onClick={onOpenAddTask}
                className="mt-2 text-xs font-semibold text-slate-900 underline underline-offset-4 cursor-pointer"
              >
                Adicionar nova tarefa
              </button>
            </div>
          ) : (
            sortedTasks.map((task) => (
              <div
                key={task.id}
                className="py-3 flex items-center justify-between gap-4 group hover:bg-rose-50/45 -mx-2 px-2 rounded-xl transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={task.completed}
                    aria-label={`Marcar tarefa ${task.title}`}
                    onClick={() => onToggleTask(task.id)}
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                      task.completed
                        ? 'bg-rose-600 border-rose-600 text-white'
                        : 'border-rose-300 bg-white hover:border-rose-600'
                    }`}
                  >
                    {task.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  </button>

                  <div className="min-w-0">
                    <p
                      onClick={() => onToggleTask(task.id)}
                      className={`text-sm cursor-pointer truncate transition-colors ${
                        task.completed
                          ? 'line-through text-slate-400'
                          : 'text-slate-800 font-medium'
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                      <span>{task.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className={PRIORITY_TEXT[task.priority]}>
                        Prioridade {task.priority}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className={`text-xs whitespace-nowrap ${DEADLINE_TEXT[task.deadline]}`}>
                    {task.deadline}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label={`Excluir tarefa ${task.title}`}
                    className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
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
