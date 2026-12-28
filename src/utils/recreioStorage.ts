import { LifeOSState } from '../types/lifeos';
import {
  DayMemorySummary,
  MediaActivityLog,
  MemoryStamp,
  RecreioStoreData,
  StampArtKind,
  StampCategory,
  SudokuLogEntry,
  WordSearchGameState,
  WordSearchHistoryEntry,
} from '../types/recreio';
import { loadTarotHistory } from './tarotReceipt';
import { getDaysInMonth, getMonthKey } from './constellationEngine';

export const RECREIO_STORAGE_KEY = 'cami_recreio_v1';
const DAILY_TAROT_STORAGE_KEY = 'tarot_daily_card_v1';
export const RECREIO_UPDATE_EVENT = 'cami-recreio-updated';
export const RECREIO_STAMP_EVENT = 'cami-recreio-stamp-earned';

const MAX_WS_HISTORY = 80;
const MAX_SUDOKU_LOGS = 120;
const MAX_MEDIA_LOGS = 180;

export function createEmptyRecreioData(): RecreioStoreData {
  return {
    stamps: [],
    wordSearchCurrent: null,
    wordSearchHistory: [],
    sudokuLogs: [],
    tarotActivityDates: [],
    taskCompletionDates: {},
    mediaActivityLogs: [],
  };
}

export function loadRecreioData(): RecreioStoreData {
  if (typeof window === 'undefined') return createEmptyRecreioData();
  try {
    const raw = window.localStorage.getItem(RECREIO_STORAGE_KEY);
    if (!raw) return createEmptyRecreioData();
    const parsed = JSON.parse(raw) as Partial<RecreioStoreData>;
    return {
      stamps: Array.isArray(parsed.stamps) ? parsed.stamps : [],
      wordSearchCurrent:
        parsed.wordSearchCurrent && typeof parsed.wordSearchCurrent === 'object'
          ? parsed.wordSearchCurrent
          : null,
      wordSearchHistory: Array.isArray(parsed.wordSearchHistory) ? parsed.wordSearchHistory : [],
      sudokuLogs: Array.isArray(parsed.sudokuLogs) ? parsed.sudokuLogs : [],
      tarotActivityDates: Array.isArray(parsed.tarotActivityDates) ? parsed.tarotActivityDates : [],
      taskCompletionDates:
        parsed.taskCompletionDates && typeof parsed.taskCompletionDates === 'object'
          ? parsed.taskCompletionDates
          : {},
      mediaActivityLogs: Array.isArray(parsed.mediaActivityLogs) ? parsed.mediaActivityLogs : [],
    };
  } catch {
    return createEmptyRecreioData();
  }
}

export function saveRecreioData(data: RecreioStoreData, silent = false): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RECREIO_STORAGE_KEY, JSON.stringify(data));
    if (!silent) {
      window.dispatchEvent(new CustomEvent(RECREIO_UPDATE_EVENT));
    }
  } catch {
    // Armazenamento indisponível ou cheio
  }
}

function emitStampAwarded(_stamp: MemoryStamp): void {
  // Carimbos removidos
}

function localISODate(d = new Date()): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayLocalISO(): string {
  return localISODate(new Date());
}

/** No-op: carimbos foram removidos do aplicativo. */
export function grantStampIfNew(
  data: RecreioStoreData,
  _input: {
    dedupeKey: string;
    category: StampCategory;
    kind: StampArtKind;
    title: string;
    date: string;
    reason: string;
    detail?: string;
  },
  _emit = false
): { next: RecreioStoreData; awarded: MemoryStamp | null } {
  return { next: data, awarded: null };
}

/** Salva jogo de caça-palavras em andamento sem disparar spam de carimbos ou re-renders do timer. */
export function saveWordSearchCurrent(game: WordSearchGameState | null, silent = true): void {
  const current = loadRecreioData();
  saveRecreioData(
    {
      ...current,
      wordSearchCurrent: game,
    },
    silent
  );
}

