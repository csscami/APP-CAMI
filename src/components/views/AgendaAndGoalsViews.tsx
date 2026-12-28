import React, { useRef, useState } from 'react';
import { Check, Plus, Trash2, Calendar, Search } from 'lucide-react';
import {
  MoodEntry,
  MoodKey,
  ScheduleEvent,
  TaskDeadline,
  TaskItem,
  TaskPriority,
} from '../../types/lifeos';
import { formatDateISO } from '../../data/initialState';
import { formatShortDatePT } from '../../utils/formatters';
import { MoodCalendarCard } from '../bento/MoodCalendarCard';

/* ===================== AGENDA VIEW ===================== */
interface AgendaViewProps {
  events: ScheduleEvent[];
  tasks: TaskItem[];
  moods: Record<string, MoodEntry>;
  onAddEvent: (input: Omit<ScheduleEvent, 'id'>) => void;
  onToggleEvent: (id: string) => void;
  onDeleteEvent: (id: string) => void;
  onSelectMood: (dateStr: string, mood: MoodKey) => void;
  onToggleTask: (taskId: string) => void;
}

export function AgendaView({
  events,
  tasks,
  moods,
  onAddEvent,
  onToggleEvent,
  onDeleteEvent,
  onSelectMood,
  onToggleTask,
}: AgendaViewProps) {
  const todayISO = formatDateISO(new Date());
  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [catFilter, setCatFilter] = useState<'Todas' | ScheduleEvent['category']>('Todas');
  const [showPast, setShowPast] = useState(false);

  const [title, setTitle] = useState('');
  const [time, setTime] = useState('10:00');
  const [duration, setDuration] = useState('45');
  const [category, setCategory] = useState<ScheduleEvent['category']>('Trabalho');
  const titleInputRef = useRef<HTMLInputElement>(null);

  const filteredEvents = events
    .filter((e) => (catFilter === 'Todas' ? true : e.category === catFilter))
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));

  const dayEvents = filteredEvents.filter((e) => e.date === selectedDate);
  const upcomingEvents = filteredEvents.filter((e) => e.date >= todayISO && !e.completed);
  const pastOrDoneEvents = filteredEvents
    .filter((e) => e.date < todayISO || e.completed)
    .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddEvent({
      title: title.trim(),
      date: selectedDate,
      time,
      durationMinutes: Number(duration) || 45,
      category,
      completed: false,
    });
    setTitle('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Agenda</h1>
          <p className="text-sm text-slate-500 mt-1">
            Organize seus blocos de tempo, reuniões e compromissos.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {(['Todas', 'Trabalho', 'Pessoal', 'Saúde', 'Estudos'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                catFilter === cat
                  ? 'bg-rose-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left column: Calendar on top + Novo compromisso below */}
        <div className="flex flex-col gap-5">
          <MoodCalendarCard
            moods={moods}
            events={events}
            tasks={tasks}
            selectedDateISO={selectedDate}
            onSelectDate={setSelectedDate}
            onSelectMood={onSelectMood}
            onToggleTask={onToggleTask}
            onOpenAddBlock={(dateISO) => {
              setSelectedDate(dateISO);
              titleInputRef.current?.focus();
            }}
          />

          {/* Add block form */}
          <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 h-fit shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Novo compromisso
            </h2>
            <form onSubmit={handleCreate} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Título</label>
                <input
                  ref={titleInputRef}
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Sessão de planejamento"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="min-w-0">
                  <label className="block text-xs font-medium text-slate-600 mb-1">Data</label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full min-w-0 max-w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-xs font-medium text-slate-600 mb-1">Horário</label>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full min-w-0 max-w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Categoria</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ScheduleEvent['category'])}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="Trabalho">Trabalho</option>
                    <option value="Pessoal">Pessoal</option>
                    <option value="Saúde">Saúde</option>
                    <option value="Estudos">Estudos</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Duração (min)
                  </label>
                  <input
                    type="number"
                    min={10}
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Adicionar à agenda</span>
              </button>
            </form>
          </section>
        </div>

        {/* Events list */}
        <section className="lg:col-span-2 bg-white rounded-[20px] border border-rose-200/75 p-6 space-y-6 shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-500" />
                <span>Blocos de {formatShortDatePT(selectedDate)}</span>
              </h2>
              <span className="text-xs text-slate-400 tabular-nums">
                {dayEvents.length} compromisso(s)
              </span>
            </div>

            <div className="mt-3 divide-y divide-slate-100">
              {dayEvents.length === 0 ? (
                <p className="py-6 text-sm text-slate-400">
                  Nenhum compromisso agendado para esta data.
                </p>
              ) : (
                dayEvents.map((evt) => (
                  <div key={evt.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => onToggleEvent(evt.id)}
                        className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 cursor-pointer ${
                          evt.completed
                            ? 'bg-rose-600 border-rose-600 text-white'
                            : 'border-slate-300 hover:border-slate-900'
                        }`}
                      >
                        {evt.completed && <Check className="w-3 h-3 stroke-[3]" />}
                      </button>
                      <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
                        {evt.time}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium truncate ${
                            evt.completed ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        >
                          {evt.title}
                        </p>
                        <p className="text-xs text-slate-400">
                          {evt.category} · {evt.durationMinutes} min
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteEvent(evt.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-4">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-700 mb-3">
                Próximos compromissos
              </h3>
              {upcomingEvents.length === 0 ? (
                <p className="py-2 text-sm text-slate-400">
                  Nenhum próximo compromisso pendente.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {upcomingEvents.map((evt) => (
                    <div key={evt.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <button
                          type="button"
                          onClick={() => onToggleEvent(evt.id)}
                          aria-label={`Marcar "${evt.title}" como já passou`}
                          title="Marcar como já passou"
                          className="w-5 h-5 rounded border border-slate-300 hover:border-rose-600 flex items-center justify-center shrink-0 cursor-pointer"
                        />
                        <span className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
                          {formatShortDatePT(evt.date)}
                        </span>
                        <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                          {evt.time}
                        </span>
                        <span className="text-slate-800 truncate">{evt.title}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="hidden sm:inline text-xs text-slate-400">
                          {evt.category}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteEvent(evt.id)}
                          aria-label={`Remover ${evt.title}`}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {pastOrDoneEvents.length > 0 && (
              <div className="pt-3 border-t border-dashed border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowPast((v) => !v)}
                  className="flex items-center justify-between w-full text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer py-1"
                >
                  <span>
                    Já passaram / concluídos ({pastOrDoneEvents.length})
                  </span>
                  <span>{showPast ? 'Ocultar' : 'Ver'}</span>
                </button>

                {showPast && (
                  <div className="mt-2 divide-y divide-slate-100">
                    {pastOrDoneEvents.map((evt) => (
                      <div key={evt.id} className="py-2.5 flex items-center justify-between gap-2 text-sm opacity-75">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <button
                            type="button"
                            onClick={() => onToggleEvent(evt.id)}
                            aria-label={`Alternar status de "${evt.title}"`}
                            title={evt.completed ? 'Reabrir compromisso' : 'Marcar como concluído'}
                            className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 cursor-pointer ${
                              evt.completed
                                ? 'bg-rose-600 border-rose-600 text-white'
                                : 'border-slate-300 hover:border-rose-600'
                            }`}
                          >
                            {evt.completed && <Check className="w-3 h-3 stroke-[3]" />}
                          </button>
                          <span className="text-xs font-medium text-slate-400 tabular-nums shrink-0">
                            {formatShortDatePT(evt.date)}
                          </span>
                          <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                            {evt.time}
                          </span>
                          <span className="text-slate-500 line-through truncate">
                            {evt.title}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteEvent(evt.id)}
                          aria-label={`Remover ${evt.title}`}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

/* ===================== TAREFAS VIEW ===================== */
interface TarefasViewProps {
  tasks: TaskItem[];
  onAddTask: (input: {
    title: string;
    priority: TaskPriority;
    deadline: TaskDeadline;
    category: string;
  }) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

export function TarefasView({
  tasks,
  onAddTask,
  onToggleTask,
  onDeleteTask,
}: TarefasViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Pendentes' | 'Concluídas' | 'Todas'>('Todas');
  const [priorityFilter, setPriorityFilter] = useState<'Todas' | TaskPriority>('Todas');

  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('Média');
  const [deadline, setDeadline] = useState<TaskDeadline>('Hoje');
  const [category, setCategory] = useState('Pessoal');

  const filtered = tasks.filter((t) => {
    if (statusFilter === 'Pendentes' && t.completed) return false;
    if (statusFilter === 'Concluídas' && !t.completed) return false;
    if (priorityFilter !== 'Todas' && t.priority !== priorityFilter) return false;
    if (search.trim() && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const trimmed = title.trim();
    onAddTask({ title: trimmed, priority, deadline, category: category.trim() || 'Pessoal' });
    setTitle('');
    if (statusFilter === 'Concluídas') setStatusFilter('Todas');
    if (priorityFilter !== 'Todas' && priorityFilter !== priority) setPriorityFilter('Todas');
    if (search.trim() && !trimmed.toLowerCase().includes(search.toLowerCase())) setSearch('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Tarefas</h1>
          <p className="text-sm text-slate-500 mt-1 tabular-nums">
            {tasks.filter((t) => !t.completed).length} pendentes ·{' '}
            {tasks.filter((t) => t.completed).length} concluídas
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar tarefa..."
              className="pl-9 pr-3 py-1.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-xl"
          >
            <option value="Todas">Todas</option>
            <option value="Pendentes">Pendentes</option>
            <option value="Concluídas">Concluídas</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as typeof priorityFilter)}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-xl"
          >
            <option value="Todas">Qualquer prioridade</option>
            <option value="Alta">Alta</option>
            <option value="Média">Média</option>
            <option value="Baixa">Baixa</option>
          </select>
        </div>
      </div>

      <section className="bg-white rounded-[20px] border border-slate-200/90 p-6">
        <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-12 gap-3 pb-5 border-b border-slate-100">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Adicionar nova tarefa..."
            className="md:col-span-5 px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            className="md:col-span-2 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
          >
            <option value="Alta">Alta</option>
            <option value="Média">Média</option>
            <option value="Baixa">Baixa</option>
          </select>
          <select
            value={deadline}
            onChange={(e) => setDeadline(e.target.value as TaskDeadline)}
            className="md:col-span-2 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
          >
            <option value="Hoje">Hoje</option>
            <option value="Amanhã">Amanhã</option>
            <option value="Esta semana">Esta semana</option>
            <option value="Atrasada">Atrasada</option>
          </select>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Categoria"
            className="md:col-span-2 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
          />
          <button
            type="submit"
            className="md:col-span-1 py-2 px-3 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-xl cursor-pointer"
          >
            Criar
          </button>
        </form>

        <div className="divide-y divide-slate-100 mt-2">
          {filtered.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">
              Nenhuma tarefa corresponde aos filtros atuais.
            </p>
          ) : (
            filtered.map((task) => (
              <div key={task.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer ${
                      task.completed
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'border-slate-300 hover:border-slate-900'
                    }`}
                  >
                    {task.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  </button>
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium truncate ${
                        task.completed ? 'line-through text-slate-400' : 'text-slate-900'
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="text-xs text-slate-400">
                      {task.category} · Prioridade {task.priority} · {task.deadline}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
