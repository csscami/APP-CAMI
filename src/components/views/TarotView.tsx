import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  History,
  Printer,
  RotateCcw,
  Share2,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  drawRandomTarotCard,
  getShuffledDeckNames,
  getTarotCardById,
} from '../../data/tarotDeck';
import { TarotCardData, TarotOrientation, TarotReading } from '../../types/tarot';
import { tarotAudio } from '../../utils/tarotAudio';
import {
  clearTarotHistoryStorage,
  downloadReceiptPNG,
  formatTarotShortDate,
  loadTarotHistory,
  saveTarotHistory,
  shareReceipt,
  triggerTarotHaptic,
} from '../../utils/tarotReceipt';
import { TarotCardArt } from '../tarot/TarotCardArt';
import { IDLE_DRAWINGS } from '../tarot/TarotIdleDrawings';
import { TarotReceipt } from '../tarot/TarotReceipt';
import { recordTarotActivity } from '../../utils/recreioStorage';

type MachinePhase =
  | 'idle'
  | 'consulting'
  | 'revealed'
  | 'printing'
  | 'receipt_ready'
  | 'receipt_declined';

const FLAP_DELAYS_MS = [
  55, 58, 60, 62, 65, 68, 72, 76, 82, 88, 96, 108, 122, 138, 158, 182, 212,
  250, 295, 355, 430, 520,
];

function createReadingId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `tarot-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/** Flor starburst/margarida desenhada à mão em tinta preta ou rosa-pó (estilo cédula IMG_3453). */
function NoteStarFlower({
  x,
  y,
  r = 11,
  color = '#221a1d',
  filled = false,
  opacity = 1,
}: {
  x: number;
  y: number;
  r?: number;
  color?: string;
  filled?: boolean;
  opacity?: number;
}) {
  const petals = [0, 60, 120, 180, 240, 300];
  return (
    <g transform={`translate(${x}, ${y})`} opacity={opacity}>
      {petals.map((deg) => (
        <path
          key={deg}
          d={`M0,0 L${-r * 0.22},${-r} L${r * 0.22},${-r} Z`}
          fill={filled ? color : 'none'}
          stroke={color}
          strokeWidth={filled ? 0.4 : 1.15}
          strokeLinejoin="round"
          transform={`rotate(${deg})`}
        />
      ))}
    </g>
  );
}

/** Fundo artístico em aquarela rosa-pó e flores de tinta sobre papel creme (inspirado diretamente em IMG_3453). */
function BanknoteBackdropArt() {
  return (
    <svg
      viewBox="0 0 600 420"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 w-full h-full"
      aria-hidden="true"
    >
      {/* Explosões suaves de aquarela rosa-pó ao fundo */}
      <NoteStarFlower x={95} y={132} r={54} color="#dfb5bf" filled opacity={0.34} />
      <NoteStarFlower x={515} y={150} r={62} color="#dfb5bf" filled opacity={0.3} />
      <NoteStarFlower x={310} y={295} r={58} color="#dfb5bf" filled opacity={0.22} />
      <NoteStarFlower x={175} y={330} r={34} color="#e5c3cb" filled opacity={0.32} />
      <NoteStarFlower x={445} y={62} r={28} color="#e5c3cb" filled opacity={0.32} />

      {/* Pequenas flores de tinta riscadas delicadamente ao longo das bordas */}
      <NoteStarFlower x={132} y={26} r={9} color="#241b1e" opacity={0.78} />
      <NoteStarFlower x={162} y={36} r={11} color="#241b1e" opacity={0.82} />
      <NoteStarFlower x={198} y={28} r={7.5} color="#241b1e" opacity={0.72} />
      <NoteStarFlower x={404} y={28} r={8} color="#241b1e" opacity={0.72} />
      <NoteStarFlower x={438} y={36} r={11} color="#241b1e" opacity={0.82} />
      <NoteStarFlower x={468} y={26} r={9} color="#241b1e" opacity={0.78} />
    </svg>
  );
}

/** Moldura lateral em corrente trançada em nanquim preto + traço rosa (estilo IMG_3453). */
function BraidedInkRail({ side }: { side: 'left' | 'right' }) {
  return (
    <svg
      viewBox="0 0 22 220"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none hidden sm:block absolute top-[72px] bottom-[72px] w-[18px] ${
        side === 'left' ? 'left-2' : 'right-2'
      }`}
    >
      <path
        d="M11 0 C19 18 3 36 11 55 C19 74 3 92 11 110 C19 128 3 146 11 165 C19 184 3 202 11 220"
        fill="none"
        stroke="#dfb5bf"
        strokeWidth="6"
        opacity="0.55"
      />
      <path
        d="M11 0 C19 18 3 36 11 55 C19 74 3 92 11 110 C19 128 3 146 11 165 C19 184 3 202 11 220"
        fill="none"
        stroke="#221a1d"
        strokeWidth="1.45"
      />
      <path
        d="M11 0 C3 18 19 36 11 55 C3 74 19 92 11 110 C3 128 19 146 11 165 C3 184 19 202 11 220"
        fill="none"
        stroke="#221a1d"
        strokeWidth="1.45"
      />
    </svg>
  );
}