/** Registra conclusão do caça-palavras e concede carimbo único. */
export function recordWordSearchCompletion(
  game: WordSearchGameState
): MemoryStamp | null {
  const current = loadRecreioData();
  const completedAt = game.completedAt ?? new Date().toISOString();
  const date = completedAt.slice(0, 10);

  const historyEntry: WordSearchHistoryEntry = {
    id: game.id,
    themeId: game.themeId,
    themeLabel: game.themeLabel,
    difficulty: game.difficulty,
    wordsCount: game.words.length,
    date,
    completedAt,
    elapsedSec: game.timerEnabled ? game.elapsedSec : null,
  };

  const hasEntry = current.wordSearchHistory.some((h) => h.id === game.id);
  const updated: RecreioStoreData = {
    ...current,
    wordSearchCurrent: game,
    wordSearchHistory: hasEntry
      ? current.wordSearchHistory
      : [historyEntry, ...current.wordSearchHistory].slice(0, MAX_WS_HISTORY),
  };

  const { next, awarded } = grantStampIfNew(
    updated,
    {
      dedupeKey: `ws:${game.id}`,
      category: 'Jogos',
      kind: 'wordsearch',
      title: 'Caça-palavras',
      date,
      reason: `Caça-palavras de ${game.themeLabel} concluído`,
      detail: `${game.difficulty} · ${game.words.length} palavras`,
    },
    false
  );

  saveRecreioData(next);
  if (awarded) emitStampAwarded(awarded);
  return awarded;
}

/** Registra conclusão de Sudoku (9×9 ou 4×4) e concede carimbo único. */
export function recordSudokuCompletion(input: {
  mode: '9x9' | '4x4';
  puzzleId: number;
  difficulty?: string;
  elapsedSec?: number;
}): MemoryStamp | null {
  const current = loadRecreioData();
  const date = getTodayLocalISO();
  const logId = `sudoku-${input.mode}-${input.puzzleId}-${date}`;
  const exists = current.sudokuLogs.some((l) => l.id === logId);

  const entry: SudokuLogEntry = {
    id: logId,
    mode: input.mode,
    difficulty: input.difficulty,
    date,
    completedAt: new Date().toISOString(),
    elapsedSec: input.elapsedSec,
  };

  const updated: RecreioStoreData = {
    ...current,
    sudokuLogs: exists
      ? current.sudokuLogs
      : [entry, ...current.sudokuLogs].slice(0, MAX_SUDOKU_LOGS),
  };

  const { next, awarded } = grantStampIfNew(
    updated,
    {
      dedupeKey: `sudoku:${logId}`,
      category: 'Jogos',
      kind: 'sudoku',
      title: input.mode === '9x9' ? 'Sudoku 9×9' : 'Sudoku Rápido',
      date,
      reason:
        input.mode === '9x9'
          ? `Caderno de Sudoku ${input.difficulty ?? ''} concluído`.replace(/\s+/g, ' ')
          : 'Sudoku rápido 4×4 concluído',
      detail: input.mode === '9x9' ? `Desafio #${input.puzzleId}` : 'Pausa leve do dia',
    },
    false
  );

  saveRecreioData(next);
  if (awarded) emitStampAwarded(awarded);
  return awarded;
}

/** Registra data de Tarot (local only, sem salvar pergunta!) e concede carimbo diário. */
export function recordTarotActivity(input: {
  kind: 'daily' | 'reading';
  cardName: string;
  date?: string;
}): MemoryStamp | null {
  const current = loadRecreioData();
  const date = input.date ?? getTodayLocalISO();
  const dates = current.tarotActivityDates.includes(date)
    ? current.tarotActivityDates
    : [date, ...current.tarotActivityDates].slice(0, 365);

  const updated: RecreioStoreData = {
    ...current,
    tarotActivityDates: dates,
  };

  const dedupeKey =
    input.kind === 'daily' ? `tarot-daily:${date}` : `tarot-reading:${date}`;

  const { next, awarded } = grantStampIfNew(
    updated,
    {
      dedupeKey,
      category: 'Tarot',
      kind: input.kind === 'daily' ? 'tarot-card' : 'tarot-moon',
      title: input.kind === 'daily' ? 'Carta do Dia' : 'Consulta de Tarot',
      date,
      reason:
        input.kind === 'daily'
          ? 'Carta do Dia revelada'
          : 'Leitura feita na Máquina de Tarot',
      detail: input.cardName,
    },
    false
  );

  saveRecreioData(next);
  if (awarded) emitStampAwarded(awarded);
  return awarded;
}

