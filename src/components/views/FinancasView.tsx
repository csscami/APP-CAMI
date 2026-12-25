import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CreditCard,
  Pencil,
  PiggyBank,
  Plus,
  Receipt,
  Search,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import {
  BalanceAccountItem,
  DebtItem,
  ExpenseCategory,
  ExpenseItem,
  FixedBillItem,
} from '../../types/lifeos';
import {
  EXPENSE_CATEGORY_META,
  formatBRL,
  formatShortDatePT,
  parseCurrencyInput,
} from '../../utils/formatters';
import { formatDateISO } from '../../data/initialState';

interface FinancasViewProps {
  expenses: ExpenseItem[];
  fixedBills: FixedBillItem[];
  balances: BalanceAccountItem[];
  debts: DebtItem[];
  monthlyBudget: number;
  todayISO?: string;
  onUpdateBudget: (val: number) => void;
  onAddExpense: (input: {
    description: string;
    amount: number;
    category: ExpenseCategory;
    date?: string;
  }) => void;
  onUpdateExpense: (id: string, patch: Partial<Omit<ExpenseItem, 'id'>>) => void;
  onDeleteExpense: (id: string) => void;
  onAddFixedBill: (input: Omit<FixedBillItem, 'id'>) => void;
  onToggleFixedBillPaid: (id: string) => void;
  onUpdateFixedBill: (id: string, patch: Partial<Omit<FixedBillItem, 'id'>>) => void;
  onDeleteFixedBill: (id: string) => void;
  onAddBalance: (input: Omit<BalanceAccountItem, 'id'>) => void;
  onUpdateBalance: (id: string, patch: Partial<Omit<BalanceAccountItem, 'id'>>) => void;
  onDeleteBalance: (id: string) => void;
  onAddDebt: (input: Omit<DebtItem, 'id'>) => void;
  onToggleDebtPaid: (id: string) => void;
  onUpdateDebt: (id: string, patch: Partial<Omit<DebtItem, 'id'>>) => void;
  onDeleteDebt: (id: string) => void;
}

const EXPENSE_CATEGORIES: ExpenseCategory[] = ['Contas Fixas', 'Mercado', 'Saúde', 'Outros'];

