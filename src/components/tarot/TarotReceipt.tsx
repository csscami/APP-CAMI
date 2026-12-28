import React from 'react';
import { TarotCardData, TarotReading } from '../../types/tarot';
import { formatTarotDateTime } from '../../utils/tarotReceipt';

interface TarotReceiptProps {
  reading: TarotReading;
  card: TarotCardData;
  animatePrint?: boolean;
}

/**
 * Recibo térmico estilo papel envelhecido com tinta preta e carimbo vermelho-rosa
 * discreto (alinhado às referências zine/coquette).
 */
export function TarotReceipt({
  reading,
  card,
  animatePrint = false,
}: TarotReceiptProps) {
  const isReversed = reading.orientation === 'invertida';
  const keywords = isReversed ? card.keywordsReversed : card.keywordsNormal;
  const summary = isReversed
    ? card.receiptSummaryReversed
    : card.receiptSummaryNormal;

  return (
    <div
      className={`tarot-receipt-printable w-full max-w-[332px] mx-auto ${
        animatePrint ? 'animate-tarot-receipt-print' : ''
      }`}
    >
      <div className="tarot-zigzag-top" aria-hidden="true" />
      <article
        aria-label={`Recibo da leitura: ${card.name}`}
        className="tarot-receipt-paper font-mono text-[#231b1e] px-6 py-5 text-[12px] leading-relaxed"
      >
        <header className="text-center pb-3 border-b border-dashed border-[#8a756f]/60">
          <p className="text-[13px] font-bold tracking-[0.16em] text-[#231b1e]">
            ✶ MÁQUINA DE TAROT ✶
          </p>
          <p className="text-[10.5px] text-[#6a5554] mt-1 tabular-nums">
            {formatTarotDateTime(reading.createdAt)}
          </p>
          <p className="mt-1.5 inline-block px-2 py-0.5 text-[9.5px] font-semibold uppercase tarot-ink-stamp">
            {card.rankLabel} · {reading.id.slice(0, 6).toUpperCase()}
          </p>
        </header>

        {reading.question.trim() && (
          <section className="py-3 border-b border-dashed border-[#8a756f]/60">
            <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#7b5d62]">
              Pergunta / Intenção
            </p>
            <p className="mt-1 font-tarot-serif text-[16px] italic text-[#2c2123] break-words leading-snug">
              “{reading.question.trim()}”
            </p>
          </section>
        )}

        <section className="py-3.5 text-center border-b border-dashed border-[#8a756f]/60">
          <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#7b5d62]">
            Carta sorteada
          </p>
          <h3 className="mt-1 font-tarot-script text-[32px] leading-none text-[#231b1e]">
            {card.name}
          </h3>
          <p
            className={`mt-1.5 inline-block px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
              isReversed
                ? 'tarot-ink-stamp'
                : 'text-[#395547] border border-dashed border-[#395547]/50'
            }`}
          >
            {isReversed ? 'Invertida' : 'Normal / Direita'}
          </p>
        </section>

        <section className="py-3 space-y-1.5 text-[11px] border-b border-dashed border-[#8a756f]/60">
          <div className="flex justify-between gap-3">
            <span className="text-[#7b5d62] uppercase">Arcano</span>
            <span className="font-semibold text-right">
              {card.arcana}
              {card.suit ? ` · ${card.suit}` : ''}
            </span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[#7b5d62] uppercase">Elemento</span>
            <span className="font-semibold text-right">{card.element}</span>
          </div>
          {card.astrology && (
            <div className="flex justify-between gap-3">
              <span className="text-[#7b5d62] uppercase shrink-0">Astrologia</span>
              <span className="font-semibold text-right">{card.astrology}</span>
            </div>
          )}
        </section>

        <section className="py-3 space-y-2.5 border-b border-dashed border-[#8a756f]/60">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#7b5d62]">
              Palavras-chave
            </p>
            <p className="mt-0.5 font-semibold text-[#231b1e]">
              {keywords.join(' · ')}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#7b5d62]">
              Interpretação resumida
            </p>
            <p className="mt-0.5 text-[#302427]">{summary}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#7b5d62]">
              Conselho / Reflexão
            </p>
            <p className="mt-0.5 text-[#302427]">{card.advice}</p>
          </div>
        </section>

        <footer className="pt-3.5 text-center space-y-1">
          <p className="font-semibold text-[#36282b]">
            Até a próxima consulta.
          </p>
          <p className="text-[10px] text-[#7c6566]">
            Uso reflexivo e de entretenimento.
          </p>
        </footer>
      </article>
      <div className="tarot-zigzag-bottom" aria-hidden="true" />
    </div>
  );
}
