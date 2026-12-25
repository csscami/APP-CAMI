import React, { useState, useEffect } from 'react';
import { Check, X } from 'lucide-react';
import {
  ExpenseCategory,
  HabitIconKey,
  HabitItem,
  MoodKey,
  ScheduleEvent,
  TaskDeadline,
  TaskPriority,
} from '../types/lifeos';
import { formatDateISO } from '../data/initialState';
import { MOOD_OPTIONS } from '../utils/formatters';
import { HABIT_COLOR_OPTIONS, HABIT_ICON_OPTIONS, HABIT_ICONS } from '../utils/habitMeta';

export type QuickModalType = 'task' | 'event' | 'expense' | 'journal' | 'habit' | null;

interface QuickModalsProps {
  modalType: QuickModalType;
  defaultEventDate?: string;
  onClose: () => void;
  onAddTask: (input: {
    title: string;
    priority: TaskPriority;
    deadline: TaskDeadline;
    category: string;
  }) => void;
  onAddEvent: (input: Omit<ScheduleEvent, 'id'>) => void;
  onAddExpense: (input: {
    description: string;
    amount: number;
    category: ExpenseCategory;
    date?: string;
  }) => void;
  onAddJournal: (input: {
    date: string;
    title: string;
    content: string;
    mood: MoodKey;
  }) => void;
  onAddHabit?: (input: Omit<HabitItem, 'id' | 'completedDates'>) => void;
}

