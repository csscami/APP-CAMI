export type RecreioSection = 'hub' | 'mesinha' | 'caca-palavras';

export type StampCategory =
  | 'Jogos'
  | 'Tarot'
  | 'Diário'
  | 'Hábitos'
  | 'Estudos'
  | 'Entretenimento'
  | 'Constelação';

export const STAMP_CATEGORIES: StampCategory[] = [
  'Jogos',
  'Tarot',
  'Diário',
  'Hábitos',
  'Estudos',
  'Entretenimento',
  'Constelação',
];

export type StampArtKind =
  | 'wordsearch'
  | 'sudoku'
  | 'tarot-card'
  | 'tarot-moon'
  | 'journal'
  | 'habits'
  | 'task'
  | 'book'
  | 'study'
  | 'workout'
  | 'constellation-7'
  | 'constellation-15'
  | 'constellation-25';

export interface MemoryStamp {
  id: string;
  dedupeKey: string;
  category: StampCategory;
  kind: StampArtKind;
  title: string;
  date: string; // YYYY-MM-DD
  createdAt: string; // ISO
  reason: string;
  detail?: string;
}

export type WordSearchThemeId =
  | 'tarot-misterio'
  | 'papelaria'
  | 'autocuidado'
  | 'brasilia'
  | 'livros-cinema'
  | 'romantic-avant-garde'
  | 'casa-aconchegante'
  | 'natureza-ceu';

export type WordSearchDifficulty = 'Leve' | 'Médio' | 'Desafio';

export interface GridCoord {
  row: number;
  col: number;
}

export interface PlacedWord {
  id: string;
  display: string; // Palavra acentuada exibida na lista
  normalized: string; // Apenas A-Z na grade
  start: GridCoord;
  end: GridCoord;
  cells: GridCoord[];
  found: boolean;
  foundColorIndex: number;
}

export interface WordSearchGameState {
  id: string;
  themeId: WordSearchThemeId;
  themeLabel: string;
  difficulty: WordSearchDifficulty;
  size: number;
  grid: string[][];
  words: PlacedWord[];
  startedAt: string; // ISO
  elapsedSec: number;
  timerEnabled: boolean;
  completed: boolean;
  completedAt?: string; // ISO
  hintsUsed: number;
  hintCell?: GridCoord | null;
}

export interface WordSearchHistoryEntry {
  id: string;
  themeId: WordSearchThemeId;
  themeLabel: string;
  difficulty: WordSearchDifficulty;
  wordsCount: number;
  date: string; // YYYY-MM-DD
  completedAt: string; // ISO
  elapsedSec: number | null;
}

export interface SudokuLogEntry {
  id: string;
  mode: '9x9' | '4x4';
  difficulty?: string;
  date: string; // YYYY-MM-DD
  completedAt: string; // ISO
  elapsedSec?: number;
}

export interface MediaActivityLog {
  date: string; // YYYY-MM-DD
  title: string;
  mediaId: string;
}

export interface RecreioStoreData {
  stamps: MemoryStamp[];
  wordSearchCurrent: WordSearchGameState | null;
  wordSearchHistory: WordSearchHistoryEntry[];
  sudokuLogs: SudokuLogEntry[];
  tarotActivityDates: string[]; // Apenas datas YYYY-MM-DD (nunca perguntas!)
  taskCompletionDates: Record<string, string>; // taskId -> YYYY-MM-DD
  mediaActivityLogs: MediaActivityLog[];
}

export interface DayMemorySummary {
  date: string; // YYYY-MM-DD
  activities: string[];
  stamps: MemoryStamp[];
  hasActivity: boolean;
}
