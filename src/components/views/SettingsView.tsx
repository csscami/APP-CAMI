import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  Download,
  Loader2,
  LogOut,
  RefreshCw,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { UserProfile } from '../../types/lifeos';
import { SyncStatus } from '../../hooks/useLifeOSStore';
import { parseCurrencyInput } from '../../utils/formatters';

interface SettingsViewProps {
  profile: UserProfile;
  user: User | null;
  authReady: boolean;
  syncStatus: SyncStatus;
  syncError: string | null;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onSignInGoogle: () => Promise<{ ok: boolean; error?: string }>;
  onSignOutCloud: () => Promise<void>;
  onPushLocalToCloud: () => Promise<void>;
  onExportJSON: () => string;
  onImportJSON: (jsonText: string) => { ok: boolean; error?: string };
  onResetDefault: () => void;
}

export function SettingsView({
  profile,
  user,
  authReady,
  syncStatus,
  syncError,
  onUpdateProfile,
  onSignInGoogle,
  onSignOutCloud,
  onPushLocalToCloud,
  onExportJSON,
  onImportJSON,
  onResetDefault,
}: SettingsViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);

  const [nameDraft, setNameDraft] = useState(profile.name);
  const [panelNameDraft, setPanelNameDraft] = useState(profile.panelName ?? 'Cami');
  const [stepsDraft, setStepsDraft] = useState(String(profile.stepsGoal));
  const [sleepDraft, setSleepDraft] = useState(String(profile.sleepGoal));
  const [caloriesDraft, setCaloriesDraft] = useState(String(profile.caloriesGoal));
  const [budgetDraft, setBudgetDraft] = useState(String(profile.monthlyBudget));

  useEffect(() => {
    setNameDraft(profile.name);
    setPanelNameDraft(profile.panelName ?? 'Cami');
    setStepsDraft(String(profile.stepsGoal));
    setSleepDraft(String(profile.sleepGoal));
    setCaloriesDraft(String(profile.caloriesGoal));
    setBudgetDraft(String(profile.monthlyBudget));
  }, [
    profile.name,
    profile.panelName,
    profile.stepsGoal,
    profile.sleepGoal,
    profile.caloriesGoal,
    profile.monthlyBudget,
  ]);

  const handleGoogleLogin = async () => {
    setAuthBusy(true);
    setFeedback(null);
    const res = await onSignInGoogle();
    setAuthBusy(false);
    if (res.ok) {
      setFeedback({ type: 'ok', msg: 'Conta Google conectada! Sincronização em tempo real ativada.' });
    } else if (res.error) {
      setFeedback({ type: 'err', msg: res.error });
    }
  };

  const handlePushNow = async () => {
    setAuthBusy(true);
    try {
      await onPushLocalToCloud();
      setFeedback({ type: 'ok', msg: 'Dados deste aparelho enviados para a nuvem.' });
    } catch {
      setFeedback({ type: 'err', msg: 'Não foi possível enviar os dados para a nuvem.' });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleDownloadBackup = () => {
    const json = onExportJSON();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `cami-backup-${dateStamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setFeedback({ type: 'ok', msg: 'Backup JSON exportado com sucesso.' });
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      const result = onImportJSON(content);
      if (result.ok) {
        setFeedback({ type: 'ok', msg: 'Backup restaurado com sucesso!' });
      } else {
        setFeedback({ type: 'err', msg: result.error || 'Falha ao importar JSON.' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Ajustes</h1>
        <p className="text-sm text-slate-500 mt-1">
          Sincronize sua conta entre celular e navegador, personalize metas e faça backups.
        </p>
      </div>

      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-sm ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{feedback.msg}</span>
        </div>
      )}

      {syncError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 px-4 py-3 rounded-xl border bg-rose-50 border-rose-200 text-sm text-rose-900"
        >
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{syncError}</span>
        </div>
      )}

      {/* Sincronização na Nuvem */}
      <section className="bg-white rounded-[20px] border border-rose-200/75 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200/70 text-rose-600 flex items-center justify-center shrink-0">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Sincronização entre celular e navegador
              </h2>
              {user ? (
                <div className="mt-1 space-y-1">
                  <p className="text-sm text-slate-600">
                    Conectada como{' '}
                    <span className="font-medium text-slate-900">
                      {user.displayName || user.email}
                    </span>
                    {user.email && user.displayName ? ` (${user.email})` : ''}
                  </p>
                  <p className="text-xs text-slate-500">
                    {syncStatus === 'connecting'
                      ? 'Sincronizando alterações com a nuvem...'
                      : syncStatus === 'synced'
                      ? 'Sincronizado em tempo real — abra o app no celular e entre com a mesma conta Google.'
                      : syncStatus === 'error'
                      ? 'Houve uma falha na conexão com a nuvem.'
                      : 'Salvando localmente.'}
                  </p>
                </div>
              ) : (
                <div className="mt-1 space-y-1.5 max-w-xl">
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Entre com sua conta Google aqui e no celular para manter hábitos, finanças,
                    compras, estudos, agenda e metas sempre atualizados nos dois aparelhos.
                  </p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    No celular, abra o link direto no Safari ou Chrome (fora do WhatsApp) e permita
                    pop-ups quando solicitado.
                  </p>
                </div>
              )}
            </div>
          </div>

          {!authReady ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Verificando conta...
            </span>
          ) : user ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={authBusy}
                onClick={handlePushNow}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${authBusy ? 'animate-spin' : ''}`} />
                <span>Reenviar dados para nuvem</span>
              </button>
              <button
                type="button"
                onClick={() => void onSignOutCloud()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sair da conta</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void handleGoogleLogin()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              {authBusy ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Cloud className="w-4 h-4" />
              )}
              <span>Entrar com Google</span>
            </button>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile & Goals */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Perfil e metas pessoais
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Nome do painel (topo)
              </label>
              <input
                type="text"
                value={panelNameDraft}
                onChange={(e) => {
                  setPanelNameDraft(e.target.value);
                  const trimmed = e.target.value.trim();
                  if (trimmed) {
                    onUpdateProfile({ panelName: trimmed });
                  }
                }}
                onBlur={() => {
                  const trimmed = panelNameDraft.trim();
                  const safe = trimmed || profile.panelName || 'Cami';
                  setPanelNameDraft(safe);
                  onUpdateProfile({ panelName: safe });
                }}
                placeholder="Ex: Cami"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Seu nome (saudação)
              </label>
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => {
                  setNameDraft(e.target.value);
                  const trimmed = e.target.value.trim();
                  if (trimmed) {
                    onUpdateProfile({ name: trimmed });
                  }
                }}
                onBlur={() => {
                  const trimmed = nameDraft.trim();
                  const safe = trimmed || profile.name || 'Camille';
                  setNameDraft(safe);
                  onUpdateProfile({ name: safe });
                }}
                placeholder="Ex: Camille"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Meta de passos
              </label>
              <input
                type="number"
                min={500}
                step={500}
                value={stepsDraft}
                onChange={(e) => {
                  setStepsDraft(e.target.value);
                  const num = Number(e.target.value);
                  if (Number.isFinite(num) && num >= 500) {
                    onUpdateProfile({ stepsGoal: Math.round(num) });
                  }
                }}
                onBlur={() => {
                  const num = Number(stepsDraft);
                  const safe = Number.isFinite(num) && num >= 500 ? Math.round(num) : profile.stepsGoal;
                  setStepsDraft(String(safe));
                  onUpdateProfile({ stepsGoal: safe });
                }}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Meta de sono (h)
              </label>
              <input
                type="number"
                min={4}
                max={14}
                step={0.5}
                value={sleepDraft}
                onChange={(e) => {
                  setSleepDraft(e.target.value);
                  const num = Number(e.target.value);
                  if (Number.isFinite(num) && num >= 4 && num <= 14) {
                    onUpdateProfile({ sleepGoal: num });
                  }
                }}
                onBlur={() => {
                  const num = Number(sleepDraft);
                  const safe =
                    Number.isFinite(num) && num >= 4 && num <= 14 ? num : profile.sleepGoal;
                  setSleepDraft(String(safe));
                  onUpdateProfile({ sleepGoal: safe });
                }}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Meta de calorias
              </label>
              <input
                type="number"
                min={800}
                step={100}
                value={caloriesDraft}
                onChange={(e) => {
                  setCaloriesDraft(e.target.value);
                  const num = Number(e.target.value);
                  if (Number.isFinite(num) && num >= 800) {
                    onUpdateProfile({ caloriesGoal: Math.round(num) });
                  }
                }}
                onBlur={() => {
                  const num = Number(caloriesDraft);
                  const safe =
                    Number.isFinite(num) && num >= 800 ? Math.round(num) : profile.caloriesGoal;
                  setCaloriesDraft(String(safe));
                  onUpdateProfile({ caloriesGoal: safe });
                }}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Orçamento mensal (R$)
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={budgetDraft}
                onChange={(e) => {
                  setBudgetDraft(e.target.value);
                  const parsed = parseCurrencyInput(e.target.value);
                  if (parsed !== null && parsed >= 10) {
                    onUpdateProfile({ monthlyBudget: parsed });
                  }
                }}
                onBlur={() => {
                  const parsed = parseCurrencyInput(budgetDraft);
                  const safe = parsed !== null && parsed >= 10 ? parsed : profile.monthlyBudget;
                  setBudgetDraft(String(safe));
                  onUpdateProfile({ monthlyBudget: safe });
                }}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
              />
            </div>
          </div>
        </section>

        {/* Backup & Persistence */}
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 flex flex-col justify-between space-y-5">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Backup em arquivo (JSON)
            </h2>
            <p className="text-sm text-slate-500 mt-1 leading-relaxed">
              Além da sincronização na nuvem, você pode baixar uma cópia em JSON a qualquer
              momento ou importar um arquivo salvo anteriormente.
            </p>

            <div className="mt-5 space-y-3">
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Exportar backup em JSON</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileImport}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Importar backup em JSON</span>
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            {confirmReset ? (
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-rose-700 font-medium">
                  Confirmar restauração inicial?
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetDefault();
                      setConfirmReset(false);
                      setFeedback({ type: 'ok', msg: 'Dados restaurados para o modelo inicial.' });
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                  >
                    Confirmar
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restaurar dados de exemplo</span>
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
