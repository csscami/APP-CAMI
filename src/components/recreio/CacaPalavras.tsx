import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { WORD_SEARCH_THEMES } from '../../data/wordSearchThemes';
import {
  GridCoord,
  RecreioStoreData,
  WordSearchDifficulty,
  WordSearchGameState,
  WordSearchThemeId,
} from '../../types/recreio';
import {
  DIFFICULTY_CONFIG,
  formatElapsedTimer,
  generateWordSearchGame,
  getLineCells,
  matchWordByCells,
} from '../../utils/wordSearchEngine';
import {
  formatShortDatePT,
  recordWordSearchCompletion,
  saveWordSearchCurrent,
} from '../../utils/recreioStorage';

interface CacaPalavrasProps {
  recreio: RecreioStoreData;
}

const HIGHLIGHT_WASHES = [
  'rgba(223, 174, 185, 0.72)', // rosa-pó
  'rgba(181, 207, 190, 0.72)', // sálvia
  'rgba(226, 205, 162, 0.72)', // manteiga dourada
  'rgba(182, 202, 216, 0.72)', // azul névoa
  'rgba(213, 194, 216, 0.72)', // lavanda suave
  'rgba(228, 192, 174, 0.72)', // pêssego antigo
];

const DIFFICULTIES: WordSearchDifficulty[] = ['Leve', 'Médio', 'Desafio'];

function coordKey(c: GridCoord): string {
  return `${c.row},${c.col}`;
}

