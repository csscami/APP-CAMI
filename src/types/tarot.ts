export type TarotArcana = 'Maior' | 'Menor';

export type TarotSuit = 'Copas' | 'Ouros' | 'Espadas' | 'Paus';

export type TarotOrientation = 'normal' | 'invertida';

export type TarotElement = 'Fogo' | 'Água' | 'Ar' | 'Terra' | 'Espírito';

export interface TarotCardData {
  /** Identificador único estável (ex.: "maior-00-o-louco", "copas-01-as") */
  id: string;
  /** Nome em português brasileiro */
  name: string;
  /** Arcano Maior ou Menor */
  arcana: TarotArcana;
  /** Naipe, apenas para Arcanos Menores */
  suit?: TarotSuit;
  /** Número da carta (0–21 para Maiores; 1–14 para Menores: 11 Pajem, 12 Cavaleiro, 13 Rainha, 14 Rei) */
  number: number;
  /** Numeral romano ou rótulo curto exibido na moldura (ex.: "XVII", "Ás", "Rainha") */
  rankLabel: string;
  /** Elemento correspondente */
  element: TarotElement;
  /** Correspondência astrológica, planeta ou signo, quando houver */
  astrology?: string;
  /**
   * URL opcional de imagem personalizada para substituir a ilustração vetorial.
   * Basta preencher com um caminho local (ex.: "/tarot/a-estrela.png") ou URL.
   */
  imageUrl?: string;
  /** Palavras-chave na posição normal */
  keywordsNormal: string[];
  /** Palavras-chave na posição invertida */
  keywordsReversed: string[];
  /** Interpretação original na posição normal */
  meaningNormal: string;
  /** Interpretação original na posição invertida */
  meaningReversed: string;
  /** Resumo curto para o recibo térmico (posição normal) */
  receiptSummaryNormal: string;
  /** Resumo curto para o recibo térmico (posição invertida) */
  receiptSummaryReversed: string;
  /** Conselho ou reflexão prática final */
  advice: string;
}

export interface TarotReading {
  id: string;
  cardId: string;
  cardName: string;
  orientation: TarotOrientation;
  question: string;
  createdAt: string; // ISO string
}
