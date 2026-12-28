import { getWordSearchTheme } from '../data/wordSearchThemes';
import {
  GridCoord,
  PlacedWord,
  WordSearchDifficulty,
  WordSearchGameState,
  WordSearchThemeId,
} from '../types/recreio';

export const DIFFICULTY_CONFIG: Record<
  WordSearchDifficulty,
  { size: number; wordCount: number; allowReverse: boolean; allowDiagonal: boolean; label: string }
> = {
  Leve: { size: 8, wordCount: 6, allowReverse: false, allowDiagonal: true, label: '8×8 · 6 palavras' },
  Médio: { size: 10, wordCount: 8, allowReverse: true, allowDiagonal: true, label: '10×10 · 8 palavras' },
  Desafio: { size: 12, wordCount: 10, allowReverse: true, allowDiagonal: true, label: '12×12 · 10 palavras' },
};

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVXZ';
const WEIGHTED_FILL = 'AAEIIOOUUBCDFGLMNPRSTVAEIOURSLN';

export function normalizeWord(word: string): string {
  return word
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z]/g, '')
    .toUpperCase();
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getDirections(config: { allowReverse: boolean; allowDiagonal: boolean }): Array<[number, number]> {
  const dirs: Array<[number, number]> = [
    [0, 1], // direita
    [1, 0], // baixo
  ];
  if (config.allowDiagonal) {
    dirs.push([1, 1], [-1, 1]); // diagonais para direita
  }
  if (config.allowReverse) {
    dirs.push([0, -1], [-1, 0]);
    if (config.allowDiagonal) {
      dirs.push([-1, -1], [1, -1]);
    }
  }
  return dirs;
}

function verifyWordInGrid(grid: string[][], word: PlacedWord): boolean {
  if (word.cells.length !== word.normalized.length) return false;
  for (let i = 0; i < word.cells.length; i++) {
    const { row, col } = word.cells[i];
    if (
      row < 0 ||
      col < 0 ||
      row >= grid.length ||
      col >= grid[0].length ||
      grid[row][col] !== word.normalized[i]
    ) {
      return false;
    }
  }
  return true;
}

function tryBuildGrid(
  candidates: Array<{ display: string; normalized: string }>,
  size: number,
  dirs: Array<[number, number]>
): { grid: string[][]; placed: PlacedWord[] } | null {
  const grid: string[][] = Array.from({ length: size }, () => Array(size).fill(''));
  const placed: PlacedWord[] = [];

  // Palavras mais longas primeiro aumentam muito a taxa de encaixe
  const ordered = [...candidates].sort((a, b) => b.normalized.length - a.normalized.length);

  for (let wIdx = 0; wIdx < ordered.length; wIdx++) {
    const item = ordered[wIdx];
    const word = item.normalized;
    const positions: Array<{ r: number; c: number; dr: number; dc: number; overlap: number }> = [];

    for (const [dr, dc] of dirs) {
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const endR = r + dr * (word.length - 1);
          const endC = c + dc * (word.length - 1);
          if (endR < 0 || endR >= size || endC < 0 || endC >= size) continue;

          let fits = true;
          let overlap = 0;
          for (let i = 0; i < word.length; i++) {
            const rr = r + dr * i;
            const cc = c + dc * i;
            const existing = grid[rr][cc];
            if (existing !== '' && existing !== word[i]) {
              fits = false;
              break;
            }
            if (existing === word[i]) overlap += 1;
          }
          if (fits) {
            positions.push({ r, c, dr, dc, overlap });
          }
        }
      }
    }

    if (positions.length === 0) return null;

    // Embaralha e prefere posições com algum cruzamento suave, mantendo variedade
    const shuffled = shuffle(positions);
    shuffled.sort((a, b) => (b.overlap > 0 ? 1 : 0) - (a.overlap > 0 ? 1 : 0));
    const pool = shuffled.slice(0, Math.min(8, shuffled.length));
    const chosen = pool[Math.floor(Math.random() * pool.length)];

    const cells: GridCoord[] = [];
    for (let i = 0; i < word.length; i++) {
      const rr = chosen.r + chosen.dr * i;
      const cc = chosen.c + chosen.dc * i;
      grid[rr][cc] = word[i];
      cells.push({ row: rr, col: cc });
    }

    placed.push({
      id: `w-${wIdx}-${word}`,
      display: item.display,
      normalized: word,
      start: cells[0],
      end: cells[cells.length - 1],
      cells,
      found: false,
      foundColorIndex: wIdx % 6,
    });
  }

  // Preenche espaços vazios com letras suaves
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === '') {
        const source = Math.random() < 0.68 ? WEIGHTED_FILL : ALPHABET;
        grid[r][c] = source[Math.floor(Math.random() * source.length)];
      }
    }
  }

  // Garante 100% de validade das palavras escondidas
  if (!placed.every((w) => verifyWordInGrid(grid, w))) {
    return null;
  }

  // Reordena a lista exibida de forma aleatória agradável
  return {
    grid,
    placed: placed.sort((a, b) => a.display.localeCompare(b.display, 'pt-BR')),
  };
}

