import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  GraduationCap,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { StudyItem, StudySession } from '../../types/lifeos';
import { formatDateISO } from '../../data/initialState';
import { formatShortDatePT } from '../../utils/formatters';

interface EstudosViewProps {
  studies: StudyItem[];
  studySessions: StudySession[];
  onAddStudy: (input: Omit<StudyItem, 'id'>) => void;
  onUpdateStudy: (id: string, patch: Partial<Omit<StudyItem, 'id'>>) => void;
  onDeleteStudy: (id: string) => void;
  onIncrementHours: (id: string, delta: number, dateStr?: string) => void;
  onAddStudySession: (input: Omit<StudySession, 'id'>) => void;
  onToggleStudySession: (sessionId: string) => void;
  onDeleteStudySession: (sessionId: string) => void;
}

interface PersistedTimerState {
  running: boolean;
  startedAt: number | null;
  accumulatedMs: number;
  studyId: string;
  customSubject: string;
  topic: string;
}

const TIMER_STORAGE_KEY = 'life_os_study_timer_v1';

const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const WEEKDAYS_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function formatHMS(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatHoursMinutes(totalHours: number): string {
  const mins = Math.round(totalHours * 60);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} h`;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

function loadTimerState(defaultStudyId: string): PersistedTimerState {
  try {
    const raw = localStorage.getItem(TIMER_STORAGE_KEY);
    if (!raw) {
      return {
        running: false,
        startedAt: null,
        accumulatedMs: 0,
        studyId: defaultStudyId,
        customSubject: '',
        topic: '',
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedTimerState>;
    return {
      running: Boolean(parsed.running),
      startedAt: typeof parsed.startedAt === 'number' ? parsed.startedAt : null,
      accumulatedMs: typeof parsed.accumulatedMs === 'number' ? parsed.accumulatedMs : 0,
      studyId: typeof parsed.studyId === 'string' ? parsed.studyId : defaultStudyId,
      customSubject: typeof parsed.customSubject === 'string' ? parsed.customSubject : '',
      topic: typeof parsed.topic === 'string' ? parsed.topic : '',
    };
  } catch {
    return {
      running: false,
      startedAt: null,
      accumulatedMs: 0,
      studyId: defaultStudyId,
      customSubject: '',
      topic: '',
    };
  }
}

export function EstudosView({
  studies,
  studySessions,
  onAddStudy,
  onUpdateStudy,
  onDeleteStudy,
  onIncrementHours,
  onAddStudySession,
  onToggleStudySession,
  onDeleteStudySession,
}: EstudosViewProps) {
  const todayISO = formatDateISO(new Date());
  const firstStudyId = studies[0]?.id ?? 'custom';

  // ==================== CRONÔMETRO PERSISTENTE ====================
  const [timer, setTimer] = useState<PersistedTimerState>(() => loadTimerState(firstStudyId));
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const timerSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(timer));
    } catch {
      // ignore storage errors
    }
  }, [timer]);

  useEffect(() => {
    if (!timer.running) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 500);
    return () => window.clearInterval(id);
  }, [timer.running]);

  // Keep selected study valid if studies change
  useEffect(() => {
    if (timer.studyId !== 'custom' && studies.length > 0) {
      const exists = studies.some((s) => s.id === timer.studyId);
      if (!exists) {
        setTimer((prev) => ({ ...prev, studyId: studies[0].id }));
      }
    }
  }, [studies, timer.studyId]);

  const elapsedMs =
    timer.accumulatedMs + (timer.running && timer.startedAt ? Math.max(0, nowMs - timer.startedAt) : 0);

  const handleStartOrResume = () => {
    setSavedNotice(null);
    setNowMs(Date.now());
    setTimer((prev) => ({
      ...prev,
      running: true,
      startedAt: Date.now(),
    }));
  };

  const handlePause = () => {
    const now = Date.now();
    setTimer((prev) => {
      const extra = prev.running && prev.startedAt ? Math.max(0, now - prev.startedAt) : 0;
      return {
        ...prev,
        running: false,
        startedAt: null,
        accumulatedMs: prev.accumulatedMs + extra,
      };
    });
  };

  const handleResetTimer = () => {
    setSavedNotice(null);
    setTimer((prev) => ({
      ...prev,
      running: false,
      startedAt: null,
      accumulatedMs: 0,
    }));
  };

  const handleSaveTimerSession = () => {
    const currentElapsed =
      timer.accumulatedMs +
      (timer.running && timer.startedAt ? Math.max(0, Date.now() - timer.startedAt) : 0);
    if (currentElapsed < 1000) return;

    const durationMinutes = Math.max(1, Math.round(currentElapsed / 60000));
    const matchedStudy = studies.find((s) => s.id === timer.studyId);
    const subjectLabel = matchedStudy
      ? matchedStudy.subject
      : timer.customSubject.trim() || 'Estudo livre';
    const topicLabel =
      timer.topic.trim() || matchedStudy?.topic || 'Sessão cronometrada';

    onAddStudySession({
      date: todayISO,
      studyId: matchedStudy?.id,
      subject: subjectLabel,
      topic: topicLabel,
      durationMinutes,
      completed: true,
    });

    setSavedNotice(`Sessão salva: +${durationMinutes} min em ${subjectLabel}`);
    setTimer((prev) => ({
      ...prev,
      running: false,
      startedAt: null,
      accumulatedMs: 0,
    }));
  };

  const startTimerFor = (studyId: string | undefined, customSubj: string, topicText: string) => {
    setSavedNotice(null);
    const now = Date.now();
    setNowMs(now);
    setTimer({
      running: true,
      startedAt: now,
      accumulatedMs: 0,
      studyId: studyId || 'custom',
      customSubject: studyId ? '' : customSubj,
      topic: topicText,
    });
    timerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  // ==================== CALENDÁRIO DE ESTUDOS ====================
  const nowDate = new Date();
  const [calYear, setCalYear] = useState(nowDate.getFullYear());
  const [calMonth, setCalMonth] = useState(nowDate.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayISO);

  const [planStudyId, setPlanStudyId] = useState<string>(firstStudyId);
  const [planCustomSubject, setPlanCustomSubject] = useState('');
  const [planTopic, setPlanTopic] = useState('');
  const [planTime, setPlanTime] = useState('');
  const [planMinutes, setPlanMinutes] = useState('45');

  useEffect(() => {
    if (planStudyId !== 'custom' && studies.length > 0 && !studies.some((s) => s.id === planStudyId)) {
      setPlanStudyId(studies[0].id);
    }
  }, [studies, planStudyId]);

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(calYear, calMonth, 1).getDay();
    const totalDays = new Date(calYear, calMonth + 1, 0).getDate();
    const cells: Array<{ day: number | null; iso: string | null }> = [];
    for (let i = 0; i < firstDayOfMonth; i++) {
      cells.push({ day: null, iso: null });
    }
    for (let d = 1; d <= totalDays; d++) {
      cells.push({ day: d, iso: formatDateISO(new Date(calYear, calMonth, d)) });
    }
    return cells;
  }, [calYear, calMonth]);

  const sessionsByDate = useMemo(() => {
    const map: Record<string, StudySession[]> = {};
    for (const ss of studySessions) {
      if (!map[ss.date]) map[ss.date] = [];
      map[ss.date].push(ss);
    }
    return map;
  }, [studySessions]);

  const selectedDaySessions = useMemo(() => {
    const list = sessionsByDate[selectedDate] ?? [];
    return [...list].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return (a.plannedTime ?? '99:99').localeCompare(b.plannedTime ?? '99:99');
    });
  }, [sessionsByDate, selectedDate]);

  const selectedDayStudiedMin = selectedDaySessions
    .filter((s) => s.completed)
    .reduce((acc, s) => acc + s.durationMinutes, 0);
  const selectedDayPlannedMin = selectedDaySessions
    .filter((s) => !s.completed)
    .reduce((acc, s) => acc + s.durationMinutes, 0);

  const handlePrevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  const handleJumpToday = () => {
    const d = new Date();
    setCalYear(d.getFullYear());
    setCalMonth(d.getMonth());
    setSelectedDate(todayISO);
  };

  const handleAddPlannedSession = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = studies.find((s) => s.id === planStudyId);
    const subj = matched ? matched.subject : planCustomSubject.trim();
    if (!subj) return;

    onAddStudySession({
      date: selectedDate,
      studyId: matched?.id,
      subject: subj,
      topic: planTopic.trim() || matched?.topic || 'Bloco de estudo',
      durationMinutes: Math.max(5, Number(planMinutes) || 45),
      plannedTime: planTime || undefined,
      completed: false,
    });
    setPlanTopic('');
    setPlanTime('');
    if (!matched) setPlanCustomSubject('');
  };

  // ==================== ASSUNTOS & KPIs ====================
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [targetHours, setTargetHours] = useState('20');
  const [statusInput, setStatusInput] = useState<StudyItem['status']>('Ativo');
  const [notes, setNotes] = useState('');

  const [statusFilter, setStatusFilter] = useState<'Todos' | StudyItem['status']>('Todos');
  const [searchQuery, setSearchQuery] = useState('');

  const [editingStudyId, setEditingStudyId] = useState<string | null>(null);
  const [editSubject, setEditSubject] = useState('');
  const [editTopic, setEditTopic] = useState('');
  const [editTargetHours, setEditTargetHours] = useState('20');
  const [editStatus, setEditStatus] = useState<StudyItem['status']>('Ativo');
  const [editNotes, setEditNotes] = useState('');

  const handleAddStudy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) return;
    onAddStudy({
      subject: subject.trim(),
      topic: topic.trim() || 'Tópico inicial',
      hoursLogged: 0,
      targetHours: Math.max(1, Number(targetHours) || 20),
      status: statusInput,
      notes: notes.trim(),
    });
    setSubject('');
    setTopic('');
    setNotes('');
  };

  const startEditStudy = (item: StudyItem) => {
    setEditingStudyId(item.id);
    setEditSubject(item.subject);
    setEditTopic(item.topic);
    setEditTargetHours(String(item.targetHours));
    setEditStatus(item.status);
    setEditNotes(item.notes);
  };

  const saveEditStudy = (id: string) => {
    if (!editSubject.trim()) return;
    onUpdateStudy(id, {
      subject: editSubject.trim(),
      topic: editTopic.trim() || 'Tópico inicial',
      targetHours: Math.max(1, Number(editTargetHours) || 20),
      status: editStatus,
      notes: editNotes.trim(),
    });
    setEditingStudyId(null);
  };

  // Métricas globais
  const totalLoggedHours = useMemo(
    () => studies.reduce((acc, s) => acc + s.hoursLogged, 0),
    [studies]
  );
  const totalTargetHours = useMemo(
    () => studies.reduce((acc, s) => acc + Math.max(1, s.targetHours), 0),
    [studies]
  );
  const overallGoalPct =
    studies.length > 0 ? Math.min(100, Math.round((totalLoggedHours / Math.max(1, totalTargetHours)) * 100)) : 0;

  const last7DaysMinutes = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 6);
    const cutoffISO = formatDateISO(cutoff);
    return studySessions
      .filter((ss) => ss.completed && ss.date >= cutoffISO && ss.date <= todayISO)
      .reduce((acc, ss) => acc + ss.durationMinutes, 0);
  }, [studySessions, todayISO]);

  const activeCount = studies.filter((s) => s.status === 'Ativo' || s.status === 'Revisão').length;
  const doneCount = studies.filter((s) => s.status === 'Concluído').length;
  const completedSessionsCount = studySessions.filter((ss) => ss.completed).length;

  const filteredStudies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return studies.filter((s) => {
      if (statusFilter !== 'Todos' && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.subject.toLowerCase().includes(q) ||
        s.topic.toLowerCase().includes(q) ||
        s.notes.toLowerCase().includes(q)
      );
    });
  }, [studies, statusFilter, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Estudos</h1>
        <p className="text-sm text-slate-500 mt-1">
          Cronômetro de foco, painel de horas por assunto e calendário para organizar sua rotina.
        </p>
      </div>

      {/* KPIs de acompanhamento */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-5">
          <p className="text-xs font-medium text-slate-500">Total estudado</p>
          <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {formatHoursMinutes(totalLoggedHours)}
          </p>
          <p className="text-xs text-slate-400 mt-1 tabular-nums">
            {completedSessionsCount} sessões registradas
          </p>
        </section>

        <section className="bg-white rounded-[20px] border border-rose-200/75 p-5">
          <p className="text-xs font-medium text-slate-500">Últimos 7 dias</p>
          <p className="font-display text-2xl font-bold text-rose-600 mt-1 tabular-nums">
            {formatHoursMinutes(last7DaysMinutes / 60)}
          </p>
          <p className="text-xs text-slate-400 mt-1">Ritmo recente no calendário</p>
        </section>

        <section className="bg-white rounded-[20px] border border-rose-200/75 p-5">
          <p className="text-xs font-medium text-slate-500">Assuntos</p>
          <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {studies.length}
          </p>
          <p className="text-xs text-slate-400 mt-1 tabular-nums">
            <span>{activeCount} em andamento</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{doneCount} concluídos</span>
          </p>
        </section>

        <section className="bg-white rounded-[20px] border border-rose-200/75 p-5">
          <p className="text-xs font-medium text-slate-500">Progresso das metas</p>
          <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {overallGoalPct}%
          </p>
          <p className="text-xs text-slate-400 mt-1 tabular-nums">
            Meta total de {totalTargetHours} h
          </p>
        </section>
      </div>

      {/* Linha Principal: Cronômetro + Calendário de Estudos */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ================= CRONÔMETRO ================= */}
        <section
          ref={timerSectionRef}
          className="lg:col-span-5 bg-white rounded-[20px] border border-rose-200/75 p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-200/70 text-rose-600 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Cronômetro de estudo
                </h2>
                <p className="text-xs text-slate-500">
                  {timer.running
                    ? 'Contando agora — salvo mesmo se você trocar de aba'
                    : elapsedMs > 0
                    ? 'Pausado — salve para somar às horas do assunto'
                    : 'Escolha o assunto e acione ao começar'}
                </p>
              </div>
            </div>
          </div>

          {/* Mostrador digital */}
          <div className="mt-5 py-6 px-4 rounded-2xl bg-rose-50/55 border border-rose-200/60 text-center">
            <p className="font-mono tabular-nums text-4xl sm:text-5xl font-bold tracking-tight text-slate-900">
              {formatHMS(elapsedMs)}
            </p>
            <p className="text-xs text-slate-500 mt-2 truncate">
              {timer.studyId === 'custom'
                ? timer.customSubject.trim() || 'Estudo livre'
                : studies.find((s) => s.id === timer.studyId)?.subject ?? 'Selecione um assunto'}
              {timer.topic.trim() ? ` · ${timer.topic.trim()}` : ''}
            </p>
          </div>

          {savedNotice && (
            <div className="mt-3 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-center justify-between gap-2">
              <span>{savedNotice}</span>
              <button
                type="button"
                onClick={() => setSavedNotice(null)}
                aria-label="Fechar aviso"
                className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Seletor de assunto e tópico da sessão */}
          <div className="mt-4 space-y-2.5">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Assunto / Disciplina
              </label>
              <select
                value={timer.studyId}
                onChange={(e) =>
                  setTimer((prev) => ({ ...prev, studyId: e.target.value }))
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-rose-400"
              >
                {studies.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.subject}
                  </option>
                ))}
                <option value="custom">Outro assunto (livre)</option>
              </select>
            </div>

            {timer.studyId === 'custom' && (
              <input
                type="text"
                value={timer.customSubject}
                onChange={(e) =>
                  setTimer((prev) => ({ ...prev, customSubject: e.target.value }))
                }
                placeholder="Nome do assunto livre..."
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-rose-400"
              />
            )}

            <input
              type="text"
              value={timer.topic}
              onChange={(e) =>
                setTimer((prev) => ({ ...prev, topic: e.target.value }))
              }
              placeholder="Foco da sessão (opcional, ex: Exercícios cap. 4)"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-rose-400"
            />
          </div>

          {/* Botões do cronômetro */}
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            {!timer.running ? (
              <button
                type="button"
                onClick={handleStartOrResume}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-4 h-4" />
                {elapsedMs > 0 ? 'Retomar' : 'Iniciar cronômetro'}
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePause}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Pause className="w-4 h-4" />
                Pausar
              </button>
            )}

            {elapsedMs > 0 && (
              <>
                <button
                  type="button"
                  onClick={handleSaveTimerSession}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-sm font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  Salvar sessão
                </button>
                <button
                  type="button"
                  onClick={handleResetTimer}
                  aria-label="Zerar cronômetro"
                  title="Zerar"
                  className="inline-flex items-center justify-center gap-1 py-2.5 px-3 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Zerar
                </button>
              </>
            )}
          </div>
        </section>

        {/* ================= CALENDÁRIO DE ESTUDOS ================= */}
        <section className="lg:col-span-7 bg-white rounded-[20px] border border-rose-200/75 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-200/70 text-rose-600 flex items-center justify-center shrink-0">
                <CalendarIcon className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Calendário de estudos
                </h2>
                <p className="text-xs text-slate-500">
                  Planeje seus dias e acompanhe o que já foi estudado
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Mês anterior"
                className="p-1.5 rounded-lg border border-rose-200 bg-rose-50/60 hover:bg-rose-100 text-slate-700 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm font-semibold text-slate-900 px-2 min-w-[130px] text-center">
                {MONTH_NAMES_PT[calMonth]} {calYear}
              </span>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Próximo mês"
                className="p-1.5 rounded-lg border border-rose-200 bg-rose-50/60 hover:bg-rose-100 text-slate-700 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleJumpToday}
                className="ml-1 px-2.5 py-1 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Hoje
              </button>
            </div>
          </div>

          {/* Grade mensal */}
          <div className="grid grid-cols-7 gap-1.5 text-center mb-1.5">
            {WEEKDAYS_SHORT.map((wd) => (
              <div key={wd} className="text-[11px] font-medium text-slate-400 py-1">
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarCells.map((cell, idx) => {
              if (!cell.day || !cell.iso) {
                return <div key={`empty-${idx}`} className="h-14 rounded-xl" />;
              }
              const daySessions = sessionsByDate[cell.iso] ?? [];
              const studiedMins = daySessions
                .filter((s) => s.completed)
                .reduce((acc, s) => acc + s.durationMinutes, 0);
              const plannedCount = daySessions.filter((s) => !s.completed).length;
              const isToday = cell.iso === todayISO;
              const isSelected = cell.iso === selectedDate;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => setSelectedDate(cell.iso!)}
                  className={`h-14 rounded-xl border p-1.5 flex flex-col items-start justify-between transition-colors cursor-pointer text-left ${
                    isSelected
                      ? 'bg-rose-50 border-rose-500 ring-1 ring-rose-500'
                      : isToday
                      ? 'bg-rose-50/40 border-rose-300 hover:bg-rose-50'
                      : 'bg-white border-slate-100 hover:border-rose-200 hover:bg-rose-50/30'
                  }`}
                >
                  <div className="w-full flex items-center justify-between">
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        isSelected
                          ? 'text-rose-700'
                          : isToday
                          ? 'text-rose-600'
                          : 'text-slate-700'
                      }`}
                    >
                      {cell.day}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {studiedMins > 0 && (
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-emerald-500"
                          title="Estudado"
                        />
                      )}
                      {plannedCount > 0 && (
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-rose-500"
                          title="Planejado"
                        />
                      )}
                    </div>
                  </div>

                  <div className="w-full truncate text-[10px] tabular-nums leading-tight">
                    {studiedMins > 0 ? (
                      <span className="font-medium text-emerald-700">{studiedMins}m</span>
                    ) : plannedCount > 0 ? (
                      <span className="font-medium text-rose-600">{plannedCount} plano</span>
                    ) : (
                      <span className="text-transparent select-none">·</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center gap-4 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Estudado
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              Planejado
            </span>
          </div>

          {/* Organização do dia clicado */}
          <div className="mt-5 pt-5 border-t border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Estudos de {formatShortDatePT(selectedDate)}
              </h3>
              <p className="text-xs text-slate-500 tabular-nums">
                <span>{selectedDayStudiedMin} min estudados</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{selectedDayPlannedMin} min planejados</span>
              </p>
            </div>

            {selectedDaySessions.length === 0 ? (
              <p className="text-xs text-slate-400 py-2">
                Nenhum bloco planejado ou estudado neste dia. Agende abaixo.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 mb-4">
                {selectedDaySessions.map((ss) => (
                  <div key={ss.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => onToggleStudySession(ss.id)}
                        aria-label={
                          ss.completed
                            ? `Desmarcar ${ss.subject}`
                            : `Marcar ${ss.subject} como estudado`
                        }
                        className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                          ss.completed
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-slate-300 hover:border-rose-500'
                        }`}
                      >
                        {ss.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                      </button>

                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium truncate ${
                            ss.completed ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        >
                          {ss.subject}
                        </p>
                        <p className="text-xs text-slate-400 truncate">
                          <span>{ss.topic}</span>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span className="tabular-nums">{ss.durationMinutes} min</span>
                          {ss.plannedTime && (
                            <>
                              <span className="mx-1.5" aria-hidden="true">·</span>
                              <span className="tabular-nums">{ss.plannedTime}</span>
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {!ss.completed && (
                        <button
                          type="button"
                          onClick={() => startTimerFor(ss.studyId, ss.subject, ss.topic)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Play className="w-3 h-3" />
                          Iniciar
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteStudySession(ss.id)}
                        aria-label="Remover sessão"
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Form agendar estudo neste dia */}
            <form
              onSubmit={handleAddPlannedSession}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2"
            >
              <select
                value={planStudyId}
                onChange={(e) => setPlanStudyId(e.target.value)}
                className="sm:col-span-4 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-rose-400"
              >
                {studies.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.subject}
                  </option>
                ))}
                <option value="custom">Outro assunto</option>
              </select>

              {planStudyId === 'custom' ? (
                <input
                  type="text"
                  required
                  value={planCustomSubject}
                  onChange={(e) => setPlanCustomSubject(e.target.value)}
                  placeholder="Assunto..."
                  className="sm:col-span-3 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
              ) : (
                <input
                  type="text"
                  value={planTopic}
                  onChange={(e) => setPlanTopic(e.target.value)}
                  placeholder="Tópico ou meta do dia..."
                  className="sm:col-span-3 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
              )}

              <input
                type="time"
                value={planTime}
                onChange={(e) => setPlanTime(e.target.value)}
                aria-label="Horário planejado"
                className="sm:col-span-2 px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
              />

              <div className="sm:col-span-1">
                <input
                  type="number"
                  min={5}
                  step={5}
                  value={planMinutes}
                  onChange={(e) => setPlanMinutes(e.target.value)}
                  title="Duração (min)"
                  className="w-full px-2 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl tabular-nums text-center"
                />
              </div>

              <button
                type="submit"
                className="sm:col-span-2 inline-flex items-center justify-center gap-1 py-2 px-3 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Agendar
              </button>
            </form>
          </div>
        </section>
      </div>

      {/* ================= PAINEL DE ASSUNTOS E HORAS ESTUDADAS ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Novo Assunto */}
        <section className="lg:col-span-4 bg-white rounded-[20px] border border-rose-200/75 p-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-50 border border-rose-200/70 text-rose-600 flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Novo assunto
            </h2>
          </div>

          <form onSubmit={handleAddStudy} className="mt-4 space-y-3">
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Disciplina, tema ou curso"
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-rose-400"
            />
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Tópico atual"
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-rose-400"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">
                  Meta de horas
                </label>
                <input
                  type="number"
                  min={1}
                  value={targetHours}
                  onChange={(e) => setTargetHours(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">
                  Status
                </label>
                <select
                  value={statusInput}
                  onChange={(e) => setStatusInput(e.target.value as StudyItem['status'])}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="Ativo">Ativo</option>
                  <option value="Revisão">Revisão</option>
                  <option value="Concluído">Concluído</option>
                </select>
              </div>
            </div>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Anotações, links ou referências..."
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl resize-none focus:outline-none focus:border-rose-400"
            />
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Adicionar assunto
            </button>
          </form>
        </section>

        {/* Painel de Assuntos & Horas Estudadas */}
        <section className="lg:col-span-8 bg-white rounded-[20px] border border-rose-200/75 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-rose-50 border border-rose-200/70 text-rose-600 flex items-center justify-center shrink-0">
                <GraduationCap className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Horas estudadas por assunto
                </h2>
                <p className="text-xs text-slate-500">
                  Acompanhe o avanço de cada disciplina e some sessões rapidamente
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar assunto..."
                  className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-rose-400 w-44"
                />
              </div>

              <div className="flex items-center gap-1 p-1 bg-rose-50/70 rounded-xl">
                {(['Todos', 'Ativo', 'Revisão', 'Concluído'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      statusFilter === st
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredStudies.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">
              Nenhum assunto encontrado com esse filtro.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredStudies.map((s) => {
                const pct = Math.min(
                  100,
                  Math.round((s.hoursLogged / Math.max(1, s.targetHours)) * 100)
                );

                if (editingStudyId === s.id) {
                  return (
                    <div key={s.id} className="py-4 space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                        <input
                          type="text"
                          value={editSubject}
                          onChange={(e) => setEditSubject(e.target.value)}
                          placeholder="Assunto"
                          className="sm:col-span-5 px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                        />
                        <input
                          type="text"
                          value={editTopic}
                          onChange={(e) => setEditTopic(e.target.value)}
                          placeholder="Tópico"
                          className="sm:col-span-3 px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                        />
                        <input
                          type="number"
                          min={1}
                          value={editTargetHours}
                          onChange={(e) => setEditTargetHours(e.target.value)}
                          className="sm:col-span-2 px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg tabular-nums"
                        />
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value as StudyItem['status'])}
                          className="sm:col-span-2 px-2.5 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                        >
                          <option value="Ativo">Ativo</option>
                          <option value="Revisão">Revisão</option>
                          <option value="Concluído">Concluído</option>
                        </select>
                      </div>
                      <textarea
                        rows={2}
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                        placeholder="Anotações..."
                        className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg resize-none"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingStudyId(null)}
                          className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={() => saveEditStudy(s.id)}
                          className="px-3 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                        >
                          Salvar alterações
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={s.id} className="py-4 first:pt-2 last:pb-0">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                          <span
                            className={`font-medium ${
                              s.status === 'Concluído'
                                ? 'text-emerald-700'
                                : s.status === 'Revisão'
                                ? 'text-amber-700'
                                : 'text-rose-700'
                            }`}
                          >
                            {s.status}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums text-slate-600 font-medium">
                            {formatHoursMinutes(s.hoursLogged)} de {s.targetHours} h ({pct}%)
                          </span>
                        </div>
                        <h3 className="font-display text-base font-semibold text-slate-900 mt-0.5">
                          {s.subject}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">{s.topic}</p>
                        {s.notes && (
                          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{s.notes}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => startTimerFor(s.id, s.subject, s.topic)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Play className="w-3 h-3" />
                          Cronometrar
                        </button>
                        <button
                          type="button"
                          onClick={() => onIncrementHours(s.id, 0.5, selectedDate)}
                          className="px-2.5 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg cursor-pointer tabular-nums whitespace-nowrap shrink-0"
                        >
                          +30 min
                        </button>
                        <button
                          type="button"
                          onClick={() => onIncrementHours(s.id, 1, selectedDate)}
                          className="px-2.5 py-1.5 text-xs font-medium bg-rose-600 hover:bg-rose-700 text-white rounded-lg cursor-pointer tabular-nums whitespace-nowrap shrink-0"
                        >
                          +1 h
                        </button>
                        <button
                          type="button"
                          onClick={() => startEditStudy(s)}
                          aria-label={`Editar ${s.subject}`}
                          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteStudy(s.id)}
                          aria-label={`Excluir ${s.subject}`}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          s.status === 'Concluído' ? 'bg-emerald-500' : 'bg-rose-600'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
