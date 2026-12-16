import React, { useMemo, useState } from 'react';
import {
  Check,
  Home,
  Pencil,
  Plus,
  RotateCcw,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { HomeTaskItem, ShoppingCategory, ShoppingItem } from '../../types/lifeos';

const SHOPPING_CATEGORIES: ShoppingCategory[] = [
  'Mercado',
  'Hortifrúti',
  'Limpeza',
  'Higiene',
  'Casa',
  'Outros',
];

const HOME_AREAS: Array<Exclude<HomeTaskItem['area'], 'Compras'>> = [
  'Cozinha',
  'Sala',
  'Quarto',
  'Manutenção',
];

/* ===================== CASA VIEW ===================== */
interface CasaViewProps {
  items: HomeTaskItem[];
  shoppingItems: ShoppingItem[];
  onAddHomeItem: (input: Omit<HomeTaskItem, 'id'>) => void;
  onToggleHomeItem: (id: string) => void;
  onDeleteHomeItem: (id: string) => void;
  onAddShoppingItem: (input: Omit<ShoppingItem, 'id'>) => void;
  onToggleShoppingItem: (id: string) => void;
  onUpdateShoppingItem: (id: string, patch: Partial<Omit<ShoppingItem, 'id'>>) => void;
  onDeleteShoppingItem: (id: string) => void;
  onUncheckAllShoppingItems: () => void;
  onClearBoughtShoppingItems: () => void;
}

export function CasaView({
  items,
  shoppingItems,
  onAddHomeItem,
  onToggleHomeItem,
  onDeleteHomeItem,
  onAddShoppingItem,
  onToggleShoppingItem,
  onUpdateShoppingItem,
  onDeleteShoppingItem,
  onUncheckAllShoppingItems,
  onClearBoughtShoppingItems,
}: CasaViewProps) {
  // Lista de compras state
  const [itemName, setItemName] = useState('');
  const [itemQty, setItemQty] = useState('');
  const [itemCategory, setItemCategory] = useState<ShoppingCategory>('Mercado');
  const [categoryFilter, setCategoryFilter] = useState<'Todas' | ShoppingCategory>('Todas');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editQty, setEditQty] = useState('');
  const [editCategory, setEditCategory] = useState<ShoppingCategory>('Mercado');

  // Afazeres da casa state
  const [title, setTitle] = useState('');
  const [area, setArea] = useState<Exclude<HomeTaskItem['area'], 'Compras'>>('Cozinha');
  const [recurring, setRecurring] = useState('');

  const filteredShopping = useMemo(() => {
    if (categoryFilter === 'Todas') return shoppingItems;
    return shoppingItems.filter((item) => item.category === categoryFilter);
  }, [shoppingItems, categoryFilter]);

  const toBuyItems = useMemo(
    () => filteredShopping.filter((item) => !item.bought),
    [filteredShopping]
  );

  const boughtItems = useMemo(
    () => filteredShopping.filter((item) => item.bought),
    [filteredShopping]
  );

  const totalToBuy = shoppingItems.filter((i) => !i.bought).length;
  const totalBought = shoppingItems.filter((i) => i.bought).length;

  const homeTasksPending = items.filter((i) => !i.done).length;
  const homeTasksDone = items.filter((i) => i.done).length;

  const handleAddShopping = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim()) return;
    onAddShoppingItem({
      name: itemName.trim(),
      quantity: itemQty.trim() || undefined,
      category: itemCategory,
      bought: false,
    });
    setItemName('');
    setItemQty('');
  };

  const startEditShopping = (item: ShoppingItem) => {
    setEditingId(item.id);
    setEditName(item.name);
    setEditQty(item.quantity ?? '');
    setEditCategory(item.category);
  };

  const saveEditShopping = (id: string) => {
    if (!editName.trim()) return;
    onUpdateShoppingItem(id, {
      name: editName.trim(),
      quantity: editQty.trim() || undefined,
      category: editCategory,
    });
    setEditingId(null);
  };

  const handleAddHomeTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddHomeItem({
      title: title.trim(),
      area,
      done: false,
      recurring: recurring.trim() || undefined,
    });
    setTitle('');
    setRecurring('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Casa</h1>
        <p className="text-sm text-slate-500 mt-1">
          Lista de compras dedicada e rotina de organização do lar.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ================= LISTA DE COMPRAS DEDICADA ================= */}
        <section className="lg:col-span-7 bg-white rounded-[20px] border border-rose-200/75 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-200/70 text-rose-600 flex items-center justify-center shrink-0">
                <ShoppingCart className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Lista de compras
                </h2>
                <p className="text-xs text-slate-500 tabular-nums">
                  <span>{totalToBuy} para comprar</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{totalBought} comprados</span>
                </p>
              </div>
            </div>

            {totalBought > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onUncheckAllShoppingItems}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-rose-50/70 hover:bg-rose-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Desmarcar todos
                </button>
                <button
                  type="button"
                  onClick={onClearBoughtShoppingItems}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Limpar comprados
                </button>
              </div>
            )}
          </div>

          {/* Filtro por categoria */}
          <div className="flex items-center gap-1 p-1 bg-rose-50/70 rounded-xl overflow-x-auto mb-4">
            {(['Todas', ...SHOPPING_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Formulário rápido de item de compra */}
          <form
            onSubmit={handleAddShopping}
            className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pb-5 border-b border-slate-100"
          >
            <input
              type="text"
              required
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="Adicionar item (ex: Café, Sabão líquido...)"
              className="sm:col-span-5 px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-rose-400"
            />
            <input
              type="text"
              value={itemQty}
              onChange={(e) => setItemQty(e.target.value)}
              placeholder="Qtd. (opcional)"
              className="sm:col-span-2 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-rose-400"
            />
            <select
              value={itemCategory}
              onChange={(e) => setItemCategory(e.target.value as ShoppingCategory)}
              className="sm:col-span-3 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-rose-400"
            >
              {SHOPPING_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="sm:col-span-2 inline-flex items-center justify-center gap-1 py-2 px-3 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Adicionar
            </button>
          </form>

          {/* Itens pendentes (Na lista) */}
          <div className="pt-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-slate-600">
                Para comprar ({toBuyItems.length})
              </h3>
              <span className="text-xs text-slate-400">
                Marque para mover para comprados
              </span>
            </div>

            {toBuyItems.length === 0 ? (
              <div className="py-6 text-center text-sm text-slate-400">
                {boughtItems.length > 0
                  ? 'Tudo comprado por enquanto. Desmarque abaixo se precisar voltar algum item.'
                  : 'Nenhum item na lista de compras. Adicione acima.'}
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {toBuyItems.map((item) => (
                  <div key={item.id} className="py-3">
                    {editingId === item.id ? (
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="sm:col-span-5 px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                        />
                        <input
                          type="text"
                          value={editQty}
                          onChange={(e) => setEditQty(e.target.value)}
                          placeholder="Qtd."
                          className="sm:col-span-2 px-2.5 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                        />
                        <select
                          value={editCategory}
                          onChange={(e) => setEditCategory(e.target.value as ShoppingCategory)}
                          className="sm:col-span-3 px-2.5 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                        >
                          {SHOPPING_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                        <div className="sm:col-span-2 flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => saveEditShopping(item.id)}
                            aria-label="Salvar item"
                            className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg cursor-pointer"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            aria-label="Cancelar edição"
                            className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => onToggleShoppingItem(item.id)}
                          className="flex items-center gap-3 min-w-0 flex-1 text-left group cursor-pointer"
                        >
                          <span className="w-5 h-5 rounded border border-slate-300 group-hover:border-rose-500 flex items-center justify-center shrink-0 transition-colors" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 truncate">
                              {item.name}
                            </p>
                            <p className="text-xs text-slate-400">
                              <span>{item.category}</span>
                              {item.quantity && (
                                <>
                                  <span className="mx-1.5" aria-hidden="true">·</span>
                                  <span className="tabular-nums">{item.quantity}</span>
                                </>
                              )}
                            </p>
                          </div>
                        </button>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditShopping(item)}
                            aria-label={`Editar ${item.name}`}
                            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteShoppingItem(item.id)}
                            aria-label={`Remover ${item.name}`}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Seção de comprados (Desmarcar volta para a lista) */}
          <div className="pt-5 mt-5 border-t border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-slate-600">
                Comprados ({boughtItems.length})
              </h3>
              <span className="text-xs text-slate-400">
                Desmarque para voltar à lista
              </span>
            </div>

            {boughtItems.length === 0 ? (
              <p className="py-4 text-xs text-slate-400">
                Os itens marcados como comprados aparecem aqui.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {boughtItems.map((item) => (
                  <div key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleShoppingItem(item.id)}
                      className="flex items-center gap-3 min-w-0 flex-1 text-left group cursor-pointer"
                      title="Clique para desmarcar e voltar para a lista"
                    >
                      <span className="w-5 h-5 rounded bg-rose-600 border border-rose-600 text-white flex items-center justify-center shrink-0 group-hover:bg-rose-700 transition-colors">
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium line-through text-slate-400 truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-400">
                          <span>{item.category}</span>
                          {item.quantity && (
                            <>
                              <span className="mx-1.5" aria-hidden="true">·</span>
                              <span className="tabular-nums">{item.quantity}</span>
                            </>
                          )}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleShoppingItem(item.id)}
                        className="px-2.5 py-1 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Voltar à lista
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteShoppingItem(item.id)}
                        aria-label={`Remover ${item.name}`}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ================= AFAZERES E MANUTENÇÃO DO LAR ================= */}
        <section className="lg:col-span-5 bg-white rounded-[20px] border border-rose-200/75 p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-200/70 text-rose-600 flex items-center justify-center shrink-0">
                <Home className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Afazeres da casa
                </h2>
                <p className="text-xs text-slate-500 tabular-nums">
                  <span>{homeTasksPending} pendentes</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{homeTasksDone} concluídos</span>
                </p>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleAddHomeTask}
            className="space-y-2.5 pb-4 border-b border-slate-100"
          >
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nova tarefa ou manutenção..."
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-rose-400"
            />
            <div className="grid grid-cols-12 gap-2">
              <select
                value={area}
                onChange={(e) =>
                  setArea(e.target.value as Exclude<HomeTaskItem['area'], 'Compras'>)
                }
                className="col-span-5 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-rose-400"
              >
                {HOME_AREAS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={recurring}
                onChange={(e) => setRecurring(e.target.value)}
                placeholder="Frequência"
                className="col-span-4 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-rose-400"
              />
              <button
                type="submit"
                className="col-span-3 inline-flex items-center justify-center gap-1 py-2 px-3 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Criar
              </button>
            </div>
          </form>

          <div className="divide-y divide-slate-100 mt-2">
            {items.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-400">
                Nenhuma tarefa da casa cadastrada.
              </p>
            ) : (
              items.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleHomeItem(item.id)}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <span
                      className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                        item.done
                          ? 'bg-rose-600 border-rose-600 text-white'
                          : 'border-slate-300 hover:border-rose-500'
                      }`}
                    >
                      {item.done && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium truncate ${
                          item.done ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-400">
                        <span>{item.area}</span>
                        {item.recurring && (
                          <>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span>{item.recurring}</span>
                          </>
                        )}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteHomeItem(item.id)}
                    aria-label={`Remover ${item.title}`}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
