import { TarotCardData, TarotOrientation } from '../types/tarot';
import { MAJOR_ARCANA } from './tarotMajorArcana';
import { MINOR_COPAS_OUROS } from './tarotMinorCopasOuros';
import { MINOR_ESPADAS_PAUS } from './tarotMinorEspadasPaus';

/**
 * Baralho completo de Tarot com as 78 cartas:
 * - 22 Arcanos Maiores
 * - 56 Arcanos Menores (14 Copas, 14 Ouros, 14 Espadas, 14 Paus)
 *
 * Para substituir a ilustração vetorial de qualquer carta por uma arte própria,
 * basta adicionar a propriedade `imageUrl: "/caminho/da-imagem.png"` no objeto
 * correspondente dentro de `tarotMajorArcana.ts`, `tarotMinorCopasOuros.ts` ou
 * `tarotMinorEspadasPaus.ts`.
 */
export const TAROT_DECK: TarotCardData[] = [
  ...MAJOR_ARCANA,
  ...MINOR_COPAS_OUROS,
  ...MINOR_ESPADAS_PAUS,
];

const TAROT_CARD_MAP = new Map<string, TarotCardData>(
  TAROT_DECK.map((card) => [card.id, card])
);

export function getTarotCardById(id: string): TarotCardData | undefined {
  return TAROT_CARD_MAP.get(id);
}

/** Gera inteiro aleatório uniforme em [0, max) usando Web Crypto quando disponível. */
function getSecureRandomInt(max: number): number {
  if (max <= 1) return 0;
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const limit = Math.floor(0xffffffff / max) * max;
    const buffer = new Uint32Array(1);
    let value = 0;
    do {
      window.crypto.getRandomValues(buffer);
      value = buffer[0];
    } while (value >= limit);
    return value % max;
  }
  return Math.floor(Math.random() * max);
}

/** Sorteia aleatoriamente uma das 78 cartas e sua orientação (normal ou invertida). */
export function drawRandomTarotCard(): {
  card: TarotCardData;
  orientation: TarotOrientation;
} {
  const index = getSecureRandomInt(TAROT_DECK.length);
  const orientationBit = getSecureRandomInt(2);
  return {
    card: TAROT_DECK[index],
    orientation: orientationBit === 0 ? 'normal' : 'invertida',
  };
}

/** Embaralha uma cópia das cartas para alimentar a animação do visor split-flap. */
export function getShuffledDeckNames(excludeName?: string): string[] {
  const names = TAROT_DECK.map((c) => c.name).filter((n) => n !== excludeName);
  for (let i = names.length - 1; i > 0; i--) {
    const j = getSecureRandomInt(i + 1);
    const tmp = names[i];
    names[i] = names[j];
    names[j] = tmp;
  }
  return names;
}
