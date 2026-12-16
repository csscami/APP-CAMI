import React, { useEffect, useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { HabitIconKey, HabitItem } from '../types/lifeos';
import { HABIT_COLOR_OPTIONS, HABIT_ICON_OPTIONS, HABIT_ICONS } from '../utils/habitMeta';

interface HabitManagerModalProps {
  isOpen: boolean;
  habits: HabitItem[];
  initialMode?: 'list' | 'add';
  initialEditHabitId?: string | null;
  onClose: () => void;
  onAddHabit: (habit: Omit<HabitItem, 'id' | 'completedDates'>) => void;
  onUpdateHabit: (
    habitId: string,
    patch: Partial<Pick<HabitItem, 'label' | 'icon' | 'targetDaysPerWeek' | 'color'>>
  ) => void;
  onDeleteHabit: (habitId: string) => void;
}

export function HabitManagerModal({
  isOpen,
  habits,
  initialMode = 'list',
  initialEditHabitId = null,
  onClose,
  onAddHabit,
  onUpdateHabit,
  onDeleteHabit,
}: HabitManagerModalProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState<boolean>(false);

  // Shared form state for add/edit
  const [label, setLabel] = useState('');
  const [icon, setIcon] = useState<HabitIconKey>('water');
  const [color, setColor] = useState<string>(HABIT_COLOR_OPTIONS[0].hex);
  const [targetDays, setTargetDays] = useState<string>('5');

  useEffect(() => {
    if (!isOpen) return;
    setConfirmDeleteId(null);

    if (initialEditHabitId) {
      const target = habits.find((h) => h.id === initialEditHabitId);
      if (target) {
        setIsAdding(false);
        setEditingId(target.id);
        setLabel(target.label);
        setIcon(target.icon);
        setColor(target.color);
        setTargetDays(String(target.targetDaysPerWeek));
        return;
      }
    }

    if (initialMode === 'add') {
      setEditingId(null);
      setIsAdding(true);
      setLabel('');
      setIcon('water');
      setColor(HABIT_COLOR_OPTIONS[0].hex);
      setTargetDays('5');
    } else {
      setEditingId(null);
      setIsAdding(false);
    }
  }, [isOpen, initialMode, initialEditHabitId, habits]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKey);
    }
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const startAdding = () => {
    setEditingId(null);
    setConfirmDeleteId(null);
    setLabel('');
    setIcon('water');
    setColor(HABIT_COLOR_OPTIONS[0].hex);
    setTargetDays('5');
    setIsAdding(true);
  };

  const startEditing = (habit: HabitItem) => {
    setIsAdding(false);
    setConfirmDeleteId(null);
    setEditingId(habit.id);
    setLabel(habit.label);
    setIcon(habit.icon);
    setColor(habit.color);
    setTargetDays(String(habit.targetDaysPerWeek));
  };

  const cancelForm = () => {
    setIsAdding(false);
    setEditingId(null);
  };

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;
    onAddHabit({
      label: label.trim(),
      icon,
      color,
      targetDaysPerWeek: Math.min(7, Math.max(1, Number(targetDays) || 5)),
    });
    setIsAdding(false);
    setLabel('');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId || !label.trim()) return;
    onUpdateHabit(editingId, {
      label: label.trim(),
      icon,
      color,
      targetDaysPerWeek: Math.min(7, Math.max(1, Number(targetDays) || 5)),
    });
    setEditingId(null);
  };

  const renderHabitForm = (mode: 'add' | 'edit', onSubmit: (e: React.FormEvent) => void) => (
    <form
      onSubmit={onSubmit}
      className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-3.5"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold text-rose-950">
          {mode === 'add' ? 'Novo hábito' : 'Editar hábito'}
        </h3>
        <button
          type="button"
          onClick={cancelForm}
          className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
        >
          Cancelar
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <label className="block text-[11px] font-medium text-slate-600 mb-1">
            Nome do hábito
          </label>
          <input
            type="text"
            autoFocus
            required
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Ex: Alongar 10 min"
            className="w-full px-3 py-2 text-sm bg-white border border-rose-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-600 mb-1">
            Meta semanal (dias)
          </label>
          <input
            type="number"
            min={1}
            max={7}
            value={targetDays}
            onChange={(e) => setTargetDays(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-rose-200 rounded-xl tabular-nums focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-medium text-slate-600 mb-1.5">Ícone</label>
        <div className="grid grid-cols-5 gap-1.5">
          {HABIT_ICON_OPTIONS.map((opt) => {
            const IconComp = HABIT_ICONS[opt.key];
            const selected = icon === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setIcon(opt.key)}
                title={opt.label}
                className={`py-2 px-1 rounded-xl border flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  selected
                    ? 'bg-white border-rose-500 ring-1 ring-rose-500 text-rose-700'
                    : 'bg-white/75 border-rose-100 text-slate-600 hover:bg-white hover:border-rose-300'
                }`}
              >
                <span style={selected ? { color } : undefined}>
                  <IconComp className="w-4 h-4" />
                </span>
                <span className="text-[10px] truncate max-w-full px-0.5">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-medium text-slate-600 mb-1.5">Cor do anel</label>
        <div className="flex flex-wrap items-center gap-2">
          {HABIT_COLOR_OPTIONS.map((c) => {
            const selected = color.toLowerCase() === c.hex.toLowerCase();
            return (
              <button
                key={c.hex}
                type="button"
                onClick={() => setColor(c.hex)}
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

      <div className="flex justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={cancelForm}
          className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-rose-100/70 rounded-xl transition-colors cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors cursor-pointer"
        >
          {mode === 'add' ? 'Criar hábito' : 'Salvar alterações'}
        </button>
      </div>
    </form>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="habit-manager-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-2xl border border-rose-200 shadow-xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-rose-100">
          <div>
            <h2 id="habit-manager-title" className="font-display text-base font-semibold text-slate-900">
              Gerenciar hábitos
            </h2>
            <p className="text-xs text-slate-400">
              Adicione, edite ou remova seus hábitos diários
            </p>
          </div>
          <div className="flex items-center gap-2">
            {!isAdding && (
              <button
                type="button"
                onClick={startAdding}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar janela"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto space-y-3">
          {isAdding && renderHabitForm('add', handleSaveNew)}

          {habits.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-slate-500">Você ainda não tem hábitos cadastrados.</p>
              {!isAdding && (
                <button
                  type="button"
                  onClick={startAdding}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Adicionar primeiro hábito</span>
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-rose-100">
              {habits.map((habit) => {
                const IconComp = HABIT_ICONS[habit.icon] ?? HABIT_ICONS.water;
                const isEditingThis = editingId === habit.id;
                const isConfirmingDelete = confirmDeleteId === habit.id;

                if (isEditingThis) {
                  return (
                    <div key={habit.id} className="py-2.5">
                      {renderHabitForm('edit', handleSaveEdit)}
                    </div>
                  );
                }

                return (
                  <div
                    key={habit.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-10 h-10 rounded-full border-2 flex items-center justify-center shrink-0 bg-white"
                        style={{ borderColor: habit.color, color: habit.color }}
                      >
                        <IconComp className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{habit.label}</p>
                        <p className="text-xs text-slate-400 tabular-nums">
                          Meta: {habit.targetDaysPerWeek} {habit.targetDaysPerWeek === 1 ? 'dia' : 'dias'}/semana · {habit.completedDates.length} registro(s)
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-1 bg-rose-50 border border-rose-200 rounded-xl px-2 py-1">
                          <span className="text-[11px] font-medium text-rose-800 mr-1">
                            Apagar?
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteHabit(habit.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-0.5 text-[11px] font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                          >
                            Sim
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-white rounded-lg cursor-pointer"
                          >
                            Não
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => startEditing(habit)}
                            title={`Editar ${habit.label}`}
                            aria-label={`Editar ${habit.label}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-rose-800 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Editar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(habit.id)}
                            title={`Apagar ${habit.label}`}
                            aria-label={`Apagar ${habit.label}`}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