/** Registra data de conclusão de tarefa (usada na constelação e sem duplicar carimbo). */
export function recordTaskCompleted(
  taskId: string,
  title: string,
  priority: 'Alta' | 'Média' | 'Baixa',
  date = getTodayLocalISO()
): void {
  const current = loadRecreioData();
  const nextDates = { ...current.taskCompletionDates, [taskId]: date };
  let updated: RecreioStoreData = { ...current, taskCompletionDates: nextDates };

  if (priority === 'Alta') {
    const res = grantStampIfNew(
      updated,
      {
        dedupeKey: `task:${taskId}`,
        category: 'Hábitos',
        kind: 'task',
        title: 'Bilhete Feito',
        date,
        reason: 'Tarefa importante concluída',
        detail: title,
      },
      false
    );
    updated = res.next;
    saveRecreioData(updated);
    if (res.awarded) emitStampAwarded(res.awarded);
    return;
  }

  saveRecreioData(updated);
}

/** Registra progresso em Entretenimento (livro/série/filme) com data real. */
export function recordMediaActivity(mediaId: string, title: string, date = getTodayLocalISO()): void {
  const current = loadRecreioData();
  const existsToday = current.mediaActivityLogs.some(
    (l) => l.mediaId === mediaId && l.date === date
  );
  if (existsToday) return;
  const entry: MediaActivityLog = { date, title, mediaId };
  saveRecreioData({
    ...current,
    mediaActivityLogs: [entry, ...current.mediaActivityLogs].slice(0, MAX_MEDIA_LOGS),
  });
}

/** Lê se existe Carta do Dia revelada para uma data específica (somente localStorage). */
export function getDailyTarotRecordForDate(dateISO: string): {
  cardId: string;
  orientation: 'normal' | 'invertida';
} | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DAILY_TAROT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      date?: string;
      cardId?: string;
      orientation?: 'normal' | 'invertida';
    };
    if (
      parsed.date === dateISO &&
      typeof parsed.cardId === 'string' &&
      (parsed.orientation === 'normal' || parsed.orientation === 'invertida')
    ) {
      return { cardId: parsed.cardId, orientation: parsed.orientation };
    }
    return null;
  } catch {
    return null;
  }
}

/** Verifica se houve leitura de Tarot na data informada (somente local). */
export function hasTarotOnDate(dateISO: string, recreio: RecreioStoreData): boolean {
  if (getDailyTarotRecordForDate(dateISO)) return true;
  if (recreio.tarotActivityDates.includes(dateISO)) return true;
  const history = loadTarotHistory();
  return history.some((h) => localISODate(new Date(h.createdAt)) === dateISO);
}