export function FinancasView({
  expenses,
  fixedBills,
  balances,
  debts,
  monthlyBudget,
  todayISO: todayProp,
  onUpdateBudget,
  onAddExpense,
  onUpdateExpense,
  onDeleteExpense,
  onAddFixedBill,
  onToggleFixedBillPaid,
  onUpdateFixedBill,
  onDeleteFixedBill,
  onAddBalance,
  onUpdateBalance,
  onDeleteBalance,
  onAddDebt,
  onToggleDebtPaid,
  onUpdateDebt,
  onDeleteDebt,
}: FinancasViewProps) {
  const todayISO = todayProp ?? formatDateISO(new Date());
  const currentMonthPrefix = todayISO.slice(0, 7);

  // Expenses form & filters
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expCat, setExpCat] = useState<ExpenseCategory>('Mercado');
  const [expDate, setExpDate] = useState(todayISO);
  const [catFilter, setCatFilter] = useState<'Todas' | ExpenseCategory>('Todas');
  const [expSearch, setExpSearch] = useState('');
  const [editingExpId, setEditingExpId] = useState<string | null>(null);
  const [editExpDesc, setEditExpDesc] = useState('');
  const [editExpAmount, setEditExpAmount] = useState('');
  const [editExpCat, setEditExpCat] = useState<ExpenseCategory>('Mercado');
  const [editExpDate, setEditExpDate] = useState(todayISO);

  // Editable monthly budget
  const [editingBudget, setEditingBudget] = useState(false);
  const [editingKpiBudget, setEditingKpiBudget] = useState(false);
  const [budgetDraft, setBudgetDraft] = useState(String(monthlyBudget));
  const [budgetSaved, setBudgetSaved] = useState(false);

  useEffect(() => {
    if (!editingBudget && !editingKpiBudget) {
      setBudgetDraft(String(monthlyBudget));
    }
  }, [monthlyBudget, editingBudget, editingKpiBudget]);

  // Balance ("Quanto eu tenho") form & edit
  const [balName, setBalName] = useState('');
  const [balAmount, setBalAmount] = useState('');
  const [editingBalId, setEditingBalId] = useState<string | null>(null);
  const [editBalName, setEditBalName] = useState('');
  const [editBalAmount, setEditBalAmount] = useState('');

  // Debt ("Quanto tô devendo") form & edit
  const [debtWhat, setDebtWhat] = useState('');
  const [debtWho, setDebtWho] = useState('');
  const [debtAmount, setDebtAmount] = useState('');
  const [debtDueDate, setDebtDueDate] = useState('');
  const [editingDebtId, setEditingDebtId] = useState<string | null>(null);
  const [editDebtWhat, setEditDebtWhat] = useState('');
  const [editDebtWho, setEditDebtWho] = useState('');
  const [editDebtAmount, setEditDebtAmount] = useState('');
  const [editDebtDueDate, setEditDebtDueDate] = useState('');

  // Fixed bills ("Contas fixas") form & edit
  const [billTitle, setBillTitle] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [billDueDay, setBillDueDay] = useState('10');
  const [editingBillId, setEditingBillId] = useState<string | null>(null);
  const [editBillTitle, setEditBillTitle] = useState('');
  const [editBillAmount, setEditBillAmount] = useState('');
  const [editBillDueDay, setEditBillDueDay] = useState('10');

  // Computed KPI totals
  const summary = useMemo(() => {
    const monthlyExpenses = expenses.filter(
      (e) => !e.date || e.date.startsWith(currentMonthPrefix)
    );
    const monthSpent = monthlyExpenses.reduce(
      (acc, e) => acc + (Number.isFinite(e.amount) ? e.amount : 0),
      0
    );
    const totalAllSpent = expenses.reduce(
      (acc, e) => acc + (Number.isFinite(e.amount) ? e.amount : 0),
      0
    );

    const byCategory: Record<ExpenseCategory, number> = {
      'Contas Fixas': 0,
      Mercado: 0,
      Saúde: 0,
      Outros: 0,
    };
    for (const e of monthlyExpenses) {
      const cat: ExpenseCategory = EXPENSE_CATEGORIES.includes(e.category) ? e.category : 'Outros';
      byCategory[cat] = (byCategory[cat] || 0) + (Number.isFinite(e.amount) ? e.amount : 0);
    }

    const totalBalance = balances.reduce((acc, b) => acc + b.amount, 0);
    const openDebts = debts.filter((d) => !d.paid);
    const paidDebtsCount = debts.filter((d) => d.paid).length;
    const totalOwed = openDebts.reduce((acc, d) => acc + d.amount, 0);

    const totalFixed = fixedBills.reduce((acc, f) => acc + f.amount, 0);
    const fixedPaid = fixedBills.filter((f) => f.paid).reduce((acc, f) => acc + f.amount, 0);
    const fixedPending = totalFixed - fixedPaid;
    const fixedPaidCount = fixedBills.filter((f) => f.paid).length;

    const budgetSafe = Math.max(1, monthlyBudget);
    const budgetPct = Math.min(100, Math.round((monthSpent / budgetSafe) * 100));

    return {
      monthSpent,
      totalAllSpent,
      hasOtherMonths: Math.abs(totalAllSpent - monthSpent) > 0.009,
      byCategory,
      budgetPct,
      budgetSafe,
      totalBalance,
      openDebtsCount: openDebts.length,
      paidDebtsCount,
      totalOwed,
      netBalance: totalBalance - totalOwed,
      totalFixed,
      fixedPaid,
      fixedPending,
      fixedPaidCount,
    };
  }, [expenses, balances, debts, fixedBills, monthlyBudget, currentMonthPrefix]);

  const sortedFixedBills = useMemo(
    () => [...fixedBills].sort((a, b) => a.dueDay - b.dueDay),
    [fixedBills]
  );

  const sortedDebts = useMemo(
    () =>
      [...debts].sort((a, b) => {
        if (a.paid !== b.paid) return a.paid ? 1 : -1;
        return (a.dueDate ?? '9999-12-31').localeCompare(b.dueDate ?? '9999-12-31');
      }),
    [debts]
  );

  const filteredExpenses = useMemo(() => {
    return [...expenses]
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .filter((e) => {
        if (catFilter !== 'Todas' && e.category !== catFilter) return false;
        if (
          expSearch.trim() &&
          !e.description.toLowerCase().includes(expSearch.toLowerCase()) &&
          !e.category.toLowerCase().includes(expSearch.toLowerCase())
        ) {
          return false;
        }
        return true;
      });
  }, [expenses, catFilter, expSearch]);

  const filteredTotal = useMemo(
    () => filteredExpenses.reduce((acc, e) => acc + (Number.isFinite(e.amount) ? e.amount : 0), 0),
    [filteredExpenses]
  );

  // Handlers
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
    setEditingKpiBudget(false);
  };

  const cancelBudget = () => {
    setBudgetDraft(String(monthlyBudget));
    setEditingBudget(false);
    setEditingKpiBudget(false);
  };

  const handleAddBalanceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(balAmount.replace(',', '.'));
    if (!balName.trim() || isNaN(val) || val < 0) return;
    onAddBalance({ name: balName.trim(), amount: val });
    setBalName('');
    setBalAmount('');
  };

  const handleSaveBalanceEdit = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    const val = parseFloat(editBalAmount.replace(',', '.'));
    if (!editBalName.trim() || isNaN(val) || val < 0) return;
    onUpdateBalance(id, { name: editBalName.trim(), amount: val });
    setEditingBalId(null);
  };

  const handleAddDebtSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(debtAmount.replace(',', '.'));
    if (!debtWhat.trim() || !debtWho.trim() || isNaN(val) || val <= 0) return;
    onAddDebt({
      what: debtWhat.trim(),
      who: debtWho.trim(),
      amount: val,
      dueDate: debtDueDate || undefined,
      paid: false,
    });
    setDebtWhat('');
    setDebtWho('');
    setDebtAmount('');
    setDebtDueDate('');
  };

  const handleSaveDebtEdit = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    const val = parseFloat(editDebtAmount.replace(',', '.'));
    if (!editDebtWhat.trim() || !editDebtWho.trim() || isNaN(val) || val <= 0) return;
    onUpdateDebt(id, {
      what: editDebtWhat.trim(),
      who: editDebtWho.trim(),
      amount: val,
      dueDate: editDebtDueDate || undefined,
    });
    setEditingDebtId(null);
  };

  const handleAddBillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(billAmount.replace(',', '.'));
    const day = Math.min(31, Math.max(1, parseInt(billDueDay, 10) || 10));
    if (!billTitle.trim() || isNaN(val) || val <= 0) return;
    onAddFixedBill({
      title: billTitle.trim(),
      amount: val,
      dueDay: day,
      paid: false,
    });
    setBillTitle('');
    setBillAmount('');
  };

  const handleSaveBillEdit = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    const val = parseFloat(editBillAmount.replace(',', '.'));
    const day = Math.min(31, Math.max(1, parseInt(editBillDueDay, 10) || 10));
    if (!editBillTitle.trim() || isNaN(val) || val <= 0) return;
    onUpdateFixedBill(id, {
      title: editBillTitle.trim(),
      amount: val,
      dueDay: day,
    });
    setEditingBillId(null);
  };

  const handleAddExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(expAmount.replace(',', '.'));
    if (!expDesc.trim() || isNaN(numeric) || numeric <= 0) return;
    onAddExpense({
      description: expDesc.trim(),
      amount: numeric,
      category: expCat,
      date: expDate?.trim() || todayISO,
    });
    if (catFilter !== 'Todas' && catFilter !== expCat) {
      setCatFilter('Todas');
    }
    if (expSearch.trim()) {
      setExpSearch('');
    }
    setExpDesc('');
    setExpAmount('');
  };

  const handleSaveExpenseEdit = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    const numeric = parseFloat(editExpAmount.replace(',', '.'));
    if (!editExpDesc.trim() || isNaN(numeric) || numeric <= 0) return;
    onUpdateExpense(id, {
      description: editExpDesc.trim(),
      amount: numeric,
      category: editExpCat,
      date: editExpDate?.trim() || todayISO,
    });
    setEditingExpId(null);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Painel Financeiro</h1>
          <p className="text-sm text-slate-500 mt-1">
            Acompanhe seu saldo disponível, o que está devendo, contas fixas e gastos do mês.
          </p>
        </div>

        <div className="text-xs text-slate-500 tabular-nums">
          Saldo livre (tenho − devo):{' '}
          <strong className={summary.netBalance >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
            {formatBRL(summary.netBalance)}
          </strong>
        </div>
      </div>

      {/* Top KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: Quanto tenho */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Quanto eu tenho</span>
            <PiggyBank className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2">
            <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {formatBRL(summary.totalBalance)}
            </p>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              Distribuído em {balances.length} {balances.length === 1 ? 'conta' : 'contas / reservas'}
            </p>
          </div>
        </section>

        {/* KPI 2: Quanto tô devendo */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Quanto tô devendo</span>
            <AlertCircle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="mt-2">
            <p className="font-display text-2xl font-bold text-rose-700 tabular-nums">
              {formatBRL(summary.totalOwed)}
            </p>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              {summary.openDebtsCount} em aberto · {summary.paidDebtsCount} quitada(s)
            </p>
          </div>
        </section>

        {/* KPI 3: Gastos do mês vs Orçamento */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Gastos deste mês</span>
            <Wallet className="w-4 h-4 text-rose-600" />
          </div>
          <div className="mt-2">
            <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {formatBRL(summary.monthSpent)}
            </p>
            <div className="mt-2 h-1.5 w-full bg-rose-100/70 rounded-full overflow-hidden">
              <div
                className="h-full bg-rose-600 rounded-full transition-all"
                style={{ width: `${summary.budgetPct}%` }}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              {editingKpiBudget ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    saveBudget();
                  }}
                  className="flex items-center gap-1 w-full"
                >
                  <input
                    type="text"
                    inputMode="decimal"
                    autoFocus
                    aria-label="Editar meta mensal"
                    value={budgetDraft}
                    onChange={(e) => setBudgetDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        e.preventDefault();
                        cancelBudget();
                      }
                    }}
                    className="w-24 px-2 py-0.5 text-xs font-semibold bg-rose-50 border border-rose-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                  <button
                    type="submit"
                    aria-label="Salvar meta"
                    className="p-1 text-white bg-rose-600 hover:bg-rose-700 rounded-md cursor-pointer"
                  >
                    <Check className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={cancelBudget}
                    aria-label="Cancelar"
                    className="p-1 text-slate-500 hover:bg-slate-100 rounded-md cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setBudgetDraft(String(monthlyBudget));
                    setEditingBudget(false);
                    setEditingKpiBudget(true);
                  }}
                  title="Editar meta de gastos"
                  className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-rose-700 tabular-nums cursor-pointer"
                >
                  <span>
                    {summary.budgetPct}% da meta de <strong className="font-semibold text-slate-700">{formatBRL(monthlyBudget)}</strong>
                  </span>
                  <Pencil className="w-2.5 h-2.5 text-slate-400" />
                </button>
              )}
            </div>
            {summary.hasOtherMonths && (
              <p className="mt-1 text-[11px] text-slate-400 tabular-nums">
                Total geral: <strong className="text-slate-600">{formatBRL(summary.totalAllSpent)}</strong>
              </p>
            )}
          </div>
        </section>

        {/* KPI 4: Contas Fixas */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Contas fixas do mês</span>
            <Receipt className="w-4 h-4 text-purple-600" />
          </div>
          <div className="mt-2">
            <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {formatBRL(summary.totalFixed)}
            </p>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              <span className="text-emerald-700 font-medium">{formatBRL(summary.fixedPaid)} pagas</span>
              {' · '}
              <span>{formatBRL(summary.fixedPending)} a pagar</span>
            </p>
          </div>
        </section>
      </div>

      {/* Row 2: Quanto Tenho | Quanto Tô Devendo | Contas Fixas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* 1. Quanto eu tenho */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
                <PiggyBank className="w-4 h-4 text-emerald-600" />
                <span>Quanto eu tenho</span>
              </h2>
              <p className="text-xs text-slate-400">Anote suas contas, carteira e reservas</p>
            </div>
            <span className="font-mono text-sm font-bold text-emerald-700 tabular-nums">
              {formatBRL(summary.totalBalance)}
            </span>
          </div>

          <form onSubmit={handleAddBalanceSubmit} className="grid grid-cols-12 gap-2 mb-4">
            <input
              type="text"
              required
              value={balName}
              onChange={(e) => setBalName(e.target.value)}
              placeholder="Ex: Nubank, Carteira..."
              className="col-span-6 px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={balAmount}
              onChange={(e) => setBalAmount(e.target.value)}
              placeholder="Valor R$"
              className="col-span-4 px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl tabular-nums focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
            <button
              type="submit"
              title="Adicionar conta ou saldo"
              aria-label="Adicionar conta ou saldo"
              className="col-span-2 flex items-center justify-center bg-rose-600 hover:bg-rose-700 text-white rounded-xl cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>

          <div className="divide-y divide-rose-100/70">
            {balances.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                Nenhum saldo anotado ainda.
              </p>
            ) : (
              balances.map((b) =>
                editingBalId === b.id ? (
                  <form
                    key={b.id}
                    onSubmit={(e) => handleSaveBalanceEdit(e, b.id)}
                    className="py-2.5 space-y-2"
                  >
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        autoFocus
                        required
                        value={editBalName}
                        onChange={(e) => setEditBalName(e.target.value)}
                        className="px-2.5 py-1 text-xs bg-rose-50 border border-rose-300 rounded-lg"
                      />
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        value={editBalAmount}
                        onChange={(e) => setEditBalAmount(e.target.value)}
                        className="px-2.5 py-1 text-xs bg-rose-50 border border-rose-300 rounded-lg tabular-nums"
                      />
                    </div>
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingBalId(null)}
                        className="px-2 py-1 text-[11px] text-slate-500 hover:bg-slate-100 rounded cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-2.5 py-1 text-[11px] font-medium text-white bg-rose-600 rounded cursor-pointer"
                      >
                        Salvar
                      </button>
                    </div>
                  </form>
                ) : (
                  <div key={b.id} className="py-2.5 flex items-center justify-between gap-2 group">
                    <span className="text-sm font-medium text-slate-800 truncate">{b.name}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                        {formatBRL(b.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingBalId(b.id);
                          setEditBalName(b.name);
                          setEditBalAmount(String(b.amount));
                        }}
                        title={`Editar ${b.name}`}
                        className="p-1 text-slate-400 hover:text-rose-700 rounded cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteBalance(b.id)}
                        title={`Remover ${b.name}`}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )
              )
            )}
          </div>
        </section>

        {/* 2. Quanto tô devendo (de quê e de quem) */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-rose-600" />
                <span>Quanto tô devendo</span>
              </h2>
              <p className="text-xs text-slate-400">Anote valor, de quê e de quem</p>
            </div>
            <span className="font-mono text-sm font-bold text-rose-700 tabular-nums">
              {formatBRL(summary.totalOwed)}
            </span>
          </div>

          <form onSubmit={handleAddDebtSubmit} className="space-y-2 mb-4">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={debtWhat}
                onChange={(e) => setDebtWhat(e.target.value)}
                placeholder="De quê? (ex: Cartão)"
                className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
              <input
                type="text"
                required
                value={debtWho}
                onChange={(e) => setDebtWho(e.target.value)}
                placeholder="De quem? (ex: Ana, Banco)"
                className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
            <div className="grid grid-cols-12 gap-2">
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={debtAmount}
                onChange={(e) => setDebtAmount(e.target.value)}
                placeholder="Valor R$"
                className="col-span-5 px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl tabular-nums focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
              <input
                type="date"
                value={debtDueDate}
                onChange={(e) => setDebtDueDate(e.target.value)}
                title="Data de vencimento (opcional)"
                className="col-span-5 px-2 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
              />
              <button
                type="submit"
                title="Adicionar dívida"
                aria-label="Adicionar dívida"
                className="col-span-2 flex items-center justify-center bg-rose-600 hover:bg-rose-700 text-white rounded-xl cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </form>

          <div className="divide-y divide-rose-100/70 max-h-72 overflow-y-auto pr-0.5">
            {sortedDebts.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                Nenhuma dívida anotada.
              </p>
            ) : (
              sortedDebts.map((d) =>
                editingDebtId === d.id ? (
                  <form
                    key={d.id}
                    onSubmit={(e) => handleSaveDebtEdit(e, d.id)}
                    className="py-2.5 space-y-2"
                  >
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        autoFocus
                        required
                        value={editDebtWhat}
                        onChange={(e) => setEditDebtWhat(e.target.value)}
                        placeholder="De quê"
                        className="px-2 py-1 text-xs bg-rose-50 border border-rose-300 rounded-lg"
                      />
                      <input
                        type="text"
                        required
                        value={editDebtWho}
                        onChange={(e) => setEditDebtWho(e.target.value)}
                        placeholder="De quem"
                        className="px-2 py-1 text-xs bg-rose-50 border border-rose-300 rounded-lg"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        required
                        value={editDebtAmount}
                        onChange={(e) => setEditDebtAmount(e.target.value)}
                        className="px-2 py-1 text-xs bg-rose-50 border border-rose-300 rounded-lg tabular-nums"
                      />
                      <input
                        type="date"
                        value={editDebtDueDate}
                        onChange={(e) => setEditDebtDueDate(e.target.value)}
                        className="px-2 py-1 text-xs bg-rose-50 border border-rose-300 rounded-lg tabular-nums"
                      />
                    </div>
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingDebtId(null)}
                        className="px-2 py-1 text-[11px] text-slate-500 hover:bg-slate-100 rounded cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-2.5 py-1 text-[11px] font-medium text-white bg-rose-600 rounded cursor-pointer"
                      >
                        Salvar
                      </button>
                    </div>
                  </form>
                ) : (
                  <div key={d.id} className="py-2.5 flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => onToggleDebtPaid(d.id)}
                        title={d.paid ? 'Quitada — clique para reabrir' : 'Marcar como quitada'}
                        className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 cursor-pointer ${
                          d.paid
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-rose-300 bg-white hover:border-rose-600'
                        }`}
                      >
                        {d.paid && <Check className="w-3 h-3 stroke-[3]" />}
                      </button>
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-semibold truncate ${
                            d.paid ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        >
                          {d.what}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          Para: <strong className="font-medium text-slate-700">{d.who}</strong>
                          {d.dueDate ? ` · Vence ${formatShortDatePT(d.dueDate)}` : ''}
                          {' · '}
                          <span className={d.paid ? 'text-emerald-700' : 'text-rose-700'}>
                            {d.paid ? 'Quitada' : 'Em aberto'}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          d.paid ? 'text-slate-400 line-through' : 'text-rose-700'
                        }`}
                      >
                        {formatBRL(d.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingDebtId(d.id);
                          setEditDebtWhat(d.what);
                          setEditDebtWho(d.who);
                          setEditDebtAmount(String(d.amount));
                          setEditDebtDueDate(d.dueDate ?? '');
                        }}
                        title={`Editar ${d.what}`}
                        className="p-1 text-slate-400 hover:text-rose-700 rounded cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteDebt(d.id)}
                        title={`Apagar ${d.what}`}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )
              )
            )}
          </div>
        </section>

        {/* 3. Contas Fixas */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
                <Receipt className="w-4 h-4 text-purple-600" />
                <span>Contas fixas</span>
              </h2>
              <p className="text-xs text-slate-400 tabular-nums">
                {summary.fixedPaidCount}/{fixedBills.length} pagas neste mês
              </p>
            </div>
            <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
              {formatBRL(summary.totalFixed)}
            </span>
          </div>

          <form onSubmit={handleAddBillSubmit} className="grid grid-cols-12 gap-2 mb-4">
            <input
              type="text"
              required
              value={billTitle}
              onChange={(e) => setBillTitle(e.target.value)}
              placeholder="Conta fixa (ex: Luz)"
              className="col-span-5 px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              value={billAmount}
              onChange={(e) => setBillAmount(e.target.value)}
              placeholder="Valor R$"
              className="col-span-3 px-2 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl tabular-nums focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
            <input
              type="number"
              min={1}
              max={31}
              required
              value={billDueDay}
              onChange={(e) => setBillDueDay(e.target.value)}
              title="Dia do vencimento"
              placeholder="Dia"
              className="col-span-2 px-2 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl tabular-nums text-center"
            />
            <button
              type="submit"
              title="Adicionar conta fixa"
              aria-label="Adicionar conta fixa"
              className="col-span-2 flex items-center justify-center bg-rose-600 hover:bg-rose-700 text-white rounded-xl cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>

          <div className="divide-y divide-rose-100/70 max-h-72 overflow-y-auto pr-0.5">
            {sortedFixedBills.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                Nenhuma conta fixa cadastrada.
              </p>
            ) : (
              sortedFixedBills.map((bill) =>
                editingBillId === bill.id ? (
                  <form
                    key={bill.id}
                    onSubmit={(e) => handleSaveBillEdit(e, bill.id)}
                    className="py-2.5 space-y-2"
                  >
                    <div className="grid grid-cols-12 gap-2">
                      <input
                        type="text"
                        autoFocus
                        required
                        value={editBillTitle}
                        onChange={(e) => setEditBillTitle(e.target.value)}
                        className="col-span-6 px-2 py-1 text-xs bg-rose-50 border border-rose-300 rounded-lg"
                      />
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        required
                        value={editBillAmount}
                        onChange={(e) => setEditBillAmount(e.target.value)}
                        className="col-span-4 px-2 py-1 text-xs bg-rose-50 border border-rose-300 rounded-lg tabular-nums"
                      />
                      <input
                        type="number"
                        min={1}
                        max={31}
                        required
                        value={editBillDueDay}
                        onChange={(e) => setEditBillDueDay(e.target.value)}
                        className="col-span-2 px-1.5 py-1 text-xs bg-rose-50 border border-rose-300 rounded-lg tabular-nums text-center"
                      />
                    </div>
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingBillId(null)}
                        className="px-2 py-1 text-[11px] text-slate-500 hover:bg-slate-100 rounded cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-2.5 py-1 text-[11px] font-medium text-white bg-rose-600 rounded cursor-pointer"
                      >
                        Salvar
                      </button>
                    </div>
                  </form>
                ) : (
                  <div key={bill.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => onToggleFixedBillPaid(bill.id)}
                        title={bill.paid ? 'Paga — clique para marcar pendente' : 'Marcar como paga'}
                        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 cursor-pointer ${
                          bill.paid
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-rose-300 bg-white hover:border-rose-600'
                        }`}
                      >
                        {bill.paid && <Check className="w-3 h-3 stroke-[3]" />}
                      </button>
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-semibold truncate ${
                            bill.paid ? 'text-slate-500 line-through' : 'text-slate-900'
                          }`}
                        >
                          {bill.title}
                        </p>
                        <p className="text-[11px] text-slate-400 tabular-nums">
                          Vence dia {String(bill.dueDay).padStart(2, '0')} ·{' '}
                          <span className={bill.paid ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'}>
                            {bill.paid ? 'Paga' : 'Pendente'}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                        {formatBRL(bill.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingBillId(bill.id);
                          setEditBillTitle(bill.title);
                          setEditBillAmount(String(bill.amount));
                          setEditBillDueDay(String(bill.dueDay));
                        }}
                        title={`Editar ${bill.title}`}
                        className="p-1 text-slate-400 hover:text-rose-700 rounded cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteFixedBill(bill.id)}
                        title={`Apagar ${bill.title}`}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )
              )
            )}
          </div>
        </section>
      </div>

      {/* Row 3: Expenses Analytics & Add Expense | Full Expenses Statement */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 h-fit space-y-5 shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          {/* Category Breakdown + Editable Budget */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Gastos por categoria
              </h2>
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
                    className="w-24 px-2 py-0.5 text-xs font-semibold bg-rose-50 border border-rose-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-rose-500"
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
                    setEditingKpiBudget(false);
                    setEditingBudget(true);
                  }}
                  title="Editar orçamento mensal"
                  className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 hover:text-rose-900 tabular-nums cursor-pointer"
                >
                  <span>Meta {formatBRL(monthlyBudget)}</span>
                  <Pencil className="w-3 h-3" />
                  {budgetSaved && (
                    <span className="text-[10px] font-medium text-emerald-700 ml-1">Salvo</span>
                  )}
                </button>
              )}
            </div>

            <div className="mt-3 h-2.5 w-full bg-rose-100/70 rounded-full overflow-hidden flex">
              {EXPENSE_CATEGORIES.map((cat) => {
                const amount = summary.byCategory[cat];
                if (amount <= 0) return null;
                const widthPct = Math.min(
                  100,
                  (amount / Math.max(summary.budgetSafe, summary.monthSpent)) * 100
                );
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

            <div className="mt-4 space-y-2">
              {EXPENSE_CATEGORIES.map((cat) => {
                const amt = summary.byCategory[cat];
                const pct =
                  summary.monthSpent > 0 ? Math.round((amt / summary.monthSpent) * 100) : 0;
                return (
                  <div key={cat} className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 text-slate-700">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: EXPENSE_CATEGORY_META[cat].color }}
                      />
                      {cat}
                    </span>
                    <span className="tabular-nums text-slate-900 font-medium">
                      <span className="text-slate-400 mr-2">{pct}%</span>
                      {formatBRL(amt)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-3 pt-3 border-t border-rose-100 space-y-1">
              <div className="flex items-center justify-between text-sm font-semibold text-slate-900 tabular-nums">
                <span>Total de gastos (mês)</span>
                <span className="font-mono text-rose-700">{formatBRL(summary.monthSpent)}</span>
              </div>
              {summary.hasOtherMonths && (
                <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                  <span>Total geral (todos)</span>
                  <span className="font-mono font-semibold text-slate-700">
                    {formatBRL(summary.totalAllSpent)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Add New Expense */}
          <div className="pt-4 border-t border-rose-100">
            <h2 className="font-display text-base font-semibold text-slate-900">Registrar gasto</h2>
            <form onSubmit={handleAddExpenseSubmit} className="mt-3 space-y-3">
              <input
                type="text"
                required
                value={expDesc}
                onChange={(e) => setExpDesc(e.target.value)}
                placeholder="Descrição do gasto"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  placeholder="Valor R$"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
                />
                <select
                  value={expCat}
                  onChange={(e) => setExpCat(e.target.value as ExpenseCategory)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                >
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="date"
                value={expDate}
                onChange={(e) => setExpDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
              />
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Registrar gasto</span>
              </button>
            </form>
          </div>
        </section>

        {/* Expenses Statement */}
        <section className="lg:col-span-2 bg-white rounded-[20px] border border-rose-200/75 p-6 shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
                <Wallet className="w-4 h-4 text-rose-600" />
                <span>Extrato de gastos</span>
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">
                {filteredExpenses.length}{' '}
                {filteredExpenses.length === 1 ? 'registro' : 'registros'} · Total:{' '}
                <strong className="font-mono font-bold text-rose-700">
                  {formatBRL(filteredTotal)}
                </strong>
              </span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={expSearch}
                onChange={(e) => setExpSearch(e.target.value)}
                placeholder="Buscar gasto..."
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl w-48 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap pb-4 border-b border-rose-100">
            {(['Todas', ...EXPENSE_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  catFilter === cat
                    ? 'bg-rose-600 text-white'
                    : 'bg-rose-50/70 text-rose-900/70 hover:text-rose-950'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="divide-y divide-rose-100/70">
            {filteredExpenses.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-400">
                Nenhum gasto encontrado para este filtro.
              </p>
            ) : (
              filteredExpenses.map((exp) =>
                editingExpId === exp.id ? (
                  <form
                    key={exp.id}
                    onSubmit={(e) => handleSaveExpenseEdit(e, exp.id)}
                    className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                  >
                    <input
                      type="text"
                      autoFocus
                      required
                      value={editExpDesc}
                      onChange={(e) => setEditExpDesc(e.target.value)}
                      className="sm:col-span-4 px-2.5 py-1.5 text-xs bg-rose-50 border border-rose-300 rounded-lg"
                    />
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      value={editExpAmount}
                      onChange={(e) => setEditExpAmount(e.target.value)}
                      className="sm:col-span-2 px-2.5 py-1.5 text-xs bg-rose-50 border border-rose-300 rounded-lg tabular-nums"
                    />
                    <select
                      value={editExpCat}
                      onChange={(e) => setEditExpCat(e.target.value as ExpenseCategory)}
                      className="sm:col-span-3 px-2 py-1.5 text-xs bg-rose-50 border border-rose-300 rounded-lg"
                    >
                      {EXPENSE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <input
                      type="date"
                      value={editExpDate}
                      onChange={(e) => setEditExpDate(e.target.value)}
                      className="sm:col-span-3 px-2 py-1.5 text-xs bg-rose-50 border border-rose-300 rounded-lg tabular-nums"
                    />
                    <div className="sm:col-span-12 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingExpId(null)}
                        className="px-2.5 py-1 text-xs text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-3 py-1 text-xs font-medium text-white bg-rose-600 rounded-lg cursor-pointer"
                      >
                        Salvar
                      </button>
                    </div>
                  </form>
                ) : (
                  <div key={exp.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: EXPENSE_CATEGORY_META[exp.category].color }}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {exp.description}
                        </p>
                        <p className="text-xs text-slate-400">
                          {exp.category} · {formatShortDatePT(exp.date)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                        {formatBRL(exp.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingExpId(exp.id);
                          setEditExpDesc(exp.description);
                          setEditExpAmount(String(exp.amount));
                          setEditExpCat(exp.category);
                          setEditExpDate(exp.date);
                        }}
                        title={`Editar ${exp.description}`}
                        className="p-1 text-slate-400 hover:text-rose-700 rounded cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteExpense(exp.id)}
                        title={`Apagar ${exp.description}`}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )
              )
            )}
          </div>

          {filteredExpenses.length > 0 && (
            <div className="mt-4 pt-3.5 border-t border-rose-200/80 flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-slate-600">
                {catFilter === 'Todas' && !expSearch.trim()
                  ? 'Valor total de gastos'
                  : `Total filtrado (${catFilter})`}
              </span>
              <span className="font-mono text-base font-bold text-rose-700 tabular-nums">
                {formatBRL(filteredTotal)}
              </span>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