export function generateWordSearchGame(
  themeId: WordSearchThemeId,
  difficulty: WordSearchDifficulty,
  timerEnabled = false,
  previousWords: string[] = []
): WordSearchGameState {
  const theme = getWordSearchTheme(themeId);
  const config = DIFFICULTY_CONFIG[difficulty];
  const dirs = getDirections(config);

  // Filtra palavras que cabem confortavelmente no tamanho da grade
  const eligible = theme.words
    .map((display) => ({ display, normalized: normalizeWord(display) }))
    .filter((w) => w.normalized.length >= 3 && w.normalized.length <= config.size);

  // Evita repetir sempre as mesmas palavras do jogo anterior
  const prevSet = new Set(previousWords.map(normalizeWord));
  const fresh = shuffle(eligible.filter((w) => !prevSet.has(w.normalized)));
  const recycled = shuffle(eligible.filter((w) => prevSet.has(w.normalized)));
  const orderedPool = [...fresh, ...recycled];

  let built: { grid: string[][]; placed: PlacedWord[] } | null = null;

  for (let attempt = 0; attempt < 30; attempt++) {
    // Tenta conjuntos variados; nas tentativas finais inclui palavras mais curtas
    const basePool =
      attempt < 15
        ? orderedPool
        : [...orderedPool].sort((a, b) => a.normalized.length - b.normalized.length);

    const selected: Array<{ display: string; normalized: string }> = [];
    const usedNorm = new Set<string>();
    const pickPool = attempt < 15 ? shuffle(basePool.slice(0, Math.max(config.wordCount + 5, 12))) : basePool;

    for (const item of pickPool) {
      if (usedNorm.has(item.normalized)) continue;
      selected.push(item);
      usedNorm.add(item.normalized);
      if (selected.length === config.wordCount) break;
    }

    built = tryBuildGrid(selected, config.size, dirs);
    if (built) break;
  }

  // Fallback ultra seguro apenas com palavras curtas e 4 direções
  if (!built) {
    const safeSelection = [...eligible]
      .sort((a, b) => a.normalized.length - b.normalized.length)
      .slice(0, Math.min(config.wordCount, eligible.length));
    const fallbackGrid = tryBuildGrid(safeSelection, config.size, [
      [0, 1],
      [1, 0],
    ]);
    if (fallbackGrid) {
      built = fallbackGrid;
    } else {
      throw new Error('Não foi possível gerar a grade de caça-palavras.');
    }
  }

  const now = new Date().toISOString();
  return {
    id: `ws-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    themeId: theme.id,
    themeLabel: theme.label,
    difficulty,
    size: config.size,
    grid: built.grid,
    words: built.placed,
    startedAt: now,
    elapsedSec: 0,
    timerEnabled,
    completed: false,
    hintsUsed: 0,
    hintCell: null,
  };
}

/** Retorna as células de uma linha reta (H, V ou diagonal 45°) entre `start` e `end`. */
export function getLineCells(start: GridCoord, end: GridCoord): GridCoord[] | null {
  const dr = end.row - start.row;
  const dc = end.col - start.col;
  if (dr === 0 && dc === 0) return [start];

  const absR = Math.abs(dr);
  const absC = Math.abs(dc);

  // Precisa ser horizontal, vertical ou diagonal exata
  if (dr !== 0 && dc !== 0 && absR !== absC) return null;

  const steps = Math.max(absR, absC);
  const stepR = dr === 0 ? 0 : dr / absR;
  const stepC = dc === 0 ? 0 : dc / absC;

  const cells: GridCoord[] = [];
  for (let i = 0; i <= steps; i++) {
    cells.push({ row: start.row + stepR * i, col: start.col + stepC * i });
  }
  return cells;
}

export function matchWordByCells(words: PlacedWord[], cells: GridCoord[]): PlacedWord | null {
  if (cells.length < 2) return null;
  const forwardKey = cells.map((c) => `${c.row},${c.col}`).join('|');
  const reverseKey = [...cells].reverse().map((c) => `${c.row},${c.col}`).join('|');

  for (const word of words) {
    if (word.found) continue;
    const wordKey = word.cells.map((c) => `${c.row},${c.col}`).join('|');
    if (wordKey === forwardKey || wordKey === reverseKey) {
      return word;
    }
  }
  return null;
}

export function formatElapsedTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