/** Constrói o resumo real de memórias e registros de um dia específico. */
export function getDayMemorySummary(
  dateISO: string,
  state: LifeOSState,
  recreio: RecreioStoreData,
  tarotHistoryCache?: ReturnType<typeof loadTarotHistory>
): DayMemorySummary {
  const activities: string[] = [];

  const habitsDone = state.habits.filter((h) => h.completedDates.includes(dateISO));
  if (habitsDone.length > 0) {
    activities.push(
      habitsDone.length === 1
        ? `1 hábito concluído (${habitsDone[0].label})`
        : `${habitsDone.length} hábitos concluídos`
    );
  }

  const completedTasks = state.tasks.filter((t) => {
    if (!t.completed) return false;
    const loggedDate = recreio.taskCompletionDates[t.id];
    if (loggedDate) return loggedDate.slice(0, 10) === dateISO;
    return (t.createdAt ?? '').slice(0, 10) === dateISO;
  });
  if (completedTasks.length > 0) {
    activities.push(
      completedTasks.length === 1
        ? `Tarefa concluída: ${completedTasks[0].title}`
        : `${completedTasks.length} tarefas concluídas`
    );
  }

  const journalItems = state.journal.filter((j) => j.date === dateISO);
  if (journalItems.length > 0) {
    activities.push(
      journalItems.length === 1
        ? `Diário: ${journalItems[0].title || 'Nova página'}`
        : `${journalItems.length} páginas no Diário`
    );
  }

  if (getDailyTarotRecordForDate(dateISO)) {
    activities.push('Carta do Dia revelada');
  }

  const tarotHistory = tarotHistoryCache ?? loadTarotHistory();
  const tarotHistoryToday = tarotHistory.filter(
    (h) => localISODate(new Date(h.createdAt)) === dateISO
  );
  if (tarotHistoryToday.length > 0) {
    activities.push(
      tarotHistoryToday.length === 1
        ? `Tarot: ${tarotHistoryToday[0].cardName}`
        : `${tarotHistoryToday.length} leituras de Tarot`
    );
  } else if (
    recreio.tarotActivityDates.includes(dateISO) &&
    !getDailyTarotRecordForDate(dateISO)
  ) {
    activities.push('Leitura de Tarot realizada');
  }

  const sudokuDay = recreio.sudokuLogs.filter((l) => l.date === dateISO);
  if (sudokuDay.length > 0) {
    activities.push(
      sudokuDay.length === 1
        ? `Sudoku ${sudokuDay[0].mode === '9x9' ? '9×9' : 'rápido'} concluído`
        : `${sudokuDay.length} Sudokus concluídos`
    );
  }

  const wsDay = recreio.wordSearchHistory.filter((w) => w.date === dateISO);
  if (wsDay.length > 0) {
    activities.push(
      wsDay.length === 1
        ? `Caça-palavras de ${wsDay[0].themeLabel}`
        : `${wsDay.length} caça-palavras concluídos`
    );
  }

  const mediaTitles = new Set<string>();
  state.media.forEach((m) => {
    (m.comments ?? []).forEach((c) => {
      if (c.date === dateISO) mediaTitles.add(m.title);
    });
  });
  recreio.mediaActivityLogs.forEach((l) => {
    if (l.date === dateISO) mediaTitles.add(l.title);
  });
  if (mediaTitles.size > 0) {
    const first = Array.from(mediaTitles)[0];
    activities.push(
      mediaTitles.size === 1
        ? `Progresso em ${first}`
        : `Progresso em ${mediaTitles.size} obras`
    );
  }

  const studyDay = (state.studySessions ?? []).filter(
    (s) => s.date === dateISO && s.completed
  );
  if (studyDay.length > 0) {
    activities.push(
      studyDay.length === 1
        ? `Estudo: ${studyDay[0].subject}`
        : `${studyDay.length} sessões de estudo`
    );
  }

  const workoutDay = state.workouts.filter((w) => w.date === dateISO && w.completed);
  if (workoutDay.length > 0) {
    activities.push(
      workoutDay.length === 1
        ? `Treino: ${workoutDay[0].name}`
        : `${workoutDay.length} treinos concluídos`
    );
  }

  const stamps = recreio.stamps.filter((s) => s.date === dateISO);

  return {
    date: dateISO,
    activities,
    stamps,
    hasActivity: activities.length > 0 || stamps.length > 0,
  };
}

/** Conta quantos dias do mês (YYYY, monthIndex 0..11) possuem estrela acesa. */
export function getLitDaysInMonth(
  year: number,
  monthIndex: number,
  state: LifeOSState,
  recreio: RecreioStoreData
): Set<string> {
  const days = getDaysInMonth(year, monthIndex);
  const lit = new Set<string>();
  const tarotHistoryCache = loadTarotHistory();
  for (let d = 1; d <= days; d++) {
    const dateISO = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const summary = getDayMemorySummary(dateISO, state, recreio, tarotHistoryCache);
    if (summary.hasActivity) {
      lit.add(dateISO);
    }
  }
  return lit;
}

/**
 * Sincroniza automaticamente carimbos elegíveis com base em registros reais
 * já existentes (sem duplicar, sem spam e sem enviar nada para fora).
 */
