import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Eraser,
  Lightbulb,
  Pause,
  Pencil,
  Play,
  RefreshCw,
  Undo2,
} from 'lucide-react';
import {
  createEmptyNotes9,
  formatDuration,
  generateSudoku9Puzzle,
  getConflicts,
  isBoardSolved,
  loadSudoku9State,
  loadSudokuStats,
  saveSudoku9State,
  saveSudokuStats,
  Sudoku9Puzzle,
  SudokuDifficulty,
  SudokuStats,
} from '../../utils/sudokuEngine';
import { recordSudokuCompletion } from '../../utils/recreioStorage';
import {
  BotanicalLilyIllustration,
  CrossStitchBow,
  TinyFloralVignette,
} from '../sudoku/SudokuBotanicalArt';

type CellCoord = { r: number; c: number };

interface HistorySnapshot {
  board: number[][];
  notes: number[][][];
}

function cloneBoard(board: number[][]): number[][] {
  return board.map((row) => [...row]);
}

function cloneNotes(notes: number[][][]): number[][][] {
  return notes.map((row) => row.map((cell) => [...cell]));
}

export function SudokuView() {
  const initialStatsRef = useRef<SudokuStats | null>(null);
  if (initialStatsRef.current === null) {
    initialStatsRef.current = loadSudokuStats();
  }

  const initialSavedRef = useRef(loadSudoku9State());

  const [stats, setStats] = useState<SudokuStats>(initialStatsRef.current);
  const [puzzle, setPuzzle] = useState<Sudoku9Puzzle>(() => {
    if (initialSavedRef.current) return initialSavedRef.current.puzzle;
    const nextNum = Math.max(1, initialStatsRef.current!.lastPuzzleNumber + 1);
    return generateSudoku9Puzzle('Fácil', nextNum);
  });
  const [board, setBoard] = useState<number[][]>(() =>
    initialSavedRef.current
      ? cloneBoard(initialSavedRef.current.board)
      : cloneBoard(puzzle.clues)
  );
  const [notes, setNotes] = useState<number[][][]>(() =>
    initialSavedRef.current
      ? cloneNotes(initialSavedRef.current.notes)
      : createEmptyNotes9()
  );
  const [elapsedSec, setElapsedSec] = useState<number>(
    () => initialSavedRef.current?.elapsedSec ?? 0
  );
  const [mistakes, setMistakes] = useState<number>(
    () => initialSavedRef.current?.mistakes ?? 0
  );
  const [hintsUsed, setHintsUsed] = useState<number>(
    () => initialSavedRef.current?.hintsUsed ?? 0
  );
  const [completed, setCompleted] = useState<boolean>(
    () => initialSavedRef.current?.completed ?? false
  );

  const [selected, setSelected] = useState<CellCoord | null>(null);
  const [pencilMode, setPencilMode] = useState(false);
  const [paused, setPaused] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [history, setHistory] = useState<HistorySnapshot[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Salva progresso localmente a cada alteração
  useEffect(() => {
    saveSudoku9State({
      puzzle,
      board,
      notes,
      elapsedSec,
      mistakes,
      hintsUsed,
      completed,
    });
  }, [puzzle, board, notes, elapsedSec, mistakes, hintsUsed, completed]);

  // Timer discreto (pausa automaticamente ao concluir ou pausar)
  useEffect(() => {
    if (completed || paused) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [completed, paused]);

  useEffect(() => {
    if (!feedback) return;
    const id = window.setTimeout(() => setFeedback(null), 2600);
    return () => window.clearTimeout(id);
  }, [feedback]);

  const conflicts = useMemo(() => getConflicts(board, 9, 3), [board]);

  const digitCounts = useMemo(() => {
    const counts = Array(10).fill(0);
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const v = board[r][c];
        if (v >= 1 && v <= 9) counts[v] += 1;
      }
    }
    return counts;
  }, [board]);

  const handleNewGame = useCallback(
    (difficulty: SudokuDifficulty = puzzle.difficulty) => {
      const nextNum = Math.max(puzzle.id, stats.lastPuzzleNumber) + 1;
      const nextPuzzle = generateSudoku9Puzzle(difficulty, nextNum);
      const nextStats: SudokuStats = {
        ...stats,
        lastPuzzleNumber: nextNum,
      };
      setStats(nextStats);
      saveSudokuStats(nextStats);

      setPuzzle(nextPuzzle);
      setBoard(cloneBoard(nextPuzzle.clues));
      setNotes(createEmptyNotes9());
      setElapsedSec(0);
      setMistakes(0);
      setHintsUsed(0);
      setCompleted(false);
      setPaused(false);
      setShowErrors(false);
      setHistory([]);
      setSelected(null);
      setFeedback(`Novo Sudoku (${difficulty}) pronto.`);
    },
    [puzzle.difficulty, puzzle.id, stats]
  );

  const checkCompletion = useCallback(
    (nextBoard: number[][]) => {
      if (isBoardSolved(nextBoard, puzzle.solution)) {
        setCompleted(true);
        setPaused(false);
        setShowErrors(false);
        setStats((prev) => {
          const currentBest = prev.bestTimes[puzzle.difficulty];
          const updatedBest =
            currentBest === undefined || elapsedSec < currentBest
              ? elapsedSec
              : currentBest;
          const next: SudokuStats = {
            solvedTotal: prev.solvedTotal + 1,
            bestTimes: {
              ...prev.bestTimes,
              [puzzle.difficulty]: updatedBest,
            },
            lastPuzzleNumber: Math.max(prev.lastPuzzleNumber, puzzle.id),
          };
          saveSudokuStats(next);
          return next;
        });
        recordSudokuCompletion({
          mode: '9x9',
          puzzleId: puzzle.id,
          difficulty: puzzle.difficulty,
          elapsedSec,
        });
      }
    },
    [elapsedSec, puzzle.difficulty, puzzle.id, puzzle.solution]
  );

  const applyDigit = useCallback(
    (digit: number) => {
      if (completed || paused || !selected) return;
      const { r, c } = selected;
      if (puzzle.clues[r][c] !== 0) return;

      setHistory((prev) => [
        ...prev.slice(-39),
        { board: cloneBoard(board), notes: cloneNotes(notes) },
      ]);

      if (pencilMode) {
        const nextNotes = cloneNotes(notes);
        const cellNotes = nextNotes[r][c];
        const idx = cellNotes.indexOf(digit);
        if (idx >= 0) cellNotes.splice(idx, 1);
        else {
          cellNotes.push(digit);
          cellNotes.sort((a, b) => a - b);
        }
        setNotes(nextNotes);
        return;
      }

      const nextBoard = cloneBoard(board);
      const nextNotes = cloneNotes(notes);
      nextBoard[r][c] = digit;
      nextNotes[r][c] = [];

      // Limpa anotações iguais na mesma linha, coluna e bloco 3×3
      const br = Math.floor(r / 3) * 3;
      const bc = Math.floor(c / 3) * 3;
      for (let i = 0; i < 9; i++) {
        nextNotes[r][i] = nextNotes[r][i].filter((n) => n !== digit);
        nextNotes[i][c] = nextNotes[i][c].filter((n) => n !== digit);
      }
      for (let rr = br; rr < br + 3; rr++) {
        for (let cc = bc; cc < bc + 3; cc++) {
          nextNotes[rr][cc] = nextNotes[rr][cc].filter((n) => n !== digit);
        }
      }

      if (digit !== puzzle.solution[r][c]) {
        setMistakes((m) => m + 1);
      }

      setBoard(nextBoard);
      setNotes(nextNotes);
      checkCompletion(nextBoard);
    },
    [board, checkCompletion, completed, notes, paused, pencilMode, puzzle.clues, puzzle.solution, selected]
  );

  const handleErase = useCallback(() => {
    if (completed || paused || !selected) return;
    const { r, c } = selected;
    if (puzzle.clues[r][c] !== 0) return;
    if (board[r][c] === 0 && notes[r][c].length === 0) return;

    setHistory((prev) => [
      ...prev.slice(-39),
      { board: cloneBoard(board), notes: cloneNotes(notes) },
    ]);

    const nextBoard = cloneBoard(board);
    const nextNotes = cloneNotes(notes);
    nextBoard[r][c] = 0;
    nextNotes[r][c] = [];
    setBoard(nextBoard);
    setNotes(nextNotes);
  }, [board, completed, notes, paused, puzzle.clues, selected]);

  const handleUndo = useCallback(() => {
    if (completed || paused || history.length === 0) return;
    const previous = history[history.length - 1];
    setBoard(previous.board);
    setNotes(previous.notes);
    setHistory((prev) => prev.slice(0, -1));
  }, [completed, history, paused]);

  const handleHint = useCallback(() => {
    if (completed || paused) return;
    let target: CellCoord | null = null;

    if (
      selected &&
      puzzle.clues[selected.r][selected.c] === 0 &&
      board[selected.r][selected.c] !== puzzle.solution[selected.r][selected.c]
    ) {
      target = selected;
    } else {
      const empties: CellCoord[] = [];
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (board[r][c] !== puzzle.solution[r][c]) empties.push({ r, c });
        }
      }
      if (empties.length > 0) {
        target = empties[Math.floor(Math.random() * empties.length)];
      }
    }

    if (!target) return;
    setHistory((prev) => [
      ...prev.slice(-39),
      { board: cloneBoard(board), notes: cloneNotes(notes) },
    ]);

    const nextBoard = cloneBoard(board);
    const nextNotes = cloneNotes(notes);
    nextBoard[target.r][target.c] = puzzle.solution[target.r][target.c];
    nextNotes[target.r][target.c] = [];
    setBoard(nextBoard);
    setNotes(nextNotes);
    setSelected(target);
    setHintsUsed((h) => h + 1);
    setFeedback('Uma casa foi preenchida com cuidado.');
    checkCompletion(nextBoard);
  }, [board, checkCompletion, completed, notes, paused, puzzle.clues, puzzle.solution, selected]);

  const handleVerify = () => {
    if (completed) return;
    let wrongCount = 0;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] !== 0 && board[r][c] !== puzzle.solution[r][c]) {
          wrongCount += 1;
        }
      }
    }
    setShowErrors((prev) => !prev);
    if (wrongCount === 0 && conflicts.size === 0) {
      setFeedback('Tudo certo até aqui.');
    } else {
      setFeedback(`${wrongCount} número(s) fora da solução.`);
    }
  };

  // Navegação e digitação por teclado
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        applyDigit(Number(e.key));
        return;
      }
      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        e.preventDefault();
        handleErase();
        return;
      }
      if (e.key === 'n' || e.key === 'N') {
        setPencilMode((p) => !p);
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
        return;
      }
      if (!selected) return;
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelected({ r: (selected.r + 8) % 9, c: selected.c });
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelected({ r: (selected.r + 1) % 9, c: selected.c });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSelected({ r: selected.r, c: (selected.c + 8) % 9 });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelected({ r: selected.r, c: (selected.c + 1) % 9 });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [applyDigit, handleErase, handleUndo, selected]);

  const selectedValue = selected ? board[selected.r][selected.c] : 0;
  const pageLeft = puzzle.id * 2;
  const pageRight = puzzle.id * 2 + 1;

  return (
    <div className="tarot-zine-stage relative rounded-[28px] overflow-hidden border-2 border-[#241b1e]/80 text-[#231b1e] shadow-[6px_6px_0_rgba(36,27,30,0.08),0_20px_54px_rgba(92,56,68,0.14)] px-3 sm:px-7 py-7 sm:py-10">
      <div className="relative z-10 max-w-[1040px] mx-auto">
        {/* Cabeçalho delicado inspirado nas capas blush & ponto-cruz */}
        <header className="text-center mb-6 sm:mb-8">
          <div className="flex items-center justify-center gap-2 text-[#9d3a49] mb-1">
            <CrossStitchBow className="w-16 h-8 opacity-85" />
          </div>
          <h1 className="font-tarot-script text-[54px] sm:text-[66px] leading-[0.92] text-[#231b1e]">
            Sudoku
          </h1>
          <p className="mt-1.5 font-mono text-[10.5px] uppercase tracking-[0.22em] text-[#6d4c52]">
            VOL. I · {puzzle.difficulty} · ed. papel &amp; tinta
          </p>
        </header>

        {/* Livro aberto em duas páginas */}
        <div className="grid grid-cols-1 lg:grid-cols-2 rounded-[22px] overflow-hidden border-2 border-[#241b1e] shadow-[8px_8px_0_rgba(36,27,30,0.12),0_24px_52px_rgba(88,52,64,0.18)]">
          {/* =====================================================
           * PÁGINA ESQUERDA — TABULEIRO 9×9 (estilo livro clássico)
           * ===================================================== */}
          <section
            aria-label={`Sudoku número ${puzzle.id}`}
            className="tarot-parchment relative px-4 sm:px-8 pt-6 pb-5 flex flex-col justify-between lg:border-r lg:border-[#241b1e]/35"
          >
            {/* Sombra suave da lombada no desktop */}
            <div
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#241b1e]/[0.09] to-transparent"
            />

            <div>
              {/* Número do enigma + vinheta floral */}
              <div className="text-center mb-4">
                <p className="font-tarot-serif text-[34px] font-bold leading-none text-[#231b1e] tabular-nums">
                  {String(puzzle.id).padStart(2, '0')}
                </p>
                <TinyFloralVignette className="w-[78px] h-[22px] mx-auto mt-1" />
              </div>

              {/* Grade 9×9 com moldura dupla preta */}
              <div className="relative max-w-[430px] mx-auto p-[4px] border-2 border-[#241b1e] bg-[#f7f0e1]">
                <div className="border-[1.5px] border-[#241b1e] bg-[#faf4e7] relative">
                  {paused && !completed && (
                    <div className="absolute inset-0 z-20 bg-[#f7f0e1]/95 flex flex-col items-center justify-center gap-3 p-6 text-center">
                      <p className="font-tarot-serif italic text-2xl text-[#231b1e]">
                        Pausa para respirar
                      </p>
                      <button
                        type="button"
                        onClick={() => setPaused(false)}
                        className="tarot-button-physical px-5 py-2.5 rounded-xl bg-[#d99eb0] text-[#1e1518] font-mono text-xs font-bold uppercase tracking-[0.12em] inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        Retomar
                      </button>
                    </div>
                  )}

                  <div
                    role="grid"
                    aria-label="Grade de Sudoku 9 por 9"
                    className="grid grid-cols-9 aspect-square select-none"
                  >
                    {board.map((row, r) =>
                      row.map((val, c) => {
                        const isClue = puzzle.clues[r][c] !== 0;
                        const isSelected = selected?.r === r && selected?.c === c;
                        const inSameLine =
                          selected && (selected.r === r || selected.c === c);
                        const inSameBox =
                          selected &&
                          Math.floor(selected.r / 3) === Math.floor(r / 3) &&
                          Math.floor(selected.c / 3) === Math.floor(c / 3);
                        const matchesValue =
                          selectedValue !== 0 && val === selectedValue && !isSelected;

                        const hasConflict = conflicts.has(`${r}-${c}`);
                        const isWrong =
                          showErrors && !isClue && val !== 0 && val !== puzzle.solution[r][c];
                        const cellNotes = notes[r][c];

                        const borderRight =
                          c === 8
                            ? ''
                            : c % 3 === 2
                              ? 'border-r-[2px] border-r-[#241b1e]'
                              : 'border-r border-r-[#241b1e]/40';
                        const borderBottom =
                          r === 8
                            ? ''
                            : r % 3 === 2
                              ? 'border-b-[2px] border-b-[#241b1e]'
                              : 'border-b border-b-[#241b1e]/40';

                        let bgClass = 'bg-transparent';
                        if (isSelected) bgClass = 'bg-[#e8c3ce]';
                        else if (hasConflict || isWrong) bgClass = 'bg-[#f4d4d8]';
                        else if (matchesValue) bgClass = 'bg-[#ecd6dc]';
                        else if (inSameLine || inSameBox) bgClass = 'bg-[#f3e6e7]/80';

                        return (
                          <button
                            key={`${r}-${c}`}
                            type="button"
                            role="gridcell"
                            aria-label={`Linha ${r + 1}, coluna ${c + 1}${val ? `, valor ${val}` : ', vazia'}`}
                            aria-selected={isSelected}
                            onClick={() => setSelected({ r, c })}
                            className={`relative flex items-center justify-center cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#a43b49] ${borderRight} ${borderBottom} ${bgClass}`}
                          >
                            {val !== 0 ? (
                              <span
                                className={
                                  isClue
                                    ? 'font-tarot-serif text-[20px] sm:text-[23px] font-bold text-[#221a1d] leading-none'
                                    : `font-tarot-hand text-[24px] sm:text-[29px] font-bold leading-none ${
                                        hasConflict || isWrong
                                          ? 'text-[#a43b49]'
                                          : 'text-[#3c2730]'
                                      }`
                                }
                              >
                                {val}
                              </span>
                            ) : cellNotes.length > 0 ? (
                              <span className="grid grid-cols-3 w-full h-full p-[1.5px] text-[8px] sm:text-[9px] font-mono leading-none text-[#6e5257]">
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                                  <span
                                    key={n}
                                    className="flex items-center justify-center"
                                  >
                                    {cellNotes.includes(n) ? n : ''}
                                  </span>
                                ))}
                              </span>
                            ) : null}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              {/* Faixa numérica 1 2 3 4 5 6 7 8 9 igual ao rodapé do livro */}
              <div
                aria-label="Teclado numérico de 1 a 9"
                className="max-w-[430px] mx-auto mt-5 grid grid-cols-9 gap-1 text-center"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
                  const done = digitCounts[n] >= 9;
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => applyDigit(n)}
                      disabled={completed || paused}
                      className={`py-2 rounded-lg font-tarot-serif text-[21px] sm:text-[23px] transition-colors cursor-pointer disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a43b49] ${
                        done
                          ? 'text-[#9e8488] line-through'
                          : selectedValue === n
                            ? 'bg-[#e8c3ce] font-bold text-[#231b1e]'
                            : 'text-[#231b1e] hover:bg-[#f0dde1]'
                      }`}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
            </div>

            <footer className="mt-6 text-center font-tarot-serif text-sm text-[#4e3b3e] tabular-nums">
              {pageLeft}
            </footer>
          </section>

          {/* =====================================================
           * PÁGINA DIREITA — LÍRIO BOTÂNICO & CONTROLES
           * ===================================================== */}
          <section
            aria-label="Controles e ilustração do caderno"
            className="tarot-parchment relative px-5 sm:px-8 pt-6 pb-5 flex flex-col justify-between border-t lg:border-t-0 border-[#241b1e]/35"
          >
            {/* Sombra suave da lombada */}
            <div
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-[#241b1e]/[0.07] to-transparent"
            />

            <div className="space-y-5">
              {/* Barra de dificuldade + cronômetro */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-dashed border-[#241b1e]/30">
                <div className="inline-flex items-center gap-1">
                  {(['Fácil', 'Médio', 'Difícil'] as SudokuDifficulty[]).map((diff) => {
                    const active = puzzle.difficulty === diff;
                    return (
                      <button
                        key={diff}
                        type="button"
                        onClick={() => handleNewGame(diff)}
                        className={`px-2.5 py-1 rounded-lg font-mono text-[11px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a43b49] ${
                          active
                            ? 'bg-[#e6c2cd] border border-[#241b1e] font-semibold text-[#231b1e]'
                            : 'text-[#654b4f] hover:bg-[#f2e2e4]'
                        }`}
                      >
                        {diff}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 font-mono text-xs text-[#3b2a2d]">
                  <span className="tabular-nums font-semibold">
                    {formatDuration(elapsedSec)}
                  </span>
                  {!completed && (
                    <button
                      type="button"
                      onClick={() => setPaused((p) => !p)}
                      aria-label={paused ? 'Retomar cronômetro' : 'Pausar cronômetro'}
                      className="p-1.5 rounded-lg border border-[#241b1e]/50 hover:bg-[#f2e2e4] cursor-pointer"
                    >
                      {paused ? (
                        <Play className="w-3.5 h-3.5" />
                      ) : (
                        <Pause className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Ações de caneta/lápis */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                <button
                  type="button"
                  onClick={() => setPencilMode((p) => !p)}
                  aria-pressed={pencilMode}
                  className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl border text-[10.5px] font-mono cursor-pointer transition-colors ${
                    pencilMode
                      ? 'bg-[#d99eb0] border-[#241b1e] text-[#1e1518] font-bold shadow-[0_2px_0_#241b1e]'
                      : 'bg-[#faf4e7] border-[#241b1e]/55 text-[#3a292c] hover:bg-[#f3e4e7]'
                  }`}
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Lápis</span>
                </button>

                <button
                  type="button"
                  onClick={handleErase}
                  disabled={completed || paused}
                  className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl bg-[#faf4e7] border border-[#241b1e]/55 text-[10.5px] font-mono text-[#3a292c] hover:bg-[#f3e4e7] cursor-pointer disabled:opacity-40"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span>Apagar</span>
                </button>

                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={completed || paused || history.length === 0}
                  className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl bg-[#faf4e7] border border-[#241b1e]/55 text-[10.5px] font-mono text-[#3a292c] hover:bg-[#f3e4e7] cursor-pointer disabled:opacity-40"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span>Desfazer</span>
                </button>

                <button
                  type="button"
                  onClick={handleHint}
                  disabled={completed || paused}
                  className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl bg-[#faf4e7] border border-[#241b1e]/55 text-[10.5px] font-mono text-[#3a292c] hover:bg-[#f3e4e7] cursor-pointer disabled:opacity-40"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>Dica</span>
                </button>

                <button
                  type="button"
                  onClick={handleVerify}
                  disabled={completed}
                  className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl border text-[10.5px] font-mono cursor-pointer transition-colors disabled:opacity-40 ${
                    showErrors
                      ? 'bg-[#f4d4d8] border-[#a43b49] text-[#a43b49] font-semibold'
                      : 'bg-[#faf4e7] border-[#241b1e]/55 text-[#3a292c] hover:bg-[#f3e4e7]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Conferir</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNewGame(puzzle.difficulty)}
                  className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl bg-[#faf4e7] border border-[#241b1e]/55 text-[10.5px] font-mono text-[#3a292c] hover:bg-[#f3e4e7] cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Novo</span>
                </button>
              </div>

              {/* Feedback curto ou selo de conclusão */}
              {completed ? (
                <div className="rounded-xl bg-[#f1dce0] border-[1.5px] border-[#241b1e] p-4 text-center space-y-2.5">
                  <span className="inline-block px-3 py-0.5 font-mono text-[10.5px] font-bold uppercase tarot-ink-stamp">
                    ✶ Página concluída ✶
                  </span>
                  <p className="font-tarot-serif italic text-xl text-[#231b1e]">
                    Você completou o enigma #{puzzle.id} em {formatDuration(elapsedSec)}.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleNewGame(puzzle.difficulty)}
                    className="tarot-button-physical py-2 px-4 rounded-xl bg-[#d99eb0] text-[#1e1518] font-mono text-xs font-bold uppercase tracking-[0.12em] cursor-pointer"
                  >
                    Próxima página
                  </button>
                </div>
              ) : feedback ? (
                <p
                  role="status"
                  className="text-center font-tarot-serif italic text-[17px] text-[#7c3643]"
                >
                  {feedback}
                </p>
              ) : null}

              {/* Ilustração botânica de lírio inspirada na página 41 */}
              <div className="flex flex-col items-center justify-center pt-1">
                <BotanicalLilyIllustration className="w-[180px] sm:w-[228px] h-auto" />
              </div>

              {/* Estatísticas discretas do caderno */}
              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 pt-2 border-t border-dashed border-[#241b1e]/25 font-mono text-[10.5px] text-[#634b4e] tabular-nums">
                <span>Resolvidos: {stats.solvedTotal}</span>
                <span>Dicas: {hintsUsed}</span>
                <span>Trocas/erros: {mistakes}</span>
                {stats.bestTimes[puzzle.difficulty] !== undefined && (
                  <span>
                    Recorde ({puzzle.difficulty}):{' '}
                    {formatDuration(stats.bestTimes[puzzle.difficulty]!)}
                  </span>
                )}
              </div>
            </div>

            <footer className="mt-6 text-center font-tarot-serif text-sm text-[#4e3b3e] tabular-nums">
              {pageRight}
            </footer>
          </section>
        </div>

        <p className="mt-5 text-center font-mono text-[10px] text-[#6b5356]">
          Seu progresso e recordes ficam salvos apenas neste aparelho. Dica: use as setas e os números 1–9 no teclado.
        </p>
      </div>
    </div>
  );
}
