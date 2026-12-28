import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Eraser, RefreshCw } from 'lucide-react';
import {
  generateSudoku4Puzzle,
  getConflicts,
  isBoardSolved,
  loadSudoku4State,
  saveSudoku4State,
  Sudoku4Puzzle,
} from '../../utils/sudokuEngine';
import { recordSudokuCompletion } from '../../utils/recreioStorage';
import { TinyFloralVignette } from '../sudoku/SudokuBotanicalArt';

interface QuickSudokuCardProps {
  onOpenSudokuTab: () => void;
}

function clone4(grid: number[][]): number[][] {
  return grid.map((row) => [...row]);
}

/**
 * Sudoku Rápido 4×4 exibido na aba Início logo abaixo da Carta do Dia.
 * Segue a mesma estética de caderno de papel creme, tinta preta e rosa-pó.
 */
export function QuickSudokuCard({ onOpenSudokuTab }: QuickSudokuCardProps) {
  const initialRef = useMemo(() => loadSudoku4State(), []);

  const [solvedCount, setSolvedCount] = useState<number>(
    () => initialRef?.solvedCount ?? 0
  );
  const [puzzle, setPuzzle] = useState<Sudoku4Puzzle>(
    () => initialRef?.puzzle ?? generateSudoku4Puzzle(1)
  );
  const [board, setBoard] = useState<number[][]>(() =>
    initialRef ? clone4(initialRef.board) : clone4(puzzle.clues)
  );
  const [completed, setCompleted] = useState<boolean>(
    () => initialRef?.completed ?? false
  );
  const [selected, setSelected] = useState<{ r: number; c: number } | null>(null);

  useEffect(() => {
    saveSudoku4State({ puzzle, board, completed, solvedCount });
  }, [puzzle, board, completed, solvedCount]);

  const conflicts = useMemo(() => getConflicts(board, 4, 2), [board]);

  const handleNewQuick = () => {
    const next = generateSudoku4Puzzle(puzzle.id + 1);
    setPuzzle(next);
    setBoard(clone4(next.clues));
    setCompleted(false);
    setSelected(null);
  };

  const applyDigit = (digit: number) => {
    if (completed || !selected) return;
    if (puzzle.clues[selected.r][selected.c] !== 0) return;

    const nextBoard = clone4(board);
    nextBoard[selected.r][selected.c] = digit;
    setBoard(nextBoard);

    if (isBoardSolved(nextBoard, puzzle.solution)) {
      setCompleted(true);
      setSolvedCount((c) => c + 1);
      recordSudokuCompletion({
        mode: '4x4',
        puzzleId: puzzle.id,
      });
    }
  };

  const handleErase = () => {
    if (completed || !selected) return;
    if (puzzle.clues[selected.r][selected.c] !== 0) return;
    const nextBoard = clone4(board);
    nextBoard[selected.r][selected.c] = 0;
    setBoard(nextBoard);
  };

  return (
    <section
      aria-label="Sudoku rápido"
      className="tarot-parchment relative overflow-hidden rounded-[22px] text-[#231b1e] border-[1.5px] border-[#241b1e]/80 shadow-[4px_4px_0_rgba(36,27,30,0.08),0_8px_22px_rgba(92,56,68,0.08)] p-5"
    >
      <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-dashed border-[#241b1e]/30">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] text-[#a43b49] font-semibold">
            #{String(puzzle.id).padStart(2, '0')}
          </span>
          <h2 className="font-tarot-serif text-lg font-bold tracking-wide text-[#231b1e]">
            Sudoku rápido
          </h2>
        </div>

        <button
          type="button"
          onClick={onOpenSudokuTab}
          className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[#7c3745] hover:text-[#231b1e] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a43b49] rounded px-1.5 py-0.5"
        >
          <span>Abrir 9×9</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      <TinyFloralVignette className="w-[68px] h-[18px] mx-auto mb-2.5 opacity-85" />

      {/* Grade 4×4 com moldura dupla clássica */}
      <div className="max-w-[208px] mx-auto p-[3px] border-[1.5px] border-[#241b1e] bg-[#f7f0e1]">
        <div
          role="grid"
          aria-label="Grade de Sudoku rápido 4 por 4"
          className="grid grid-cols-4 aspect-square border border-[#241b1e] bg-[#faf4e7]"
        >
          {board.map((row, r) =>
            row.map((val, c) => {
              const isClue = puzzle.clues[r][c] !== 0;
              const isSelected = selected?.r === r && selected?.c === c;
              const hasConflict = conflicts.has(`${r}-${c}`);
              const borderR =
                c === 3
                  ? ''
                  : c === 1
                    ? 'border-r-[1.5px] border-r-[#241b1e]'
                    : 'border-r border-r-[#241b1e]/35';
              const borderB =
                r === 3
                  ? ''
                  : r === 1
                    ? 'border-b-[1.5px] border-b-[#241b1e]'
                    : 'border-b border-b-[#241b1e]/35';

              let bg = 'bg-transparent';
              if (isSelected) bg = 'bg-[#e8c3ce]';
              else if (hasConflict) bg = 'bg-[#f4d4d8]';

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  role="gridcell"
                  aria-selected={isSelected}
                  aria-label={`Linha ${r + 1}, coluna ${c + 1}${val ? `, valor ${val}` : ', vazia'}`}
                  onClick={() => setSelected({ r, c })}
                  className={`flex items-center justify-center cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#a43b49] ${borderR} ${borderB} ${bg}`}
                >
                  {val !== 0 && (
                    <span
                      className={
                        isClue
                          ? 'font-tarot-serif text-[20px] font-bold text-[#221a1d] leading-none'
                          : `font-tarot-hand text-[26px] font-bold leading-none ${
                              hasConflict ? 'text-[#a43b49]' : 'text-[#3c2730]'
                            }`
                      }
                    >
                      {val}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Controles numéricos rápidos 1–4 + apagar + novo */}
      {completed ? (
        <div className="mt-3.5 text-center space-y-2">
          <p className="inline-block px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tarot-ink-stamp">
            ✶ Concluído! ({solvedCount}) ✶
          </p>
          <div>
            <button
              type="button"
              onClick={handleNewQuick}
              className="tarot-button-physical py-1.5 px-4 rounded-xl bg-[#d99eb0] text-[#1e1518] font-mono text-[11px] font-bold uppercase tracking-[0.1em] cursor-pointer"
            >
              Outro rápido
            </button>
          </div>
        </div>
      ) : (
        <div className="max-w-[244px] mx-auto mt-3.5 flex items-center justify-between gap-1.5">
          {[1, 2, 3, 4].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => applyDigit(n)}
              className="flex-1 py-1.5 rounded-lg bg-[#faf4e7] border border-[#241b1e]/75 font-tarot-serif text-lg font-semibold text-[#231b1e] hover:bg-[#edd4dc] cursor-pointer transition-colors"
            >
              {n}
            </button>
          ))}
          <button
            type="button"
            onClick={handleErase}
            aria-label="Apagar número"
            className="p-2 rounded-lg bg-[#faf4e7] border border-[#241b1e]/55 text-[#3a292c] hover:bg-[#f2e2e4] cursor-pointer"
          >
            <Eraser className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleNewQuick}
            aria-label="Novo Sudoku rápido"
            className="p-2 rounded-lg bg-[#faf4e7] border border-[#241b1e]/55 text-[#3a292c] hover:bg-[#f2e2e4] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </section>
  );
}