export function reconcileStampsFromState(
  state: LifeOSState,
  todayISO: string,
  emitNew = true
): RecreioStoreData {
  let data = loadRecreioData();
  const awardedList: MemoryStamp[] = [];

  const maybeGrant = (input: Parameters<typeof grantStampIfNew>[1]) => {
    const res = grantStampIfNew(data, input, false);
    if (res.awarded) {
      data = res.next;
      awardedList.push(res.awarded);
    }
  };

  // 1. Diário (máximo 1 carimbo por dia)
  const seenJournalDates = new Set<string>();
  for (const entry of state.journal) {
    if (!entry.date || seenJournalDates.has(entry.date)) continue;
    seenJournalDates.add(entry.date);
    maybeGrant({
      dedupeKey: `journal:${entry.date}`,
      category: 'Diário',
      kind: 'journal',
      title: 'Página Escrita',
      date: entry.date,
      reason: 'Registro feito no Diário',
      detail: entry.title || undefined,
    });
  }

  // 2. Todos os hábitos do dia concluídos (somente hoje, evita avalanche histórica)
  if (state.habits.length > 0 && state.habits.every((h) => h.completedDates.includes(todayISO))) {
    maybeGrant({
      dedupeKey: `habits-all:${todayISO}`,
      category: 'Hábitos',
      kind: 'habits',
      title: 'Dia Cuidado',
      date: todayISO,
      reason: 'Todos os hábitos do dia concluídos',
      detail: `${state.habits.length} hábitos`,
    });
  }

  // 3. Tarefa importante (Alta) concluída — único por task.id
  for (const task of state.tasks) {
    if (task.completed && task.priority === 'Alta') {
      const completionDate = (
        data.taskCompletionDates[task.id] ??
        task.createdAt ??
        todayISO
      ).slice(0, 10);
      maybeGrant({
        dedupeKey: `task:${task.id}`,
        category: 'Hábitos',
        kind: 'task',
        title: 'Bilhete Feito',
        date: completionDate,
        reason: 'Tarefa importante concluída',
        detail: task.title,
      });
    }
  }

  // 4. Obras finalizadas em Entretenimento — único por media.id
  for (const item of state.media) {
    if (item.status === 'Finalizado' || item.status === 'Concluído') {
      maybeGrant({
        dedupeKey: `media-done:${item.id}`,
        category: 'Entretenimento',
        kind: 'book',
        title: item.type === 'Livro' ? 'Livro Lido' : item.type === 'Filme' ? 'Filme Visto' : 'Série Concluída',
        date: todayISO,
        reason: `${item.type} finalizado em Entretenimento`,
        detail: item.title,
      });
    }
  }

  // 5. Sessões de estudo concluídas (máximo 1 carimbo por dia)
  const seenStudyDates = new Set<string>();
  for (const session of state.studySessions ?? []) {
    if (!session.completed || !session.date || seenStudyDates.has(session.date)) continue;
    seenStudyDates.add(session.date);
    maybeGrant({
      dedupeKey: `study:${session.date}`,
      category: 'Estudos',
      kind: 'study',
      title: 'Luminária Acesa',
      date: session.date,
      reason: 'Sessão de estudo registrada',
      detail: session.subject,
    });
  }

  // 6. Treinos concluídos (máximo 1 carimbo por dia)
  const seenWorkoutDates = new Set<string>();
  for (const workout of state.workouts) {
    if (!workout.completed || !workout.date || seenWorkoutDates.has(workout.date)) continue;
    seenWorkoutDates.add(workout.date);
    maybeGrant({
      dedupeKey: `workout:${workout.date}`,
      category: 'Hábitos',
      kind: 'workout',
      title: 'Corpo em Movimento',
      date: workout.date,
      reason: 'Treino concluído',
      detail: workout.name,
    });
  }

  // 7. Carta do Dia revelada hoje (somente localStorage)
  const dailyTarot = getDailyTarotRecordForDate(todayISO);
  if (dailyTarot) {
    maybeGrant({
      dedupeKey: `tarot-daily:${todayISO}`,
      category: 'Tarot',
      kind: 'tarot-card',
      title: 'Carta do Dia',
      date: todayISO,
      reason: 'Carta do Dia revelada',
    });
  }

  // 8. Marcos da Constelação do Mês atual (7, 15, 25 dias com estrela acesa)
  const [yStr, mStr] = todayISO.split('-');
  const year = Number(yStr);
  const monthIndex = Number(mStr) - 1;
  if (!Number.isNaN(year) && !Number.isNaN(monthIndex)) {
    const litCount = getLitDaysInMonth(year, monthIndex, state, data).size;
    const monthKey = getMonthKey(year, monthIndex);
    const milestones: Array<{ count: number; title: string; kind: StampArtKind; reason: string }> = [
      { count: 7, title: '7 Estrelas', kind: 'constellation-7', reason: 'Marco de 7 dias na Constelação do Mês' },
      { count: 15, title: '15 Estrelas', kind: 'constellation-15', reason: 'Marco de 15 dias na Constelação do Mês' },
      { count: 25, title: '25 Estrelas', kind: 'constellation-25', reason: 'Marco de 25 dias na Constelação do Mês' },
    ];
    for (const ms of milestones) {
      if (litCount >= ms.count) {
        maybeGrant({
          dedupeKey: `constellation:${monthKey}:${ms.count}`,
          category: 'Constelação',
          kind: ms.kind,
          title: ms.title,
          date: todayISO,
          reason: ms.reason,
          detail: monthKey,
        });
      }
    }
  }

  if (awardedList.length > 0) {
    saveRecreioData(data);
    // Mostra apenas o carimbo mais recente para não inundar a tela
    if (emitNew) {
      emitStampAwarded(awardedList[0]);
    }
  }

  return data;
}