export function TarotView() {
  const prefersReducedMotion = usePrefersReducedMotion();

  const [phase, setPhase] = useState<MachinePhase>('idle');
  const [question, setQuestion] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [flapLabel, setFlapLabel] = useState('');
  const [flapTick, setFlapTick] = useState(0);
  const [idleDrawingIndex, setIdleDrawingIndex] = useState(0);
  const [dotStep, setDotStep] = useState(1);

  const [currentReading, setCurrentReading] = useState<TarotReading | null>(null);
  const [currentCard, setCurrentCard] = useState<TarotCardData | null>(null);
  const [history, setHistory] = useState<TarotReading[]>(() => loadTarotHistory());
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);
  const printTimerRef = useRef<number | null>(null);
  const pendingDrawRef = useRef<{
    card: TarotCardData;
    orientation: TarotOrientation;
    question: string;
  } | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);
  const receiptSlotRef = useRef<HTMLDivElement | null>(null);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const clearPendingTimers = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (printTimerRef.current !== null) {
      window.clearTimeout(printTimerRef.current);
      printTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearPendingTimers(), [clearPendingTimers]);

  useEffect(() => {
    if (phase !== 'consulting' && phase !== 'printing') return;
    const id = window.setInterval(() => {
      setDotStep((prev) => (prev % 3) + 1);
    }, 360);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'idle' || prefersReducedMotion) return;
    const id = window.setInterval(() => {
      setIdleDrawingIndex((prev) => (prev + 1) % IDLE_DRAWINGS.length);
      setFlapTick((t) => t + 1);
    }, 2400);
    return () => window.clearInterval(id);
  }, [phase, prefersReducedMotion]);

  useEffect(() => {
    if (!actionFeedback) return;
    const id = window.setTimeout(() => setActionFeedback(null), 2800);
    return () => window.clearTimeout(id);
  }, [actionFeedback]);

  const finalizeReveal = useCallback(() => {
    clearPendingTimers();
    const pending = pendingDrawRef.current;
    if (!pending) return;
    pendingDrawRef.current = null;

    const reading: TarotReading = {
      id: createReadingId(),
      cardId: pending.card.id,
      cardName: pending.card.name,
      orientation: pending.orientation,
      question: pending.question,
      createdAt: new Date().toISOString(),
    };

    setFlapLabel(pending.card.name);
    setFlapTick((t) => t + 1);
    setCurrentCard(pending.card);
    setCurrentReading(reading);
    setPhase('revealed');
    setActionFeedback(null);

    setHistory((prev) => {
      const next = [reading, ...prev].slice(0, 25);
      saveTarotHistory(next);
      return next;
    });

    recordTarotActivity({
      kind: 'reading',
      cardName: pending.card.name,
    });

    tarotAudio.playRevealChime(soundEnabledRef.current);
    triggerTarotHaptic([28, 45, 36]);

    window.setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 180);
  }, [clearPendingTimers]);

  const handleConsult = () => {
    if (phase === 'consulting') return;
    clearPendingTimers();
    setActionFeedback(null);
    setConfirmClearHistory(false);

    const draw = drawRandomTarotCard();
    pendingDrawRef.current = {
      card: draw.card,
      orientation: draw.orientation,
      question: question.trim(),
    };

    tarotAudio.playButtonPress(soundEnabled);
    triggerTarotHaptic(22);

    setCurrentCard(null);
    setCurrentReading(null);
    setPhase('consulting');

    if (prefersReducedMotion) {
      timerRef.current = window.setTimeout(finalizeReveal, 260);
      return;
    }

    const shuffledNames = getShuffledDeckNames(draw.card.name);
    let step = 0;

    const runStep = () => {
      if (!pendingDrawRef.current) return;
      if (step >= FLAP_DELAYS_MS.length) {
        finalizeReveal();
        return;
      }

      setFlapLabel(shuffledNames[step % shuffledNames.length]);
      setFlapTick((t) => t + 1);
      tarotAudio.playFlapClick(soundEnabledRef.current);

      const delay = FLAP_DELAYS_MS[step];
      step += 1;
      timerRef.current = window.setTimeout(runStep, delay);
    };

    runStep();
  };

  const handlePrintReceipt = () => {
    if (!currentReading || !currentCard) return;
    clearPendingTimers();
    tarotAudio.playButtonPress(soundEnabled);
    tarotAudio.playPrinterFeed(soundEnabled);
    triggerTarotHaptic([18, 30, 18]);

    setPhase('printing');
    window.setTimeout(() => {
      receiptSlotRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);

    printTimerRef.current = window.setTimeout(
      () => setPhase('receipt_ready'),
      prefersReducedMotion ? 160 : 2250
    );
  };

  const handleDeclineReceipt = () => {
    clearPendingTimers();
    tarotAudio.playButtonPress(soundEnabled);
    setPhase('receipt_declined');
  };

  const handleBackToResult = () => {
    if (!currentReading || !currentCard) return;
    tarotAudio.playButtonPress(soundEnabled);
    setPhase('revealed');
  };

  const handleNewConsultation = () => {
    clearPendingTimers();
    pendingDrawRef.current = null;
    tarotAudio.playButtonPress(soundEnabled);
    setPhase('idle');
    setCurrentReading(null);
    setCurrentCard(null);
    setFlapLabel('');
    setFlapTick((t) => t + 1);
    setQuestion('');
    setActionFeedback(null);
  };

  const handleOpenHistoryReading = (reading: TarotReading) => {
    const card = getTarotCardById(reading.cardId);
    if (!card) return;
    clearPendingTimers();
    pendingDrawRef.current = null;
    setCurrentReading(reading);
    setCurrentCard(card);
    setQuestion(reading.question);
    setFlapLabel(card.name);
    setFlapTick((t) => t + 1);
    setPhase('receipt_ready');
    setActionFeedback(null);
    window.setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleClearHistory = () => {
    clearTarotHistoryStorage();
    setHistory([]);
    setConfirmClearHistory(false);
    setActionFeedback('Histórico local apagado.');
  };

  const handleDownloadPNG = async () => {
    if (!currentReading || !currentCard) return;
    const ok = await downloadReceiptPNG(currentReading, currentCard);
    setActionFeedback(ok ? 'Recibo salvo em PNG.' : 'Não foi possível gerar a imagem.');
  };

  const handleShare = async () => {
    if (!currentReading || !currentCard) return;
    const result = await shareReceipt(currentReading, currentCard);
    if (result === 'shared') setActionFeedback('Recibo compartilhado.');
    if (result === 'downloaded') setActionFeedback('Imagem baixada para compartilhar.');
  };

  const handleNativePrint = () => {
    if (!currentReading || !currentCard) return;
    document.body.classList.add('tarot-printing');
    const cleanup = () => {
      document.body.classList.remove('tarot-printing');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    window.setTimeout(cleanup, 1200);
  };

  const animatedDots = '.'.repeat(dotStep);

  const lcdMessage = useMemo(() => {
    switch (phase) {
      case 'idle':
        return 'ESCOLHA SUA TIRAGEM';
      case 'consulting':
        return `DIVINANDO${animatedDots}`;
      case 'revealed':
        return 'IMPRIMIR SEU RECIBO?';
      case 'printing':
        return `IMPRIMINDO${animatedDots}`;
      case 'receipt_ready':
        return 'RECIBO PRONTO';
      case 'receipt_declined':
        return 'ATÉ A PRÓXIMA...';
    }
  }, [phase, animatedDots]);

  const activeKeywords =
    currentCard && currentReading
      ? currentReading.orientation === 'invertida'
        ? currentCard.keywordsReversed
        : currentCard.keywordsNormal
      : [];

  const activeMeaning =
    currentCard && currentReading
      ? currentReading.orientation === 'invertida'
        ? currentCard.meaningReversed
        : currentCard.meaningNormal
      : '';

  const isReversed = currentReading?.orientation === 'invertida';
  const serialCode = currentReading
    ? `VI ${currentReading.id.replace(/[^0-9a-z]/gi, '').slice(0, 6).toUpperCase()}`
    : 'VI 780001 K';

  return (
    <div className="max-w-[780px] mx-auto space-y-7 pb-4">
      {/* =====================================================
       * FOLHA PRINCIPAL ESTILO CÉDULA/ZINE DESENHADA À MÃO (IMG_3453)
       * ===================================================== */}
      <section
        aria-label="Console da Máquina de Tarot"
        className={`relative overflow-hidden rounded-[20px] bg-[#f7f1de] border-2 border-[#221a1d] shadow-[5px_5px_0_rgba(34,26,29,0.12),0_18px_42px_rgba(92,56,68,0.12)] ${
          phase === 'consulting' && !prefersReducedMotion ? 'animate-tarot-shake' : ''
        }`}
        style={{
          backgroundImage:
            'radial-gradient(rgba(128,96,68,0.08) 1px, transparent 1.2px), radial-gradient(rgba(176,132,102,0.07) 1.5px, transparent 2px)',
          backgroundSize: '18px 18px, 47px 47px',
          backgroundPosition: '0 0, 12px 17px',
        }}
      >
        <BanknoteBackdropArt />
        <BraidedInkRail side="left" />
        <BraidedInkRail side="right" />

        <div className="relative z-10 p-4 sm:px-10 sm:py-6">
          {/* Topo estilo cédula: "78" nas esquinas curvas + código vermelho + som */}
          <div className="flex items-start justify-between gap-2 mb-3">
            {/* Cartucho esquerdo "78" */}
            <div className="px-2.5 py-1 rounded-br-[18px] rounded-tl-[8px] bg-[#ebd2d8]/85 border-[1.5px] border-[#221a1d] shadow-[2px_2px_0_rgba(34,26,29,0.1)] shrink-0">
              <span className="font-tarot-hand text-[22px] sm:text-[25px] font-bold leading-none text-[#221a1d]">
                78
              </span>
            </div>

            {/* Centro: carimbo vermelho estilo cédula */}
            <div className="text-center pt-1 min-w-0">
              <span className="font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.18em] text-[#b33d4b] uppercase block truncate">
                {serialCode}
              </span>
            </div>

            {/* Direita: botão discreto de som em linha única + "78" */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const next = !soundEnabled;
                  setSoundEnabled(next);
                  if (next) tarotAudio.playButtonPress(true);
                }}
                aria-pressed={soundEnabled}
                aria-label={soundEnabled ? 'Desligar som' : 'Ligar som'}
                title={soundEnabled ? 'Som ligado' : 'Som desligado'}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#faf5e8] border-[1.5px] border-[#221a1d] text-[10.5px] font-mono text-[#221a1d] whitespace-nowrap shrink-0 hover:bg-[#f1dde2] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a43b49]"
              >
                {soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 text-[#395547]" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-[#6d5257]" />
                )}
                <span>{soundEnabled ? 'On' : 'Off'}</span>
              </button>
              <div className="hidden sm:block px-2.5 py-1 rounded-bl-[18px] rounded-tr-[8px] bg-[#ebd2d8]/85 border-[1.5px] border-[#221a1d] shadow-[-2px_2px_0_rgba(34,26,29,0.1)]">
                <span className="font-tarot-hand text-[25px] font-bold leading-none text-[#221a1d]">
                  78
                </span>
              </div>
            </div>
          </div>

          {/* Título caligráfico direto no papel creme com respiro */}
          <header className="text-center mt-2 mb-5">
            <h1 className="font-tarot-script text-[48px] sm:text-[62px] text-[#221a1d] leading-[0.95]">
              Máquina de Tarot
            </h1>
            <p className="mt-1 font-tarot-serif italic text-[16px] text-[#6d4e53]">
              ✶ oráculo de papel &amp; tinta ✶
            </p>
          </header>

          {/* Telinha retrô suavizada em aquarela sálvia-papel (nada de bloco escuro pesado!) */}
          <div className="max-w-[440px] mx-auto mb-4">
            <div className="tarot-lcd-screen rounded-full px-5 py-2 text-center">
              <p
                role="status"
                aria-live="polite"
                className="font-mono text-[12px] sm:text-[13px] font-semibold tracking-[0.18em] text-[#2d4436] min-h-[18px]"
              >
                {lcdMessage}
              </p>
            </div>
          </div>

          {/* Visor mecânico split-flap desenhado como etiqueta de papel antigo */}
          <div className="max-w-[440px] mx-auto mb-5">
            <div className="relative p-2.5 rounded-2xl bg-[#edd6dc]/75 border-[1.5px] border-[#221a1d]">
              <button
                type="button"
                onClick={() => {
                  if (phase !== 'idle') return;
                  setIdleDrawingIndex((prev) => (prev + 1) % IDLE_DRAWINGS.length);
                  setFlapTick((t) => t + 1);
                  tarotAudio.playFlapClick(soundEnabled);
                }}
                disabled={phase !== 'idle'}
                aria-label={
                  phase === 'idle'
                    ? `${IDLE_DRAWINGS[idleDrawingIndex].label}. Toque para trocar o desenho.`
                    : `Carta no visor: ${flapLabel}`
                }
                className={`relative w-full h-[96px] sm:h-[112px] rounded-xl overflow-hidden bg-[#fcf8ee] border-[1.5px] border-[#221a1d] shadow-[2px_3px_0_rgba(34,26,29,0.12)] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b33d4b] ${
                  phase === 'idle' ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-4 bg-[#221a1d] rounded-r-sm z-20"
                />
                <span
                  aria-hidden="true"
                  className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-4 bg-[#221a1d] rounded-l-sm z-20"
                />
                <div
                  key={phase === 'idle' ? `art-${idleDrawingIndex}-${flapTick}` : `txt-${flapTick}`}
                  className={`w-full h-full px-5 flex items-center justify-center text-center ${
                    !prefersReducedMotion && (phase === 'consulting' || phase === 'idle')
                      ? 'animate-tarot-flap'
                      : ''
                  }`}
                >
                  {phase === 'idle' ? (
                    IDLE_DRAWINGS[idleDrawingIndex].render()
                  ) : (
                    <span className="font-tarot-hand text-[36px] sm:text-[44px] font-bold text-[#221a1d] leading-none block truncate">
                      {flapLabel}
                    </span>
                  )}
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] bg-[#221a1d]/22 z-10"
                />
              </button>

              <div className="mt-2 flex items-center justify-between px-1 text-[10px] font-mono uppercase tracking-[0.14em] text-[#4b3538]">
                <span aria-hidden="true">✦ ☾ ✦</span>
                <span>Arcanos Maiores &amp; Menores</span>
              </div>
            </div>
          </div>

          {/* Controles abertos direto no papel da cédula */}
          <div className="max-w-[440px] mx-auto">
            {(phase === 'idle' || phase === 'consulting') && (
              <div className="space-y-4">
                <div>
                  <div className="flex items-baseline justify-between gap-2 mb-1">
                    <label
                      htmlFor="tarot-question-input"
                      className="font-tarot-serif text-[17px] font-semibold text-[#221a1d]"
                    >
                      Sua pergunta ou intenção
                    </label>
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#b33d4b]">
                      opcional
                    </span>
                  </div>
                  <input
                    id="tarot-question-input"
                    type="text"
                    maxLength={140}
                    disabled={phase === 'consulting'}
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="No que devo prestar atenção hoje?"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#fcf8ee] border-[1.5px] border-[#221a1d] text-[15px] text-[#221a1d] placeholder:text-[#8d7477] focus:outline-none focus:ring-2 focus:ring-[#b33d4b] disabled:opacity-60"
                  />
                </div>

                <p className="text-center font-tarot-serif italic text-[16.5px] text-[#4b373a]">
                  Respire, concentre-se na sua pergunta e aperte o botão.
                </p>

                <button
                  type="button"
                  onClick={handleConsult}
                  disabled={phase === 'consulting'}
                  className="tarot-button-physical w-full py-3.5 px-5 rounded-xl bg-[#e3bcc7] hover:bg-[#dbaec0] font-tarot-serif text-[19px] font-bold tracking-[0.05em] text-[#1f1619] cursor-pointer disabled:opacity-75 disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b33d4b]"
                >
                  {phase === 'consulting'
                    ? 'Consultando o Tarot...'
                    : '✶ Consultar o Tarot ✶'}
                </button>

                {phase === 'consulting' && (
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={finalizeReveal}
                      className="font-mono text-xs underline underline-offset-4 text-[#7c3543] hover:text-[#221a1d] cursor-pointer px-2 py-1"
                    >
                      Revelar agora
                    </button>
                  </div>
                )}
              </div>
            )}

            {phase === 'revealed' && (
              <div className="space-y-3.5 text-center py-1">
                <p className="font-tarot-serif text-[20px] font-semibold text-[#221a1d]">
                  Imprimir seu recibo desta leitura?
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handlePrintReceipt}
                    className="tarot-button-physical py-3 px-4 rounded-xl bg-[#e3bcc7] text-[#1f1619] font-mono text-xs font-bold uppercase tracking-[0.14em] cursor-pointer"
                  >
                    Sim
                  </button>
                  <button
                    type="button"
                    onClick={handleDeclineReceipt}
                    className="tarot-button-brass py-3 px-4 rounded-xl bg-[#fcf8ee] text-[#221a1d] font-mono text-xs font-bold uppercase tracking-[0.14em] cursor-pointer"
                  >
                    Não
                  </button>
                </div>
              </div>
            )}

            {phase === 'printing' && (
              <div className="py-3 text-center space-y-1">
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#395547] font-semibold">
                  Alimentando papel térmico{animatedDots}
                </p>
                <p className="font-tarot-serif italic text-[17px] text-[#4b373a]">
                  Seu recibo está saindo da fenda abaixo.
                </p>
              </div>
            )}

            {phase === 'receipt_ready' && (
              <div className="space-y-3 text-center">
                <p className="font-tarot-serif text-[19px] font-semibold text-[#221a1d]">
                  Recibo pronto logo abaixo.
                </p>
                <button
                  type="button"
                  onClick={handleNewConsultation}
                  className="tarot-button-physical w-full py-3 px-5 rounded-xl bg-[#e3bcc7] text-[#1f1619] font-mono text-xs font-bold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Nova consulta
                </button>
              </div>
            )}

            {phase === 'receipt_declined' && (
              <div className="space-y-3 text-center">
                <p className="font-tarot-serif italic text-[20px] text-[#221a1d]">
                  Até a próxima...
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleBackToResult}
                    className="tarot-button-brass py-3 px-4 rounded-xl bg-[#fcf8ee] text-[#221a1d] font-mono text-xs uppercase tracking-[0.12em] cursor-pointer"
                  >
                    Voltar ao resultado
                  </button>
                  <button
                    type="button"
                    onClick={handleNewConsultation}
                    className="tarot-button-physical py-3 px-4 rounded-xl bg-[#e3bcc7] text-[#1f1619] font-mono text-xs font-bold uppercase tracking-[0.12em] cursor-pointer"
                  >
                    Nova consulta
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Fenda inferior discreta + ornamento de rodapé da cédula */}
          <div className="max-w-[440px] mx-auto mt-6">
            <div
              aria-hidden="true"
              className="h-2.5 rounded-full bg-[#221a1d] shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)]"
            />
            <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-[#6d5357]">
              <span>✶ reflexão</span>
              <span className="font-tarot-hand text-[19px] normal-case tracking-normal text-[#221a1d] leading-none">
                tarot
              </span>
              <span>recibo ✶</span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
       * RECIBO TÉRMICO SAINDO DA FENDA
       * ===================================================== */}
      {(phase === 'printing' || phase === 'receipt_ready') &&
        currentReading &&
        currentCard && (
          <div
            ref={receiptSlotRef}
            className="mx-auto max-w-[380px] -mt-5 pt-2 pb-2 px-2 overflow-hidden"
          >
            <TarotReceipt
              reading={currentReading}
              card={currentCard}
              animatePrint={phase === 'printing' && !prefersReducedMotion}
            />

            {phase === 'receipt_ready' && (
              <div className="mt-5 space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => void handleDownloadPNG()}
                    className="tarot-button-brass inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#fcf8ee] text-[#221a1d] font-mono text-xs cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Baixar PNG</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleShare()}
                    className="tarot-button-brass inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#fcf8ee] text-[#221a1d] font-mono text-xs cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Compartilhar</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNativePrint}
                    className="tarot-button-brass inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#fcf8ee] text-[#221a1d] font-mono text-xs cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Imprimir recibo</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNewConsultation}
                    className="tarot-button-physical inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#e3bcc7] text-[#1f1619] font-mono text-xs font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Nova consulta</span>
                  </button>
                </div>

                {actionFeedback && (
                  <p
                    role="status"
                    className="text-center font-mono text-xs text-[#395547] font-semibold"
                  >
                    {actionFeedback}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

      {/* =====================================================
       * RESULTADO REVELADO DA CARTA
       * ===================================================== */}
      {currentCard && currentReading && (
        <section
          ref={resultRef}
          aria-label={`Resultado da consulta: ${currentCard.name}`}
          className="tarot-parchment animate-tarot-card-emerge rounded-[20px] border-2 border-[#221a1d] p-5 sm:p-8 shadow-[5px_5px_0_rgba(34,26,29,0.12)]"
        >
          <div className="grid grid-cols-1 md:grid-cols-[248px_1fr] gap-7 items-start">
            <TarotCardArt card={currentCard} orientation={currentReading.orientation} />

            <div className="space-y-4">
              <div className="space-y-2 border-b border-dashed border-[#221a1d]/35 pb-4">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em]">
                  <span className="text-[#5e4749]">
                    Arcano {currentCard.arcana}
                    {currentCard.suit ? ` · ${currentCard.suit}` : ''}
                  </span>
                  <span
                    className={`px-2 py-0.5 font-semibold ${
                      isReversed
                        ? 'tarot-ink-stamp'
                        : 'text-[#395547] border border-dashed border-[#395547]/55'
                    }`}
                  >
                    {isReversed ? 'Invertida' : 'Normal / Direita'}
                  </span>
                </div>

                <h2 className="font-tarot-script text-[46px] sm:text-[54px] text-[#221a1d] leading-[0.95]">
                  {currentCard.name}
                </h2>

                <div className="pt-1 flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs text-[#4f3c3e]">
                  <span>
                    <strong className="text-[#221a1d]">Elemento:</strong>{' '}
                    {currentCard.element}
                  </span>
                  {currentCard.astrology && (
                    <span>
                      <strong className="text-[#221a1d]">Correspondência:</strong>{' '}
                      {currentCard.astrology}
                    </span>
                  )}
                </div>
              </div>

              {currentReading.question.trim() && (
                <div className="border-l-2 border-[#b33d4b]/70 pl-4 py-0.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8d3c49]">
                    Sua pergunta / intenção
                  </p>
                  <p className="font-tarot-serif italic text-[19px] text-[#221a1d] mt-0.5">
                    “{currentReading.question.trim()}”
                  </p>
                </div>
              )}

              <div>
                <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7a5b5f] mb-1">
                  Palavras-chave ({isReversed ? 'invertida' : 'normal'})
                </h3>
                <p className="font-tarot-serif text-[21px] font-semibold text-[#221a1d]">
                  {activeKeywords.join('  ·  ')}
                </p>
              </div>

              <div>
                <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7a5b5f] mb-1">
                  Interpretação
                </h3>
                <p className="text-[15.5px] leading-relaxed text-[#2d2326]">
                  {activeMeaning}
                </p>
              </div>

              <div className="rounded-xl bg-[#f1dde2]/80 border-[1.5px] border-[#221a1d]/75 p-4">
                <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7d3643] mb-1">
                  Conselho prático / reflexão
                </h3>
                <p className="font-tarot-serif italic text-[20px] leading-snug text-[#221a1d]">
                  {currentCard.advice}
                </p>
              </div>

              {phase === 'revealed' && (
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handlePrintReceipt}
                    className="tarot-button-physical py-2.5 px-4 rounded-xl bg-[#e3bcc7] text-[#1f1619] font-mono text-xs font-semibold uppercase tracking-[0.1em] inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Imprimir recibo
                  </button>
                  <button
                    type="button"
                    onClick={handleNewConsultation}
                    className="tarot-button-brass py-2.5 px-4 rounded-xl bg-[#fcf8ee] text-[#221a1d] font-mono text-xs uppercase tracking-[0.1em] inline-flex items-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Nova consulta
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================
       * LEITURAS RECENTES (LOCALSTORAGE ONLY)
       * ===================================================== */}
      <section
        aria-label="Leituras recentes salvas neste aparelho"
        className="tarot-parchment rounded-[20px] border-[1.5px] border-[#221a1d]/75 p-5 shadow-[3px_3px_0_rgba(34,26,29,0.08)]"
      >
        <div className="flex items-center justify-between gap-3 mb-3.5 pb-2 border-b border-dashed border-[#221a1d]/25">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#221a1d]" />
            <h2 className="font-tarot-serif text-xl font-bold text-[#221a1d]">
              Leituras recentes
            </h2>
          </div>

          {history.length > 0 && !confirmClearHistory && (
            <button
              type="button"
              onClick={() => setConfirmClearHistory(true)}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#6a4c50] hover:text-[#b33d4b] transition-colors cursor-pointer rounded px-2 py-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Apagar</span>
            </button>
          )}

          {confirmClearHistory && (
            <div className="flex items-center gap-2 font-mono text-[11px]">
              <button
                type="button"
                onClick={handleClearHistory}
                className="px-2.5 py-1 rounded-md bg-[#b33d4b] text-white cursor-pointer"
              >
                Confirmar
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearHistory(false)}
                className="px-2.5 py-1 rounded-md bg-[#fcf8ee] border border-[#221a1d]/50 text-[#221a1d] cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>

        {history.length === 0 ? (
          <p className="font-tarot-serif italic text-[17px] text-[#5c4548]">
            Suas próximas consultas ficam guardadas apenas neste aparelho.
          </p>
        ) : (
          <ul className="divide-y divide-dashed divide-[#221a1d]/22">
            {history.slice(0, 10).map((item) => {
              const isSelected = currentReading?.id === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleOpenHistoryReading(item)}
                    className={`w-full px-2 py-2.5 rounded-lg flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#efd5da] text-[#221a1d]'
                        : 'hover:bg-[#f2e2e4]/70 text-[#221a1d]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-tarot-serif text-[19px] font-bold truncate">
                        {item.cardName}
                        <span
                          className={`ml-2 font-mono text-[10px] uppercase tracking-[0.12em] font-semibold ${
                            item.orientation === 'invertida'
                              ? 'text-[#b33d4b]'
                              : 'text-[#395547]'
                          }`}
                        >
                          {item.orientation === 'invertida' ? 'Invertida' : 'Normal'}
                        </span>
                      </p>
                      {item.question && (
                        <p className="text-xs text-[#694f52] italic truncate">
                          “{item.question}”
                        </p>
                      )}
                    </div>
                    <span className="font-mono text-[11px] text-[#694f52] whitespace-nowrap shrink-0 tabular-nums">
                      {formatTarotShortDate(item.createdAt)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <footer className="text-center pb-2">
        <p className="font-mono text-[10px] leading-relaxed text-[#6b5356] max-w-[500px] mx-auto">
          O Tarot é oferecido como reflexão simbólica e entretenimento. Suas perguntas e histórico ficam exclusivamente no seu aparelho.
        </p>
      </footer>
    </div>
  );
}