export function CacaPalavras({ recreio }: CacaPalavrasProps) {
  const [themeId, setThemeId] = useState<WordSearchThemeId>(
    recreio.wordSearchCurrent?.themeId ?? 'papelaria'
  );
  const [difficulty, setDifficulty] = useState<WordSearchDifficulty>(
    recreio.wordSearchCurrent?.difficulty ?? 'Leve'
  );
  const [timerEnabled, setTimerEnabled] = useState<boolean>(
    recreio.wordSearchCurrent?.timerEnabled ?? false
  );
  const [game, setGame] = useState<WordSearchGameState>(() => {
    if (recreio.wordSearchCurrent) return recreio.wordSearchCurrent;
    return generateWordSearchGame('papelaria', 'Leve', false);
  });

  const [paused, setPaused] = useState(false);
  const [dragStart, setDragStart] = useState<GridCoord | null>(null);
  const [dragEnd, setDragEnd] = useState<GridCoord | null>(null);
  const [tapAnchor, setTapAnchor] = useState<GridCoord | null>(null);
  const [justFoundWord, setJustFoundWord] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const pointerDraggingRef = useRef(false);
  const dragStartRef = useRef<GridCoord | null>(null);
  const dragEndRef = useRef<GridCoord | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<WordSearchGameState>(game);
  gameRef.current = game;

  // Salva progresso em andamento silenciosamente (sem causar re-renders a cada segundo do relógio)
  useEffect(() => {
    saveWordSearchCurrent(game, true);
  }, [game]);

  // Cronômetro discreto opcional
  useEffect(() => {
    if (!game.timerEnabled || game.completed || paused) return;
    const id = window.setInterval(() => {
      setGame((prev) => ({ ...prev, elapsedSec: prev.elapsedSec + 1 }));
    }, 1000);
    return () => window.clearInterval(id);
  }, [game.timerEnabled, game.completed, paused]);

  // Limpa aviso de palavra recém-encontrada
  useEffect(() => {
    if (!justFoundWord) return;
    const id = window.setTimeout(() => setJustFoundWord(null), 1600);
    return () => window.clearTimeout(id);
  }, [justFoundWord]);

  const startNewGame = useCallback(
    (nextTheme = themeId, nextDifficulty = difficulty, nextTimer = timerEnabled) => {
      const previousWords = game.words.map((w) => w.display);
      const next = generateWordSearchGame(nextTheme, nextDifficulty, nextTimer, previousWords);
      setThemeId(nextTheme);
      setDifficulty(nextDifficulty);
      setTimerEnabled(nextTimer);
      setGame(next);
      setPaused(false);
      setDragStart(null);
      setDragEnd(null);
      setTapAnchor(null);
      setJustFoundWord(null);
      saveWordSearchCurrent(next);
    },
    [difficulty, game.words, themeId, timerEnabled]
  );

  const attemptCells = useCallback((cells: GridCoord[] | null) => {
    if (!cells || cells.length < 2) return false;
    const prev = gameRef.current;
    if (prev.completed) return false;

    const matched = matchWordByCells(prev.words, cells);
    if (!matched) return false;

    const updatedWords = prev.words.map((w) =>
      w.id === matched.id ? { ...w, found: true } : w
    );
    const allFound = updatedWords.every((w) => w.found);
    const completedAt = allFound ? new Date().toISOString() : prev.completedAt;

    const nextState: WordSearchGameState = {
      ...prev,
      words: updatedWords,
      completed: allFound,
      completedAt,
      hintCell:
        prev.hintCell &&
        matched.cells.some(
          (c) => c.row === prev.hintCell?.row && c.col === prev.hintCell?.col
        )
          ? null
          : prev.hintCell,
    };

    gameRef.current = nextState;
    setGame(nextState);
    setJustFoundWord(matched.display);

    if (allFound) {
      recordWordSearchCompletion(nextState);
    } else {
      saveWordSearchCurrent(nextState, true);
    }

    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(20);
      } catch {
        // ignore
      }
    }
    return true;
  }, []);

  const readCoordFromPoint = (clientX: number, clientY: number): GridCoord | null => {
    const el = document.elementFromPoint(clientX, clientY) as HTMLElement | null;
    if (!el) return null;
    const cellEl = el.closest('[data-ws-row]') as HTMLElement | null;
    if (!cellEl) return null;
    const row = Number(cellEl.dataset.wsRow);
    const col = Number(cellEl.dataset.wsCol);
    if (Number.isNaN(row) || Number.isNaN(col)) return null;
    return { row, col };
  };

  const handlePointerDownCell = (
    e: React.PointerEvent<HTMLButtonElement>,
    coord: GridCoord
  ) => {
    if (game.completed || paused) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    pointerDraggingRef.current = true;
    dragStartRef.current = coord;
    dragEndRef.current = coord;
    setDragStart(coord);
    setDragEnd(coord);
  };

  const handlePointerMoveGrid = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerDraggingRef.current || !dragStartRef.current) return;
    const coord = readCoordFromPoint(e.clientX, e.clientY);
    if (!coord) return;
    // Só atualiza se formar linha reta válida (H, V ou diagonal)
    if (getLineCells(dragStartRef.current, coord)) {
      dragEndRef.current = coord;
      setDragEnd(coord);
    }
  };

  const finishPointerSelection = useCallback(() => {
    if (!pointerDraggingRef.current) return;
    pointerDraggingRef.current = false;
    const start = dragStartRef.current;
    const end = dragEndRef.current;
    dragStartRef.current = null;
    dragEndRef.current = null;
    setDragStart(null);
    setDragEnd(null);

    if (!start || !end) return;

    // Se começou e soltou na mesma letra → modo toque-na-primeira-e-última
    if (start.row === end.row && start.col === end.col) {
      if (!tapAnchor) {
        setTapAnchor(start);
        return;
      }
      if (tapAnchor.row === start.row && tapAnchor.col === start.col) {
        setTapAnchor(null);
        return;
      }
      const line = getLineCells(tapAnchor, start);
      attemptCells(line);
      setTapAnchor(null);
      return;
    }

    // Arrastou entre duas células distintas
    setTapAnchor(null);
    const line = getLineCells(start, end);
    attemptCells(line);
  }, [attemptCells, tapAnchor]);

  // Garante finalização do arraste mesmo se o dedo/mouse sair da grade
  useEffect(() => {
    const onWindowUp = () => finishPointerSelection();
    window.addEventListener('pointerup', onWindowUp);
    window.addEventListener('pointercancel', onWindowUp);
    return () => {
      window.removeEventListener('pointerup', onWindowUp);
      window.removeEventListener('pointercancel', onWindowUp);
    };
  }, [finishPointerSelection]);

  const handleHint = () => {
    if (game.completed || paused) return;
    const remaining = game.words.filter((w) => !w.found);
    if (remaining.length === 0) return;
    const target = remaining[Math.floor(Math.random() * remaining.length)];
    setGame((prev) => ({
      ...prev,
      hintsUsed: prev.hintsUsed + 1,
      hintCell: target.start,
    }));
  };

  // Mapa rápido de cores permanentes das palavras encontradas
  const foundCellColors = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const w of game.words) {
      if (!w.found) continue;
      const color = HIGHLIGHT_WASHES[w.foundColorIndex % HIGHLIGHT_WASHES.length];
      for (const c of w.cells) {
        const key = coordKey(c);
        const list = map.get(key) ?? [];
        list.push(color);
        map.set(key, list);
      }
    }
    return map;
  }, [game.words]);

  const activePreviewSet = useMemo(() => {
    const set = new Set<string>();
    if (dragStart && dragEnd) {
      const cells = getLineCells(dragStart, dragEnd);
      cells?.forEach((c) => set.add(coordKey(c)));
    } else if (tapAnchor) {
      set.add(coordKey(tapAnchor));
    }
    return set;
  }, [dragStart, dragEnd, tapAnchor]);

  const foundCount = game.words.filter((w) => w.found).length;
  const totalCount = game.words.length;
  const hintKey = game.hintCell ? coordKey(game.hintCell) : null;

  return (
    <section
      aria-label="Jogo Caça-palavras"
      className="space-y-5"
    >
      {/* Cabeçalho e controles */}
      <div className="tarot-parchment rounded-[24px] border-[1.5px] border-[#241b1e]/80 shadow-[4px_4px_0_rgba(36,27,30,0.1)] p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-[#241b1e]/25 pb-2.5">
          <h2 className="font-tarot-serif text-[26px] sm:text-[28px] font-bold text-[#241b1e] leading-tight">
            Caça-palavras
          </h2>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#e9f0ea] border border-[#241b1e]/55 font-mono text-[11px] font-semibold text-[#241b1e] tabular-nums">
              {foundCount} de {totalCount}
            </span>
            {game.timerEnabled && (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                disabled={game.completed}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fcf8ee] border border-[#241b1e]/55 font-mono text-[11px] text-[#241b1e] cursor-pointer disabled:opacity-60"
                title={paused ? 'Continuar' : 'Pausar'}
              >
                {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                <span className="tabular-nums">{formatElapsedTimer(game.elapsedSec)}</span>
              </button>
            )}
          </div>
        </div>

        {/* Seleção de tema */}
        <div className="space-y-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6e5756]">
            Tema
          </p>
          <div className="flex flex-wrap gap-1.5">
            {WORD_SEARCH_THEMES.map((t) => {
              const selected = t.id === themeId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => startNewGame(t.id, difficulty, timerEnabled)}
                  className={`px-3 py-1.5 rounded-full text-[12px] border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#9d3a49] text-white border-[#241b1e] shadow-[2px_2px_0_rgba(36,27,30,0.65)] font-semibold'
                      : 'bg-[#fcf8ee] text-[#3e2d30] border-[#241b1e]/35 hover:bg-[#f2dfe6]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dificuldade e ações */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {DIFFICULTIES.map((diff) => {
              const active = diff === difficulty;
              return (
                <button
                  key={diff}
                  type="button"
                  onClick={() => startNewGame(themeId, diff, timerEnabled)}
                  className={`px-3 py-1 rounded-full text-[11.5px] font-mono border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#e9f0ea] text-[#241b1e] border-[#241b1e] font-semibold'
                      : 'bg-transparent text-[#543f41] border-[#241b1e]/30 hover:bg-[#f3e9e4]'
                  }`}
                >
                  {diff}
                  <span className="hidden sm:inline text-[#6e5756]">
                    {' '}
                    · {DIFFICULTY_CONFIG[diff].size}×{DIFFICULTY_CONFIG[diff].size}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !timerEnabled;
                setTimerEnabled(next);
                setGame((prev) => ({ ...prev, timerEnabled: next }));
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11.5px] font-mono border cursor-pointer ${
                timerEnabled
                  ? 'bg-[#f8f0df] border-[#241b1e] text-[#241b1e] font-semibold'
                  : 'bg-[#fcf8ee] border-[#241b1e]/35 text-[#543f41]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{timerEnabled ? 'Relógio ativo' : 'Relógio'}</span>
            </button>
            <button
              type="button"
              onClick={handleHint}
              disabled={game.completed || paused}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f8f0df] hover:bg-[#f0e2c9] border border-[#241b1e] text-[11.5px] font-mono font-semibold text-[#241b1e] cursor-pointer disabled:opacity-50"
            >
              <Lightbulb className="w-3.5 h-3.5 text-[#9a7138]" />
              <span>Dica</span>
            </button>
            <button
              type="button"
              onClick={() => startNewGame(themeId, difficulty, timerEnabled)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#fcf8ee] hover:bg-[#f2dfe6] border border-[#241b1e] text-[11.5px] font-mono font-semibold text-[#241b1e] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Novo jogo</span>
            </button>
          </div>
        </div>
      </div>

      {/* Área principal: Grade + Lista de palavras */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-5 items-start">
        <div className="tarot-parchment rounded-[24px] border-[1.5px] border-[#241b1e]/80 shadow-[4px_4px_0_rgba(36,27,30,0.1)] p-3 sm:p-5">
          {justFoundWord && (
            <div className="mb-3 px-3 py-1.5 rounded-full bg-[#e9f0ea] border border-dashed border-[#395547] text-center font-mono text-[11px] font-semibold text-[#241b1e] animate-recreio-pop">
              ✶ Encontrada: {justFoundWord}
            </div>
          )}

          <div className="relative mx-auto w-full max-w-[520px]">
            {paused && !game.completed && (
              <div className="absolute inset-0 z-20 rounded-2xl bg-[#faf4e8]/95 border-[1.5px] border-dashed border-[#241b1e]/50 flex flex-col items-center justify-center gap-3 p-4 text-center">
                <p className="font-tarot-serif text-2xl font-bold text-[#241b1e]">
                  Pausa tranquila
                </p>
                <p className="text-sm text-[#543f41]">
                  Suas palavras encontradas estão guardadinhas.
                </p>
                <button
                  type="button"
                  onClick={() => setPaused(false)}
                  className="px-5 py-2 rounded-full bg-[#9d3a49] text-white font-mono text-xs font-semibold border border-[#241b1e] shadow-[2px_2px_0_#241b1e] cursor-pointer"
                >
                  Continuar
                </button>
              </div>
            )}

            <div
              ref={gridRef}
              onPointerMove={handlePointerMoveGrid}
              onPointerUp={finishPointerSelection}
              onPointerCancel={finishPointerSelection}
              style={{
                gridTemplateColumns: `repeat(${game.size}, minmax(0, 1fr))`,
                touchAction: 'none',
              }}
              className="grid gap-[2px] sm:gap-[3px] p-1.5 sm:p-2 rounded-2xl bg-[#ede2d8] border-[1.5px] border-[#241b1e] select-none"
            >
              {game.grid.map((row, rIdx) =>
                row.map((letter, cIdx) => {
                  const key = `${rIdx},${cIdx}`;
                  const foundColors = foundCellColors.get(key);
                  const isPreview = activePreviewSet.has(key);
                  const isHint = hintKey === key;

                  const bgStyle = isPreview
                    ? 'rgba(157, 58, 73, 0.28)'
                    : foundColors && foundColors.length > 0
                    ? foundColors[foundColors.length - 1]
                    : '#fcf8ee';

                  return (
                    <button
                      key={key}
                      type="button"
                      data-ws-row={rIdx}
                      data-ws-col={cIdx}
                      onPointerDown={(e) =>
                        handlePointerDownCell(e, { row: rIdx, col: cIdx })
                      }
                      style={{ backgroundColor: bgStyle }}
                      aria-label={`Letra ${letter}, linha ${rIdx + 1}, coluna ${cIdx + 1}`}
                      className={`aspect-square w-full flex items-center justify-center rounded-[5px] sm:rounded-[7px] font-mono font-bold text-[#241b1e] leading-none transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9d3a49] ${
                        game.size >= 12
                          ? 'text-[11px] sm:text-[14px]'
                          : game.size >= 10
                          ? 'text-[12.5px] sm:text-[15.5px]'
                          : 'text-[14px] sm:text-[18px]'
                      } ${
                        isPreview
                          ? 'ring-[1.5px] ring-[#9d3a49] scale-[1.03]'
                          : isHint
                          ? 'ring-2 ring-[#b37e32] ring-offset-1 animate-recreio-twinkle'
                          : 'border border-[#241b1e]/12'
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {tapAnchor && (
            <p className="mt-3 text-center font-mono text-[10.5px] text-[#6e5756]">
              Primeira letra marcada ({game.grid[tapAnchor.row][tapAnchor.col]}). Agora toque na última letra.
            </p>
          )}
        </div>

        {/* Lista de palavras em estilo papel de caderno */}
        <aside className="tarot-parchment rounded-[24px] border-[1.5px] border-[#241b1e]/80 shadow-[4px_4px_0_rgba(36,27,30,0.1)] p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-dashed border-[#241b1e]/25 pb-2">
            <h3 className="font-tarot-serif text-xl font-bold text-[#241b1e]">
              Palavras
            </h3>
            <span className="font-mono text-[10.5px] text-[#6e5756]">
              {game.themeLabel}
            </span>
          </div>

          <ul className="grid grid-cols-2 lg:grid-cols-1 gap-2">
            {game.words.map((w) => (
              <li
                key={w.id}
                className={`px-3 py-1.5 rounded-lg border text-[13.5px] flex items-center justify-between gap-2 transition-colors ${
                  w.found
                    ? 'bg-[#e9f0ea]/80 border-dashed border-[#395547]/55 text-[#395547] line-through'
                    : 'bg-[#fcf8ee] border-[#241b1e]/22 text-[#241b1e] font-medium'
                }`}
              >
                <span className="truncate">{w.display}</span>
                {w.found && (
                  <span aria-hidden="true" className="text-[11px] font-mono shrink-0">
                    ✶
                  </span>
                )}
              </li>
            ))}
          </ul>

          {/* Histórico discreto */}
          {recreio.wordSearchHistory.length > 0 && (
            <div className="pt-2 border-t border-dashed border-[#241b1e]/25">
              <button
                type="button"
                onClick={() => setShowHistory((s) => !s)}
                className="w-full flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#6e5756] hover:text-[#241b1e] cursor-pointer"
              >
                <span>Concluídos ({recreio.wordSearchHistory.length})</span>
                <span>{showHistory ? '−' : '+'}</span>
              </button>
              {showHistory && (
                <ul className="mt-2.5 space-y-1.5 max-h-[210px] overflow-y-auto pr-1">
                  {recreio.wordSearchHistory.slice(0, 12).map((h) => (
                    <li
                      key={h.id}
                      className="text-[11.5px] flex items-center justify-between gap-2 text-[#543f41] border-b border-dashed border-[#241b1e]/15 pb-1"
                    >
                      <span className="truncate">
                        <strong className="text-[#241b1e]">{h.themeLabel}</strong> ·{' '}
                        {h.difficulty}
                      </span>
                      <span className="font-mono text-[10px] whitespace-nowrap shrink-0 tabular-nums">
                        {h.elapsedSec !== null ? `${formatElapsedTimer(h.elapsedSec)} · ` : ''}
                        {formatShortDatePT(h.date)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </aside>
      </div>

      {/* Cartão de conclusão estilo ticket/recibo */}
      {game.completed && (
        <div
          role="status"
          className="max-w-[440px] mx-auto animate-tarot-card-emerge"
        >
          <div className="tarot-zigzag-top" aria-hidden="true" />
          <div className="tarot-receipt-paper px-6 py-5 text-center space-y-3 border-x border-[#241b1e]/30">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9d3a49] font-semibold">
              ✶ ticket de memória ✶
            </p>
            <h3 className="font-tarot-serif text-[30px] font-bold text-[#241b1e] leading-tight">
              Todas encontradas!
            </h3>
            <div className="border-y border-dashed border-[#241b1e]/30 py-3 font-mono text-[11.5px] text-[#3e2d30] space-y-1">
              <p>
                <strong>Tema:</strong> {game.themeLabel}
              </p>
              <p>
                <strong>Dificuldade:</strong> {game.difficulty} ({game.size}×{game.size})
              </p>
              {game.timerEnabled && (
                <p>
                  <strong>Tempo:</strong> {formatElapsedTimer(game.elapsedSec)}
                </p>
              )}
              <p>
                <strong>Data:</strong>{' '}
                {formatShortDatePT((game.completedAt ?? new Date().toISOString()).slice(0, 10))}
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => startNewGame(themeId, difficulty, timerEnabled)}
                className="px-4 py-2 rounded-full bg-[#9d3a49] text-white font-mono text-[11px] font-semibold border border-[#241b1e] shadow-[2px_2px_0_#241b1e] cursor-pointer"
              >
                Jogar outro
              </button>
            </div>
          </div>
          <div className="tarot-zigzag-bottom" aria-hidden="true" />
        </div>
      )}
    </section>
  );
}
