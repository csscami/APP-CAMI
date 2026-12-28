/**
 * Motor real de Sudoku 9×9 e 4×4 (geração aleatória válida, verificação
 * de conflitos, dicas e persistência local em localStorage).
 */

export type SudokuDifficulty = 'Fácil' | 'Médio' | 'Difícil';

export interface Sudoku9Puzzle {
  id: number;
  difficulty: SudokuDifficulty;
  clues: number[][]; // 9x9 (0 = vazio)
  solution: number[][]; // 9x9 completo
}

export interface Sudoku9SavedState {
  puzzle: Sudoku9Puzzle;
  board: number[][];
  notes: number[][][]; // 9x9 -> lista de anotações (1..9)
  elapsedSec: number;
  mistakes: number;
  hintsUsed: number;
  completed: boolean;
}

export interface SudokuStats {
  solvedTotal: number;
  bestTimes: Partial<Record<SudokuDifficulty, number>>;
  lastPuzzleNumber: number;
}

export interface Sudoku4Puzzle {
  id: number;
  clues: number[][]; // 4x4 (0 = vazio)
  solution: number[][]; // 4x4 completo
}

export interface Sudoku4SavedState {
  puzzle: Sudoku4Puzzle;
  board: number[][];
  completed: boolean;
  solvedCount: number;
}

export const SUDOKU_9_STORAGE_KEY = 'cami_sudoku_9x9_v1';
export const SUDOKU_STATS_STORAGE_KEY = 'cami_sudoku_stats_v1';
export const SUDOKU_4_STORAGE_KEY = 'cami_sudoku_4x4_quick_v1';

const DIFFICULTY_CLUES: Record<SudokuDifficulty, number> = {
  Fácil: 40,
  Médio: 32,
  Difícil: 26,
};

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function cloneGrid(grid: number[][]): number[][] {
  return grid.map((row) => [...row]);
}

function isSafe(
  grid: number[][],
  row: number,
  col: number,
  num: number,
  size: number,
  boxSize: number
): boolean {
  for (let i = 0; i < size; i++) {
    if (grid[row][i] === num || grid[i][col] === num) return false;
  }
  const br = Math.floor(row / boxSize) * boxSize;
  const bc = Math.floor(col / boxSize) * boxSize;
  for (let r = br; r < br + boxSize; r++) {
    for (let c = bc; c < bc + boxSize; c++) {
      if (grid[r][c] === num) return false;
    }
  }
  return true;
}

