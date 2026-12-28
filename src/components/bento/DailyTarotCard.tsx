import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { drawRandomTarotCard, getTarotCardById } from '../../data/tarotDeck';
import { TarotCardData, TarotOrientation } from '../../types/tarot';
import { TarotCardArt } from '../tarot/TarotCardArt';
import { recordTarotActivity } from '../../utils/recreioStorage';

const DAILY_TAROT_STORAGE_KEY = 'tarot_daily_card_v1';

interface DailyTarotRecord {
  date: string; // YYYY-MM-DD
  cardId: string;
  orientation: TarotOrientation;
}

interface DailyTarotCardProps {
  todayISO: string;
  onOpenTarotTab: () => void;
}

function loadDailyRecord(todayISO: string): DailyTarotRecord | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DAILY_TAROT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DailyTarotRecord>;
    if (
      parsed.date === todayISO &&
      typeof parsed.cardId === 'string' &&
      (parsed.orientation === 'normal' || parsed.orientation === 'invertida')
    ) {
      return parsed as DailyTarotRecord;
    }
    return null;
  } catch {
    return null;
  }
}

function saveDailyRecord(record: DailyTarotRecord): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DAILY_TAROT_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Armazenamento indisponível
  }
}

/**
 * Cartão "Carta do Dia" exibido na aba Início logo abaixo do cartão de boas-vindas,
 * com estética de papel envelhecido, rosa-pó e traço nanquim.
 */
export function DailyTarotCard({ todayISO, onOpenTarotTab }: DailyTarotCardProps) {
  const [record, setRecord] = useState<DailyTarotRecord | null>(() =>
    loadDailyRecord(todayISO)
  );
  const [card, setCard] = useState<TarotCardData | null>(() => {
    const initial = loadDailyRecord(todayISO);
    return initial ? getTarotCardById(initial.cardId) ?? null : null;
  });

  useEffect(() => {
    const stored = loadDailyRecord(todayISO);
    setRecord(stored);
    setCard(stored ? getTarotCardById(stored.cardId) ?? null : null);
  }, [todayISO]);

  const handleDrawToday = () => {
    const drawn = drawRandomTarotCard();
    const nextRecord: DailyTarotRecord = {
      date: todayISO,
      cardId: drawn.card.id,
      orientation: drawn.orientation,
    };
    saveDailyRecord(nextRecord);
    setRecord(nextRecord);
    setCard(drawn.card);
    recordTarotActivity({
      kind: 'daily',
      cardName: drawn.card.name,
      date: todayISO,
    });
  };

  const isReversed = record?.orientation === 'invertida';
  const summary =
    card && record
      ? isReversed
        ? card.receiptSummaryReversed
        : card.receiptSummaryNormal
      : '';
  const keywords =
    card && record
      ? isReversed
        ? card.keywordsReversed
        : card.keywordsNormal
      : [];

  return (
    <section
      aria-label="Carta do Dia"
      className="tarot-parchment relative overflow-hidden rounded-[22px] text-[#231b1e] border-[1.5px] border-[#241b1e]/80 shadow-[4px_4px_0_rgba(36,27,30,0.08),0_8px_22px_rgba(92,56,68,0.08)] p-5"
    >
      {/* Estrelinhas riscadas à mão no canto */}
      <svg
        viewBox="0 0 36 36"
        className="pointer-events-none absolute -bottom-2 -right-2 w-14 h-14 text-[#d8a5b4]/45"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M18 3 L19.8 14.5 L30.5 9.5 L22.2 17.8 L32.5 23.5 L20.5 21.8 L18 33 L15.5 21.8 L3.5 23.5 L13.8 17.8 L5.5 9.5 L16.2 14.5 Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>

      <div className="relative z-10 flex items-center justify-between gap-2 mb-3.5 pb-2 border-b border-dashed border-[#241b1e]/30">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="text-[#a43b49] text-sm">
            ✶
          </span>
          <h2 className="font-tarot-serif text-lg font-bold tracking-wide text-[#231b1e]">
            Carta do Dia
          </h2>
        </div>

        <button
          type="button"
          onClick={onOpenTarotTab}
          className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[#7c3745] hover:text-[#231b1e] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a43b49] rounded px-1.5 py-0.5"
        >
          <span>Abrir Tarot</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {!card || !record ? (
        <div className="relative z-10 flex items-center gap-4">
          {/* Verso delicado em rosa-pó e traço nanquim */}
          <div
            aria-hidden="true"
            className="w-[74px] h-[116px] shrink-0 rounded-xl bg-[#f1dce0] border-[1.5px] border-[#241b1e] shadow-[3px_3px_0_rgba(36,27,30,0.12)] flex items-center justify-center p-1.5"
          >
            <div className="w-full h-full rounded-lg border border-dashed border-[#241b1e]/55 flex items-center justify-center">
              <span className="font-tarot-serif text-2xl text-[#241b1e]/75">✶</span>
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-2.5">
            <p className="font-tarot-serif italic text-[17.5px] leading-snug text-[#3f2f32]">
              Respire por um instante e revele o símbolo que acompanha o seu dia.
            </p>
            <button
              type="button"
              onClick={handleDrawToday}
              className="tarot-button-physical py-2 px-4 rounded-xl bg-[#d99eb0] text-[#1e1518] font-mono text-[11px] font-bold uppercase tracking-[0.1em] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a43b49]"
            >
              Revelar carta
            </button>
          </div>
        </div>
      ) : (
        <div className="relative z-10 flex items-start gap-4">
          <div className="w-[82px] h-[132px] shrink-0 overflow-hidden rounded-[8px]">
            <div className="w-[220px] origin-top-left scale-[0.3727]">
              <TarotCardArt
                card={card}
                orientation={record.orientation}
                showCaption={false}
              />
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-1.5">
            <div>
              <p
                className={`font-mono text-[10px] uppercase tracking-[0.14em] font-semibold ${
                  isReversed ? 'text-[#a43b49]' : 'text-[#395547]'
                }`}
              >
                {isReversed ? 'Invertida' : 'Normal'} · {card.element}
              </p>
              <h3 className="font-tarot-script text-[32px] text-[#231b1e] leading-[0.95] mt-0.5">
                {card.name}
              </h3>
            </div>

            <p className="font-tarot-serif text-[15.5px] leading-snug text-[#342629]">
              {summary}
            </p>

            <p className="font-mono text-[10px] text-[#7a5b5f] truncate">
              {keywords.slice(0, 3).join(' · ')}
            </p>

            <p className="text-[12.5px] italic text-[#4c373a] border-l-2 border-[#a43b49]/55 pl-2.5 leading-snug">
              {card.advice}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