export function QuickModals({
  modalType,
  defaultEventDate,
  onClose,
  onAddTask,
  onAddEvent,
  onAddExpense,
  onAddJournal,
  onAddHabit,
}: QuickModalsProps) {
  const todayISO = formatDateISO(new Date());

  // Task state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('Média');
  const [taskDeadline, setTaskDeadline] = useState<TaskDeadline>('Hoje');
  const [taskCategory, setTaskCategory] = useState('Pessoal');

  // Event state
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState(defaultEventDate || todayISO);
  const [eventTime, setEventTime] = useState('14:00');
  const [eventDuration, setEventDuration] = useState('60');
  const [eventCategory, setEventCategory] = useState<ScheduleEvent['category']>('Trabalho');

  // Expense state
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expCat, setExpCat] = useState<ExpenseCategory>('Mercado');
  const [expDate, setExpDate] = useState(todayISO);

  // Journal state
  const [jrnTitle, setJrnTitle] = useState('');
  const [jrnContent, setJrnContent] = useState('');
  const [jrnMood, setJrnMood] = useState<MoodKey>('bem');

  // Habit state
  const [habLabel, setHabLabel] = useState('');
  const [habIcon, setHabIcon] = useState<HabitIconKey>('water');
  const [habColor, setHabColor] = useState<string>(HABIT_COLOR_OPTIONS[0].hex);
  const [habTarget, setHabTarget] = useState('5');

  useEffect(() => {
    if (defaultEventDate) {
      setEventDate(defaultEventDate);
    }
  }, [defaultEventDate]);

  useEffect(() => {
    if (modalType === 'expense') {
      setExpDate(formatDateISO(new Date()));
    }
  }, [modalType]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (modalType) {
      window.addEventListener('keydown', handleKey);
    }
    return () => window.removeEventListener('keydown', handleKey);
  }, [modalType, onClose]);

  if (!modalType) return null;

  const titles: Record<Exclude<QuickModalType, null>, string> = {
    task: 'Nova tarefa',
    event: 'Novo bloco na agenda',
    expense: 'Registrar gasto',
    journal: 'Nova entrada no diário',
    habit: 'Novo hábito',
  };

  const handleTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    onAddTask({
      title: taskTitle,
      priority: taskPriority,
      deadline: taskDeadline,
      category: taskCategory,
    });
    setTaskTitle('');
    onClose();
  };

  const handleEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim()) return;
    onAddEvent({
      title: eventTitle.trim(),
      date: eventDate,
      time: eventTime,
      durationMinutes: Number(eventDuration) || 45,
      category: eventCategory,
      completed: false,
    });
    setEventTitle('');
    onClose();
  };

  const handleExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(expAmount.replace(',', '.'));
    if (!expDesc.trim() || isNaN(numeric) || numeric <= 0) return;
    onAddExpense({
      description: expDesc.trim(),
      amount: numeric,
      category: expCat,
      date: expDate?.trim() || formatDateISO(new Date()),
    });
    setExpDesc('');
    setExpAmount('');
    onClose();
  };

  const handleJournalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jrnTitle.trim() || !jrnContent.trim()) return;
    onAddJournal({
      date: todayISO,
      title: jrnTitle.trim(),
      content: jrnContent.trim(),
      mood: jrnMood,
    });
    setJrnTitle('');
    setJrnContent('');
    onClose();
  };

  const handleHabitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!habLabel.trim() || !onAddHabit) return;
    onAddHabit({
      label: habLabel.trim(),
      icon: habIcon,
      targetDaysPerWeek: Math.min(7, Math.max(1, Number(habTarget) || 5)),
      color: habColor,
    });
    setHabLabel('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 id="quick-modal-title" className="font-display text-base font-semibold text-slate-900">
            {titles[modalType]}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {modalType === 'task' && (
            <form onSubmit={handleTaskSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Título da tarefa
                </label>
                <input
                  type="text"
                  autoFocus
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="Ex: Enviar relatório semanal"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Prioridade
                  </label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900"
                  >
                    <option value="Alta">Alta</option>
                    <option value="Média">Média</option>
                    <option value="Baixa">Baixa</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Prazo</label>
                  <select
                    value={taskDeadline}
                    onChange={(e) => setTaskDeadline(e.target.value as TaskDeadline)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900"
                  >
                    <option value="Hoje">Hoje</option>
                    <option value="Amanhã">Amanhã</option>
                    <option value="Esta semana">Esta semana</option>
                    <option value="Atrasada">Atrasada</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Categoria</label>
                <input
                  type="text"
                  value={taskCategory}
                  onChange={(e) => setTaskCategory(e.target.value)}
                  placeholder="Carreira, Casa, Estudos..."
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors cursor-pointer"
                >
                  Adicionar tarefa
                </button>
              </div>
            </form>
          )}

          {modalType === 'event' && (
            <form onSubmit={handleEventSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Título do compromisso
                </label>
                <input
                  type="text"
                  autoFocus
                  required
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  placeholder="Ex: Reunião de alinhamento"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Data</label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Horário</label>
                  <input
                    type="time"
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Categoria
                  </label>
                  <select
                    value={eventCategory}
                    onChange={(e) => setEventCategory(e.target.value as ScheduleEvent['category'])}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900"
                  >
                    <option value="Trabalho">Trabalho</option>
                    <option value="Pessoal">Pessoal</option>
                    <option value="Saúde">Saúde</option>
                    <option value="Estudos">Estudos</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Duração (min)
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="480"
                    value={eventDuration}
                    onChange={(e) => setEventDuration(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 tabular-nums"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors cursor-pointer"
                >
                  Salvar bloco
                </button>
              </div>
            </form>
          )}

          {modalType === 'expense' && (
            <form onSubmit={handleExpenseSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Descrição do gasto
                </label>
                <input
                  type="text"
                  autoFocus
                  required
                  value={expDesc}
                  onChange={(e) => setExpDesc(e.target.value)}
                  placeholder="Ex: Supermercado do mês"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Valor (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={expAmount}
                    onChange={(e) => setExpAmount(e.target.value)}
                    placeholder="0,00"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Categoria
                  </label>
                  <select
                    value={expCat}
                    onChange={(e) => setExpCat(e.target.value as ExpenseCategory)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900"
                  >
                    <option value="Contas Fixas">Contas Fixas</option>
                    <option value="Mercado">Mercado</option>
                    <option value="Saúde">Saúde</option>
                    <option value="Outros">Outros</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Data</label>
                <input
                  type="date"
                  value={expDate}
                  onChange={(e) => setExpDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 tabular-nums"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors cursor-pointer"
                >
                  Adicionar gasto
                </button>
              </div>
            </form>
          )}

          {modalType === 'journal' && (
            <form onSubmit={handleJournalSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Como você está se sentindo?
                </label>
                <div className="flex items-center gap-2">
                  {MOOD_OPTIONS.map((m) => (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => setJrnMood(m.key)}
                      className={`flex-1 py-2 rounded-xl border text-center transition-colors cursor-pointer ${
                        jrnMood === m.key
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-rose-50/70 border-rose-200 hover:bg-rose-100 text-slate-700'
                      }`}
                    >
                      <span className="text-lg block leading-none">{m.emoji}</span>
                      <span className="text-[11px] mt-1 block">{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Título</label>
                <input
                  type="text"
                  autoFocus
                  required
                  value={jrnTitle}
                  onChange={(e) => setJrnTitle(e.target.value)}
                  placeholder="Ex: Reflexão do fim do dia"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Anotações
                </label>
                <textarea
                  rows={4}
                  required
                  value={jrnContent}
                  onChange={(e) => setJrnContent(e.target.value)}
                  placeholder="Escreva sobre seu dia, aprendizados ou gratidão..."
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors cursor-pointer"
                >
                  Salvar no diário
                </button>
              </div>
            </form>
          )}

          {modalType === 'habit' && (
            <form onSubmit={handleHabitSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Nome do hábito
                  </label>
                  <input
                    type="text"
                    autoFocus
                    required
                    value={habLabel}
                    onChange={(e) => setHabLabel(e.target.value)}
                    placeholder="Ex: Alongar 10 min"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Meta (dias/sem)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={7}
                    value={habTarget}
                    onChange={(e) => setHabTarget(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Ícone</label>
                <div className="grid grid-cols-5 gap-1.5">
                  {HABIT_ICON_OPTIONS.map((opt) => {
                    const IconComp = HABIT_ICONS[opt.key];
                    const selected = habIcon === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setHabIcon(opt.key)}
                        className={`py-2 px-1 rounded-xl border flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                          selected
                            ? 'bg-rose-50 border-rose-500 text-rose-700'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-white'
                        }`}
                      >
                        <span style={selected ? { color: habColor } : undefined}>
                          <IconComp className="w-4 h-4" />
                        </span>
                        <span className="text-[10px] truncate max-w-full px-0.5">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Cor do anel
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {HABIT_COLOR_OPTIONS.map((c) => {
                    const selected = habColor.toLowerCase() === c.hex.toLowerCase();
                    return (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => setHabColor(c.hex)}
                        title={c.name}
                        aria-label={c.name}
                        className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                          selected ? 'scale-110 ring-2 ring-offset-2 ring-rose-500' : 'hover:scale-105'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      >
                        {selected && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors cursor-pointer"
                >
                  Criar hábito
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