function fillBoard(
  grid: number[][],
  size: number,
  boxSize: number
): boolean {
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === 0) {
        const nums = shuffle(Array.from({ length: size }, (_, i) => i + 1));
        for (const n of nums) {
          if (isSafe(grid, r, c, n, size, boxSize)) {
            grid[r][c] = n;
            if (fillBoard(grid, size, boxSize)) return true;
            grid[r][c] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

/** Conta até `limit` soluções para garantir unicidade do tabuleiro gerado. */
function countSolutions(
  grid: number[][],
  size: number,
  boxSize: number,
  limit = 2
): number {
  let count = 0;

  const solve = (): boolean => {
    let bestR = -1;
    let bestC = -1;
    let bestCandidates: number[] = [];

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (grid[r][c] !== 0) continue;
        const candidates: number[] = [];
        for (let n = 1; n <= size; n++) {
          if (isSafe(grid, r, c, n, size, boxSize)) candidates.push(n);
        }
        if (candidates.length === 0) return false;
        if (bestR === -1 || candidates.length < bestCandidates.length) {
          bestR = r;
          bestC = c;
          bestCandidates = candidates;
          if (candidates.length === 1) break;
        }
      }
      if (bestR !== -1 && bestCandidates.length === 1) break;
    }

    if (bestR === -1) {
      count += 1;
      return count >= limit;
    }

    for (const n of bestCandidates) {
      grid[bestR][bestC] = n;
      if (solve()) {
        grid[bestR][bestC] = 0;
        return true;
      }
      grid[bestR][bestC] = 0;
    }
    return false;
  };

  solve();
  return count;
}

export function generateSudoku9Puzzle(
  difficulty: SudokuDifficulty,
  puzzleNumber: number
): Sudoku9Puzzle {
  const solution = Array.from({ length: 9 }, () => Array(9).fill(0));
  fillBoard(solution, 9, 3);

  const clues = cloneGrid(solution);
  const targetClues = DIFFICULTY_CLUES[difficulty];
  const positions = shuffle(
    Array.from({ length: 81 }, (_, i) => [Math.floor(i / 9), i % 9] as const)
  );

  let remaining = 81;
  for (const [r, c] of positions) {
    if (remaining <= targetClues) break;
    const backup = clues[r][c];
    clues[r][c] = 0;

    // Preserva solução única (especialmente agradável para raciocínio lógico limpo)
    const testGrid = cloneGrid(clues);
    if (countSolutions(testGrid, 9, 3, 2) !== 1) {
      clues[r][c] = backup;
    } else {
      remaining -= 1;
    }
  }

  return {
    id: puzzleNumber,
    difficulty,
    clues,
    solution,
  };
}

export function generateSudoku4Puzzle(puzzleNumber: number): Sudoku4Puzzle {
  const solution = Array.from({ length: 4 }, () => Array(4).fill(0));
  fillBoard(solution, 4, 2);

  const clues = cloneGrid(solution);
  const positions = shuffle(
    Array.from({ length: 16 }, (_, i) => [Math.floor(i / 4), i % 4] as const)
  );

  let remaining = 16;
  const targetClues = 7;
  for (const [r, c] of positions) {
    if (remaining <= targetClues) break;
    const backup = clues[r][c];
    clues[r][c] = 0;
    if (countSolutions(cloneGrid(clues), 4, 2, 2) !== 1) {
      clues[r][c] = backup;
    } else {
      remaining -= 1;
    }
  }

  return {
    id: puzzleNumber,
    clues,
    solution,
  };
}

export function createEmptyNotes9(): number[][][] {
  return Array.from({ length: 9 }, () =>
    Array.from({ length: 9 }, () => [] as number[])
  );
}

/** Retorna um Set de chaves "r-c" com conflitos de linha, coluna ou quadrante. */
export function getConflicts(
  board: number[][],
  size: number,
  boxSize: number
): Set<string> {
  const conflicts = new Set<string>();

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const val = board[r][c];
      if (val === 0) continue;

      for (let i = 0; i < size; i++) {
        if (i !== c && board[r][i] === val) {
          conflicts.add(`${r}-${c}`);
          conflicts.add(`${r}-${i}`);
        }
        if (i !== r && board[i][c] === val) {
          conflicts.add(`${r}-${c}`);
          conflicts.add(`${i}-${c}`);
        }
      }

      const br = Math.floor(r / boxSize) * boxSize;
      const bc = Math.floor(c / boxSize) * boxSize;
      for (let rr = br; rr < br + boxSize; rr++) {
        for (let cc = bc; cc < bc + boxSize; cc++) {
          if ((rr !== r || cc !== c) && board[rr][cc] === val) {
            conflicts.add(`${r}-${c}`);
            conflicts.add(`${rr}-${cc}`);
          }
        }
      }
    }
  }

  return conflicts;
}

export function isBoardSolved(board: number[][], solution: number[][]): boolean {
  for (let r = 0; r < solution.length; r++) {
    for (let c = 0; c < solution[r].length; c++) {
      if (board[r][c] !== solution[r][c]) return false;
    }
  }
  return true;
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function loadSudokuStats(): SudokuStats {
  const fallback: SudokuStats = {
    solvedTotal: 0,
    bestTimes: {},
    lastPuzzleNumber: 0,
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(SUDOKU_STATS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SudokuStats>;
    return {
      solvedTotal: typeof parsed.solvedTotal === 'number' ? parsed.solvedTotal : 0,
      bestTimes: parsed.bestTimes && typeof parsed.bestTimes === 'object' ? parsed.bestTimes : {},
      lastPuzzleNumber:
        typeof parsed.lastPuzzleNumber === 'number' ? parsed.lastPuzzleNumber : 0,
    };
  } catch {
    return fallback;
  }
}

export function saveSudokuStats(stats: SudokuStats): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SUDOKU_STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignora silenciosamente
  }
}

export function loadSudoku9State(): Sudoku9SavedState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SUDOKU_9_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Sudoku9SavedState;
    if (
      parsed?.puzzle?.clues?.length === 9 &&
      parsed?.puzzle?.solution?.length === 9 &&
      parsed?.board?.length === 9
    ) {
      return {
        ...parsed,
        notes:
          Array.isArray(parsed.notes) && parsed.notes.length === 9
            ? parsed.notes
            : createEmptyNotes9(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveSudoku9State(state: Sudoku9SavedState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SUDOKU_9_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignora silenciosamente
  }
}

export function loadSudoku4State(): Sudoku4SavedState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SUDOKU_4_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Sudoku4SavedState;
    if (
      parsed?.puzzle?.clues?.length === 4 &&
      parsed?.puzzle?.solution?.length === 4 &&
      parsed?.board?.length === 4
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveSudoku4State(state: Sudoku4SavedState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SUDOKU_4_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignora silenciosamente
  }
}
