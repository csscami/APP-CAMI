import React, { useEffect, useMemo, useState } from 'react';
import { Check, Pencil, Plus, X } from 'lucide-react';
import { ExpenseCategory, ExpenseItem } from '../../types/lifeos';
import {
  EXPENSE_CATEGORY_META,
  formatBRL,
  formatShortDatePT,
  parseCurrencyInput,
} from '../../utils/formatters';
import { formatDateISO } from '../../data/initialState';

interface ExpensesCardProps {
  expenses: ExpenseItem[];
  monthlyBudget: number;
  todayISO?: string;
  onUpdateBudget: (newBudget: number) => void;
  onOpenAddExpense: () => void;
  onOpenFinances?: () => void;
}

const CATEGORIES: ExpenseCategory[] = ['Contas Fixas', 'Mercado', 'Saúde', 'Outros'];

export function ExpensesCard({
  expenses,
  monthlyBudget,
  todayISO: todayProp,
  onUpdateBudget,
  onOpenAddExpense,
  onOpenFinances,
}: ExpensesCardProps) {
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetDraft, setBudgetDraft] = useState(String(monthlyBudget));
  const [budgetSaved, setBudgetSaved] = useState(false);

  useEffect(() => {
    if (!editingBudget) {
      setBudgetDraft(String(monthlyBudget));
    }
  }, [monthlyBudget, editingBudget]);

  const todayISO = todayProp ?? formatDateISO(new Date());
  const currentMonthPrefix = todayISO.slice(0, 7);

  const { totalsByCategory, totalSpent, totalAllSpent, recentExpenses } = useMemo(() => {
    const monthly = expenses.filter((e) => !e.date || e.date.startsWith(currentMonthPrefix));
    const totals: Record<ExpenseCategory, number> = {
      'Contas Fixas': 0,
      Mercado: 0,
      Saúde: 0,
      Outros: 0,
    };

    let monthSum = 0;
    for (const exp of monthly) {
      const cat: ExpenseCategory = CATEGORIES.includes(exp.category) ? exp.category : 'Outros';
      const amt = Number.isFinite(exp.amount) ? exp.amount : 0;
      totals[cat] += amt;
      monthSum += amt;
    }

    let allSum = 0;
    for (const exp of expenses) {
      allSum += Number.isFinite(exp.amount) ? exp.amount : 0;
    }

    const recent = [...expenses]
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .slice(0, 4);

    return {
      totalsByCategory: totals,
      totalSpent: monthSum,
      totalAllSpent: allSum,
      recentExpenses: recent,
    };
  }, [expenses, currentMonthPrefix]);

  const budgetSafe = Math.max(1, monthlyBudget);
  const remaining = monthlyBudget - totalSpent;
  const totalPct = Math.min(100, Math.round((totalSpent / budgetSafe) * 100));
  const hasOtherMonths = Math.abs(totalAllSpent - totalSpent) > 0.009;

  const saveBudget = () => {
    const val = parseCurrencyInput(budgetDraft);
    if (val !== null) {
      onUpdateBudget(val);
      setBudgetDraft(String(val));
      setBudgetSaved(true);
      window.setTimeout(() => setBudgetSaved(false), 2000);
    } else {
      setBudgetDraft(String(monthlyBudget));
    }
    setEditingBudget(false);
  };

  const cancelBudget = () => {
    setBudgetDraft(String(monthlyBudget));
    setEditingBudget(false);
  };

  return (
    <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Controle de gastos
          </h2>
          <button
            type="button"
            onClick={onOpenAddExpense}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Gasto</span>
          </button>
        </div>

        {/* Total Spent vs Editable Budget */}
        <div className="mt-4">
          <div className="flex items-baseline justify-between gap-2 flex-wrap">
            <span className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {formatBRL(totalSpent)}
            </span>

            <div className="flex items-center gap-1 text-xs text-slate-500">
              <span>de</span>
              {editingBudget ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    saveBudget();
                  }}
                  className="inline-flex items-center gap-1"
                >
                  <input
                    type="text"
                    inputMode="decimal"
                    autoFocus
                    aria-label="Meta mensal de gastos"
                    value={budgetDraft}
                    onChange={(e) => setBudgetDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        e.preventDefault();
                        cancelBudget();
                      }
                    }}
                    className="w-24 px-2 py-1 text-xs font-semibold text-slate-900 bg-rose-50/70 border border-rose-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                  <button
                    type="submit"
                    aria-label="Salvar meta"
                    title="Salvar meta"
                    className="p-1 text-white bg-rose-600 hover:bg-rose-700 rounded-md cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={cancelBudget}
                    aria-label="Cancelar edição"
                    title="Cancelar"
                    className="p-1 text-slate-500 hover:bg-slate-100 rounded-md cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setBudgetDraft(String(monthlyBudget));
                    setEditingBudget(true);
                  }}
                  title="Clique para editar orçamento mensal"
                  className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-rose-700 tabular-nums cursor-pointer"
                >
                  <span>{formatBRL(monthlyBudget)}</span>
                  <Pencil className="w-3 h-3 text-slate-400" />
                  {budgetSaved && (
                    <span className="text-[10px] font-medium text-emerald-700 ml-1">Salvo</span>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Segmented Progress Bar */}
          <div className="mt-3 h-2.5 w-full bg-rose-100/70 rounded-full overflow-hidden flex">
            {CATEGORIES.map((cat) => {
              const amount = totalsByCategory[cat];
              if (amount <= 0) return null;
              const widthPct = Math.min(100, (amount / Math.max(budgetSafe, totalSpent)) * 100);
              return (
                <div
                  key={cat}
                  title={`${cat}: ${formatBRL(amount)}`}
                  className="h-full transition-all duration-200 first:rounded-l-full last:rounded-r-full"
                  style={{
                    width: `${widthPct}%`,
                    backgroundColor: EXPENSE_CATEGORY_META[cat].color,
                  }}
                />
              );
            })}
          </div>

          <div className="mt-2 flex items-center justify-between text-xs text-slate-500 tabular-nums">
            <span>{totalPct}% do orçamento utilizado</span>
            <span className={remaining < 0 ? 'text-rose-600 font-medium' : 'text-slate-600'}>
              {remaining >= 0
                ? `${formatBRL(remaining)} disponível`
                : `${formatBRL(Math.abs(remaining))} acima`}
            </span>
          </div>

          {hasOtherMonths && (
            <p className="mt-1.5 text-[11px] text-slate-400 tabular-nums">
              Total geral registrado (todos os meses):{' '}
              <span className="font-semibold text-slate-600">{formatBRL(totalAllSpent)}</span>
            </p>
          )}
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="mt-5 pt-4 border-t border-rose-100 space-y-2.5">
        {CATEGORIES.map((cat) => {
          const amount = totalsByCategory[cat];
          const pct = totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0;
          return (
            <div key={cat} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  aria-hidden="true"
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: EXPENSE_CATEGORY_META[cat].color }}
                />
                <span className="text-slate-700 truncate">{cat}</span>
              </div>
              <div className="flex items-center gap-2.5 tabular-nums shrink-0">
                <span className="text-xs text-slate-400">{pct}%</span>
                <span className="font-medium text-slate-900">{formatBRL(amount)}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Expenses List */}
      <div className="mt-5 pt-4 border-t border-rose-100">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <h3 className="text-xs font-semibold text-slate-600">Últimos gastos</h3>
          {onOpenFinances && (
            <button
              type="button"
              onClick={onOpenFinances}
              className="text-xs font-medium text-rose-700 hover:text-rose-900 transition-colors cursor-pointer"
            >
              Ver todos
            </button>
          )}
        </div>

        {recentExpenses.length === 0 ? (
          <p className="text-xs text-slate-400 py-2">Nenhum gasto registrado ainda.</p>
        ) : (
          <div className="divide-y divide-rose-100/70">
            {recentExpenses.map((exp) => {
              const cat: ExpenseCategory = CATEGORIES.includes(exp.category)
                ? exp.category
                : 'Outros';
              return (
                <div key={exp.id} className="py-2 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: EXPENSE_CATEGORY_META[cat].color }}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-800 truncate">
                        {exp.description}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {cat}
                        {exp.date ? ` · ${formatShortDatePT(exp.date)}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-slate-900 tabular-nums shrink-0">
                    {formatBRL(exp.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
