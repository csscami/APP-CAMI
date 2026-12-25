import React, { useEffect, useState } from 'react';
import { Cigarette, Flame, ShoppingBag, Star, X } from 'lucide-react';
import { BrisaPurchaseItem, BrisaSessionItem, BrisaSessionType } from '../types/lifeos';
import { formatDateISO } from '../data/initialState';
import {
  BRISA_EFFECTS,
  BRISA_GRAM_PRESETS,
  BRISA_MATERIALS,
  BRISA_SESSION_TYPES,
  formatGramsPT,
  getCurrentTimeHHMM,
} from '../utils/brisaMeta';

export type BrisaModalMode = 'session' | 'purchase';

interface BrisaEntryModalProps {
  isOpen: boolean;
  initialMode?: BrisaModalMode;
  editingSession?: BrisaSessionItem | null;
  editingPurchase?: BrisaPurchaseItem | null;
  todayISO?: string;
  onClose: () => void;
  onSaveSession: (input: Omit<BrisaSessionItem, 'id'>, editId?: string) => void;
  onSavePurchase: (input: Omit<BrisaPurchaseItem, 'id'>, editId?: string) => void;
}

export function BrisaEntryModal({
  isOpen,
  initialMode = 'session',
  editingSession = null,
  editingPurchase = null,
  todayISO: todayProp,
  onClose,
  onSaveSession,
  onSavePurchase,
}: BrisaEntryModalProps) {
  const isEditing = Boolean(editingSession || editingPurchase);
  const [mode, setMode] = useState<BrisaModalMode>(initialMode);

  // Session fields
  const [sessionType, setSessionType] = useState<BrisaSessionType>('Baseado');
  const [sessionGrams, setSessionGrams] = useState('1');
  const [sessionMaterial, setSessionMaterial] = useState('Prensado');
  const [customMaterial, setCustomMaterial] = useState('');
  const [selectedEffects, setSelectedEffects] = useState<string[]>([]);
  const [sessionDate, setSessionDate] = useState(() => todayProp ?? formatDateISO(new Date()));
  const [sessionTime, setSessionTime] = useState(() => getCurrentTimeHHMM());
  const [sessionNotes, setSessionNotes] = useState('');
  const [sessionFav, setSessionFav] = useState(false);

  // Purchase fields
  const [purchaseTitle, setPurchaseTitle] = useState('');
  const [purchaseMaterial, setPurchaseMaterial] = useState('Prensado');
  const [purchaseCustomMaterial, setPurchaseCustomMaterial] = useState('');
  const [purchaseGrams, setPurchaseGrams] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(() => todayProp ?? formatDateISO(new Date()));
  const [purchaseTime, setPurchaseTime] = useState(() => getCurrentTimeHHMM());
  const [purchaseNotes, setPurchaseNotes] = useState('');
  const [purchaseFav, setPurchaseFav] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const nowDate = todayProp ?? formatDateISO(new Date());
    const nowTime = getCurrentTimeHHMM();

    if (editingSession) {
      setMode('session');
      setSessionType(editingSession.type);
      setSessionGrams(editingSession.grams > 0 ? String(editingSession.grams) : '');
      if (BRISA_MATERIALS.includes(editingSession.material)) {
        setSessionMaterial(editingSession.material);
        setCustomMaterial('');
      } else {
        setSessionMaterial('Outro');
        setCustomMaterial(editingSession.material);
      }
      setSelectedEffects(editingSession.effects ?? []);
      setSessionDate(editingSession.date || nowDate);
      setSessionTime(editingSession.time || nowTime);
      setSessionNotes(editingSession.notes ?? '');
      setSessionFav(Boolean(editingSession.favorite));
      return;
    }

    if (editingPurchase) {
      setMode('purchase');
      setPurchaseTitle(editingPurchase.title ?? '');
      if (BRISA_MATERIALS.includes(editingPurchase.material)) {
        setPurchaseMaterial(editingPurchase.material);
        setPurchaseCustomMaterial('');
      } else {
        setPurchaseMaterial('Outro');
        setPurchaseCustomMaterial(editingPurchase.material);
      }
      setPurchaseGrams(editingPurchase.grams > 0 ? String(editingPurchase.grams) : '');
      setPurchasePrice(editingPurchase.price > 0 ? String(editingPurchase.price) : '');
      setPurchaseDate(editingPurchase.date || nowDate);
      setPurchaseTime(editingPurchase.time || nowTime);
      setPurchaseNotes(editingPurchase.notes ?? '');
      setPurchaseFav(Boolean(editingPurchase.favorite));
      return;
    }

    setMode(initialMode);
    setSessionType('Baseado');
    setSessionGrams('1');
    setSessionMaterial('Prensado');
    setCustomMaterial('');
    setSelectedEffects([]);
    setSessionDate(nowDate);
    setSessionTime(nowTime);
    setSessionNotes('');
    setSessionFav(false);

    setPurchaseTitle('');
    setPurchaseMaterial('Flor');
    setPurchaseCustomMaterial('');
    setPurchaseGrams('');
    setPurchasePrice('');
    setPurchaseDate(nowDate);
    setPurchaseTime(nowTime);
    setPurchaseNotes('');
    setPurchaseFav(false);
  }, [isOpen, initialMode, editingSession, editingPurchase, todayProp]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleEffect = (effect: string) => {
    setSelectedEffects((prev) =>
      prev.includes(effect) ? prev.filter((e) => e !== effect) : [...prev, effect]
    );
  };

  const handleSessionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const gramsNum = parseFloat(sessionGrams.replace(',', '.'));
    const safeGrams = Number.isFinite(gramsNum) && gramsNum >= 0 ? gramsNum : 0;
    const resolvedMaterial =
      sessionMaterial === 'Outro' && customMaterial.trim()
        ? customMaterial.trim()
        : sessionMaterial;

    onSaveSession(
      {
        date: sessionDate?.trim() || formatDateISO(new Date()),
        time: sessionTime?.trim() || getCurrentTimeHHMM(),
        type: sessionType,
        grams: Math.round(safeGrams * 100) / 100,
        material: resolvedMaterial,
        effects: selectedEffects,
        ...(sessionFav ? { favorite: true } : {}),
        ...(sessionNotes.trim() ? { notes: sessionNotes.trim() } : {}),
      },
      editingSession?.id
    );
    onClose();
  };

  const handlePurchaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const gramsNum = parseFloat(purchaseGrams.replace(',', '.'));
    const priceNum = parseFloat(purchasePrice.replace(',', '.'));
    if (isNaN(gramsNum) || gramsNum <= 0) return;
    const safePrice = Number.isFinite(priceNum) && priceNum >= 0 ? priceNum : 0;
    const resolvedMaterial =
      purchaseMaterial === 'Outro' && purchaseCustomMaterial.trim()
        ? purchaseCustomMaterial.trim()
        : purchaseMaterial;

    onSavePurchase(
      {
        date: purchaseDate?.trim() || formatDateISO(new Date()),
        time: purchaseTime?.trim() || getCurrentTimeHHMM(),
        ...(purchaseTitle.trim() ? { title: purchaseTitle.trim() } : {}),
        material: resolvedMaterial,
        grams: Math.round(gramsNum * 100) / 100,
        price: Math.round(safePrice * 100) / 100,
        ...(purchaseFav ? { favorite: true } : {}),
        ...(purchaseNotes.trim() ? { notes: purchaseNotes.trim() } : {}),
      },
      editingPurchase?.id
    );
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="brisa-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-[24px] border border-[#DDE7D9] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white/95 backdrop-blur-sm border-b border-[#E8EFE5]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#E3F1DC] text-[#163A22] flex items-center justify-center">
              {mode === 'session' ? (
                <Cigarette className="w-4 h-4" />
              ) : (
                <ShoppingBag className="w-4 h-4" />
              )}
            </div>
            <h2 id="brisa-modal-title" className="font-display text-base font-bold text-[#163A22]">
              {isEditing
                ? mode === 'session'
                  ? 'Editar sessão'
                  : 'Editar compra'
                : mode === 'session'
                ? 'Registrar sessão'
                : 'Registrar compra'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {!isEditing && (
            <div className="inline-flex w-full p-1 bg-[#F1F6EE] rounded-2xl border border-[#DCE7D8]">
              <button
                type="button"
                onClick={() => setMode('session')}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer ${
                  mode === 'session'
                    ? 'bg-[#163A22] text-white shadow-sm'
                    : 'text-[#2D4D37] hover:text-[#163A22]'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Sessão</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('purchase')}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer ${
                  mode === 'purchase'
                    ? 'bg-[#163A22] text-white shadow-sm'
                    : 'text-[#2D4D37] hover:text-[#163A22]'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Compra</span>
              </button>
            </div>
          )}

          {mode === 'session' ? (
            <form onSubmit={handleSessionSubmit} className="space-y-4">
              {/* Tipo */}
              <div>
                <label className="block text-xs font-semibold text-[#233E2B] mb-1.5">Tipo</label>
                <div className="flex flex-wrap gap-1.5">
                  {BRISA_SESSION_TYPES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setSessionType(t)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-xl border transition-colors cursor-pointer ${
                        sessionType === t
                          ? 'bg-[#163A22] text-white border-[#163A22]'
                          : 'bg-white border-[#D6E2D1] text-[#2B4634] hover:bg-[#F1F6EE]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantidade (g) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-[#233E2B]">Quantidade (g)</label>
                  <span className="text-[11px] text-[#5F7665] tabular-nums">
                    {sessionGrams ? formatGramsPT(parseFloat(sessionGrams.replace(',', '.')) || 0) : '0 g'}
                  </span>
                </div>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={sessionGrams}
                  onChange={(e) => setSessionGrams(e.target.value)}
                  placeholder="Ex: 1,0"
                  className="w-full px-3.5 py-2 text-sm bg-[#F8FAF6] border border-[#D6E2D1] rounded-xl tabular-nums focus:outline-none focus:ring-2 focus:ring-[#163A22]"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {BRISA_GRAM_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSessionGrams(String(preset))}
                      className="px-2.5 py-1 text-[11px] font-medium bg-[#EDF4E9] hover:bg-[#DDEBD5] text-[#1D4029] rounded-lg tabular-nums cursor-pointer"
                    >
                      {formatGramsPT(preset)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Material / Erva */}
              <div>
                <label className="block text-xs font-semibold text-[#233E2B] mb-1.5">
                  Erva / Material
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {BRISA_MATERIALS.map((mat) => (
                    <button
                      key={mat}
                      type="button"
                      onClick={() => setSessionMaterial(mat)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-xl border transition-colors cursor-pointer ${
                        sessionMaterial === mat
                          ? 'bg-[#E3F1DC] text-[#163A22] border-[#6F9C73] font-semibold'
                          : 'bg-white border-[#D6E2D1] text-[#354E3C] hover:bg-[#F5F9F2]'
                      }`}
                    >
                      {mat}
                    </button>
                  ))}
                </div>
                {sessionMaterial === 'Outro' && (
                  <input
                    type="text"
                    value={customMaterial}
                    onChange={(e) => setCustomMaterial(e.target.value)}
                    placeholder="Qual tipo? (ex: Ice, Dry, Manga Rosa...)"
                    className="mt-2 w-full px-3 py-2 text-xs bg-[#F8FAF6] border border-[#D6E2D1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#163A22]"
                  />
                )}
              </div>

              {/* Efeitos / Sensações */}
              <div>
                <label className="block text-xs font-semibold text-[#233E2B] mb-1.5">
                  Efeitos / Como você se sentiu
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {BRISA_EFFECTS.map((effect) => {
                    const active = selectedEffects.includes(effect);
                    return (
                      <button
                        key={effect}
                        type="button"
                        onClick={() => toggleEffect(effect)}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded-xl border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2E5D3B] text-white border-[#2E5D3B]'
                            : 'bg-[#F8FAF6] border-[#DCE6D8] text-[#3D5544] hover:bg-[#EBF2E7]'
                        }`}
                      >
                        {effect}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Data e Hora */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#233E2B] mb-1">Data</label>
                  <input
                    type="date"
                    value={sessionDate}
                    onChange={(e) => setSessionDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAF6] border border-[#D6E2D1] rounded-xl tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#233E2B] mb-1">Hora</label>
                  <input
                    type="time"
                    value={sessionTime}
                    onChange={(e) => setSessionTime(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAF6] border border-[#D6E2D1] rounded-xl tabular-nums"
                  />
                </div>
              </div>

              {/* Observação */}
              <div>
                <label className="block text-xs font-semibold text-[#233E2B] mb-1">
                  Observação (opcional)
                </label>
                <input
                  type="text"
                  value={sessionNotes}
                  onChange={(e) => setSessionNotes(e.target.value)}
                  placeholder="Ex: ouvindo música, depois do jantar..."
                  className="w-full px-3 py-2 text-xs bg-[#F8FAF6] border border-[#D6E2D1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#163A22]"
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSessionFav((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border transition-colors cursor-pointer ${
                    sessionFav
                      ? 'bg-amber-50 border-amber-300 text-amber-800'
                      : 'bg-white border-[#D6E2D1] text-[#4C6252] hover:bg-[#F5F9F2]'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${sessionFav ? 'fill-amber-400 text-amber-500' : ''}`} />
                  <span>{sessionFav ? 'Favoritada' : 'Favoritar'}</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-semibold text-white bg-[#163A22] hover:bg-[#1F4E2E] rounded-xl transition-colors cursor-pointer"
                  >
                    {isEditing ? 'Salvar alterações' : 'Salvar sessão'}
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handlePurchaseSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#233E2B] mb-1">
                  Nome / Strain (opcional)
                </label>
                <input
                  type="text"
                  value={purchaseTitle}
                  onChange={(e) => setPurchaseTitle(e.target.value)}
                  placeholder="Ex: Flor indoor, Corre do mês..."
                  className="w-full px-3.5 py-2 text-sm bg-[#F8FAF6] border border-[#D6E2D1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#163A22]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#233E2B] mb-1.5">
                  Erva / Material
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {BRISA_MATERIALS.map((mat) => (
                    <button
                      key={mat}
                      type="button"
                      onClick={() => setPurchaseMaterial(mat)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-xl border transition-colors cursor-pointer ${
                        purchaseMaterial === mat
                          ? 'bg-[#E3F1DC] text-[#163A22] border-[#6F9C73] font-semibold'
                          : 'bg-white border-[#D6E2D1] text-[#354E3C] hover:bg-[#F5F9F2]'
                      }`}
                    >
                      {mat}
                    </button>
                  ))}
                </div>
                {purchaseMaterial === 'Outro' && (
                  <input
                    type="text"
                    value={purchaseCustomMaterial}
                    onChange={(e) => setPurchaseCustomMaterial(e.target.value)}
                    placeholder="Qual material?"
                    className="mt-2 w-full px-3 py-2 text-xs bg-[#F8FAF6] border border-[#D6E2D1] rounded-xl"
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#233E2B] mb-1">
                    Quantidade (g)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    required
                    value={purchaseGrams}
                    onChange={(e) => setPurchaseGrams(e.target.value)}
                    placeholder="Ex: 10"
                    className="w-full px-3.5 py-2 text-sm bg-[#F8FAF6] border border-[#D6E2D1] rounded-xl tabular-nums focus:outline-none focus:ring-2 focus:ring-[#163A22]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#233E2B] mb-1">
                    Valor pago (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(e.target.value)}
                    placeholder="0,00"
                    className="w-full px-3.5 py-2 text-sm bg-[#F8FAF6] border border-[#D6E2D1] rounded-xl tabular-nums focus:outline-none focus:ring-2 focus:ring-[#163A22]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#233E2B] mb-1">Data</label>
                  <input
                    type="date"
                    value={purchaseDate}
                    onChange={(e) => setPurchaseDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAF6] border border-[#D6E2D1] rounded-xl tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#233E2B] mb-1">Hora</label>
                  <input
                    type="time"
                    value={purchaseTime}
                    onChange={(e) => setPurchaseTime(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAF6] border border-[#D6E2D1] rounded-xl tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#233E2B] mb-1">
                  Observação (opcional)
                </label>
                <input
                  type="text"
                  value={purchaseNotes}
                  onChange={(e) => setPurchaseNotes(e.target.value)}
                  placeholder="Ex: bem cheirosa, contato tal..."
                  className="w-full px-3 py-2 text-xs bg-[#F8FAF6] border border-[#D6E2D1] rounded-xl"
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPurchaseFav((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border transition-colors cursor-pointer ${
                    purchaseFav
                      ? 'bg-amber-50 border-amber-300 text-amber-800'
                      : 'bg-white border-[#D6E2D1] text-[#4C6252] hover:bg-[#F5F9F2]'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${purchaseFav ? 'fill-amber-400 text-amber-500' : ''}`} />
                  <span>{purchaseFav ? 'Favoritada' : 'Favoritar'}</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-semibold text-white bg-[#163A22] hover:bg-[#1F4E2E] rounded-xl transition-colors cursor-pointer"
                  >
                    {isEditing ? 'Salvar alterações' : 'Salvar compra'}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
