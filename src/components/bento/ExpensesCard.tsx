import React, { useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { ExpenseCategory, ExpenseItem } from '../../types/lifeos';
import { EXPENSE_CATEGORY_META, formatBRL } from '../../utils/formatters';

interface ExpensesCardProps {
  expenses: ExpenseItem[];
  monthlyBudget: number;
  onUpdateBudget: (newBudget: number) => void;
  onOpenAddExpense: () => void;
}

const CATEGORIES: ExpenseCategory[] = ['Contas Fixas', 'Mercado', 'Saúde', 'Outros'];

export function ExpensesCard({
  expenses,
  monthlyBudget,
  onUpdateBudget,
  onOpenAddExpense,
}: ExpensesCardProps) {
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetDraft, setBudgetDraft] = useState(String(monthlyBudget));

  const now = new Date();
  const currentMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const monthlyExpenses = expenses.filter((e) => e.date.startsWith(currentMonthPrefix));

  const totalsByCategory: Record<ExpenseCategory, number> = {
    'Contas Fixas': 0,
    Mercado: 0,
    Saúde: 0,
    Outros: 0,
  };

  let totalSpent = 0;
  for (const exp of monthlyExpenses) {
    totalsByCategory[exp.category] = (totalsByCategory[exp.category] || 0) + exp.amount;
    totalSpent += exp.amount;
  }

  const budgetSafe = Math.max(1, monthlyBudget);
  const remaining = monthlyBudget - totalSpent;
  const totalPct = Math.min(100, Math.round((totalSpent / budgetSafe) * 100));

  const saveBudget = () => {
    const val = parseFloat(budgetDraft.replace(',', '.'));
    if (!isNaN(val) && val > 0) {
      onUpdateBudget(val);
    } else {
      setBudgetDraft(String(monthlyBudget));
    }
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
                <input
                  type="number"
                  autoFocus
                  min="1"
                  value={budgetDraft}
                  onChange={(e) => setBudgetDraft(e.target.value)}
                  onBlur={saveBudget}
                  onKeyDown={(e) => e.key === 'Enter' && saveBudget()}
                  className="w-24 px-1.5 py-0.5 text-xs font-semibold text-slate-900 bg-slate-50 border border-slate-300 rounded tabular-nums focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setBudgetDraft(String(monthlyBudget));
                    setEditingBudget(true);
                  }}
                  title="Clique para editar orçamento mensal"
                  className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-slate-900 tabular-nums cursor-pointer"
                >
                  <span>{formatBRL(monthlyBudget)}</span>
                  <Pencil className="w-3 h-3 text-slate-400" />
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
    </section>
  );
}