/** Exporta backup do Recreio (exclui qualquer conteúdo privado de Tarot). */
export function exportRecreioBackupData(): RecreioStoreData {
  return loadRecreioData();
}

/** Restaura backup do Recreio de forma segura e não-destrutiva. */
export function importRecreioBackupData(raw: unknown): void {
  if (!raw || typeof raw !== 'object') return;
  const parsed = raw as Partial<RecreioStoreData>;
  const current = loadRecreioData();

  const mergedStampMap = new Map<string, MemoryStamp>();
  for (const s of [...current.stamps, ...(Array.isArray(parsed.stamps) ? parsed.stamps : [])]) {
    if (s && typeof s.dedupeKey === 'string') {
      mergedStampMap.set(s.dedupeKey, s);
    }
  }

  const mergedWsMap = new Map<string, WordSearchHistoryEntry>();
  for (const item of [
    ...current.wordSearchHistory,
    ...(Array.isArray(parsed.wordSearchHistory) ? parsed.wordSearchHistory : []),
  ]) {
    if (item && typeof item.id === 'string') mergedWsMap.set(item.id, item);
  }

  const mergedSudokuMap = new Map<string, SudokuLogEntry>();
  for (const item of [
    ...current.sudokuLogs,
    ...(Array.isArray(parsed.sudokuLogs) ? parsed.sudokuLogs : []),
  ]) {
    if (item && typeof item.id === 'string') mergedSudokuMap.set(item.id, item);
  }

  const mergedMediaMap = new Map<string, MediaActivityLog>();
  for (const item of [
    ...current.mediaActivityLogs,
    ...(Array.isArray(parsed.mediaActivityLogs) ? parsed.mediaActivityLogs : []),
  ]) {
    if (item && typeof item.mediaId === 'string' && typeof item.date === 'string') {
      mergedMediaMap.set(`${item.mediaId}:${item.date}`, item);
    }
  }

  const next: RecreioStoreData = {
    stamps: Array.from(mergedStampMap.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    ),
    wordSearchCurrent:
      parsed.wordSearchCurrent && typeof parsed.wordSearchCurrent === 'object'
        ? parsed.wordSearchCurrent
        : current.wordSearchCurrent,
    wordSearchHistory: Array.from(mergedWsMap.values())
      .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
      .slice(0, MAX_WS_HISTORY),
    sudokuLogs: Array.from(mergedSudokuMap.values())
      .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
      .slice(0, MAX_SUDOKU_LOGS),
    tarotActivityDates: Array.isArray(parsed.tarotActivityDates)
      ? Array.from(new Set([...current.tarotActivityDates, ...parsed.tarotActivityDates]))
      : current.tarotActivityDates,
    taskCompletionDates: {
      ...current.taskCompletionDates,
      ...(parsed.taskCompletionDates && typeof parsed.taskCompletionDates === 'object'
        ? parsed.taskCompletionDates
        : {}),
    },
    mediaActivityLogs: Array.from(mergedMediaMap.values()).slice(0, MAX_MEDIA_LOGS),
  };

  saveRecreioData(next);
}

export function formatShortDatePT(dateISO: string): string {
  const parts = dateISO.split('-');
  if (parts.length !== 3) return dateISO;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}
