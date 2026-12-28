import React, { useState } from 'react';
import { TarotCardData, TarotOrientation, TarotSuit } from '../../types/tarot';

interface TarotCardArtProps {
  card: TarotCardData;
  orientation: TarotOrientation;
  className?: string;
  showCaption?: boolean;
}

const SUIT_PALETTE: Record<
  TarotSuit,
  { ink: string; wash: string; secondary: string; bg: string }
> = {
  Copas: {
    ink: '#241b1e',
    wash: '#dfaeb9',
    secondary: '#9ab3c2',
    bg: '#f4e8ea',
  },
  Ouros: {
    ink: '#261f1b',
    wash: '#d5be98',
    secondary: '#9eb4a8',
    bg: '#f3ece0',
  },
  Espadas: {
    ink: '#1f1d21',
    wash: '#a7bac7',
    secondary: '#d8b7c0',
    bg: '#eaeef0',
  },
  Paus: {
    ink: '#291e1c',
    wash: '#d9aba0',
    secondary: '#b8a38d',
    bg: '#f3e9e4',
  },
};

/** Estrelinha/margarida riscada à mão no estilo da referência zine. */
function InkStarburst({
  x,
  y,
  r = 6,
  color = '#241b1e',
  opacity = 0.72,
}: {
  x: number;
  y: number;
  r?: number;
  color?: string;
  opacity?: number;
}) {
  return (
    <g transform={`translate(${x}, ${y})`} opacity={opacity}>
      {[0, 45, 90, 135].map((deg) => (
        <line
          key={deg}
          x1={-r}
          y1="0"
          x2={r}
          y2="0"
          stroke={color}
          strokeWidth="1.05"
          strokeLinecap="round"
          transform={`rotate(${deg})`}
        />
      ))}
    </g>
  );
}

/** Ícone delicado aquarelado + traço nanquim para os 4 naipes. */
function SuitGlyph({
  suit,
  x,
  y,
  scale = 1,
  ink,
  wash,
  secondary,
}: {
  suit: TarotSuit;
  x: number;
  y: number;
  scale?: number;
  ink: string;
  wash: string;
  secondary: string;
}) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {suit === 'Copas' && (
        <g>
          <path
            d="M-11,-11 L11,-11 L9,0 C8,6 4,9 0,9 C-4,9 -8,6 -9,0 Z"
            fill={wash}
            stroke={ink}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M-8,-6 C-4,-3 4,-3 8,-6" fill="none" stroke={secondary} strokeWidth="1.4" />
          <line x1="0" y1="9" x2="0" y2="15" stroke={ink} strokeWidth="1.5" />
          <path d="M-7,15.5 C-3,13 3,13 7,15.5 Z" fill={wash} stroke={ink} strokeWidth="1.2" />
          <circle cx="-4" cy="-15" r="1.4" fill={wash} opacity="0.9" />
          <circle cx="4" cy="-17" r="1.1" fill={secondary} opacity="0.9" />
        </g>
      )}
      {suit === 'Ouros' && (
        <g>
          <circle r="12.5" fill={wash} stroke={ink} strokeWidth="1.35" />
          <circle r="9.4" fill="none" stroke={ink} strokeWidth="0.7" strokeDasharray="2 1.8" opacity="0.65" />
          <path
            d="M0,-7.5 L2.1,-2.2 L7.5,-2.2 L3.1,1.2 L4.8,6.8 L0,3.4 L-4.8,6.8 L-3.1,1.2 L-7.5,-2.2 L-2.1,-2.2 Z"
            fill="#f7f0e1"
            stroke={ink}
            strokeWidth="0.95"
            strokeLinejoin="round"
          />
        </g>
      )}
      {suit === 'Espadas' && (
        <g>
          <path
            d="M0,-17 L4.2,-8 L2.2,7 L-2.2,7 L-4.2,-8 Z"
            fill={wash}
            stroke={ink}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <line x1="0" y1="-14" x2="0" y2="6.5" stroke={ink} strokeWidth="0.8" opacity="0.65" />
          <path d="M-9.5,7 C-4,5.5 4,5.5 9.5,7" fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="0" y1="7" x2="0" y2="15" stroke={ink} strokeWidth="2.2" />
          <circle cx="0" cy="16.5" r="2.4" fill={secondary} stroke={ink} strokeWidth="1.1" />
        </g>
      )}
      {suit === 'Paus' && (
        <g>
          <path
            d="M-2.2,16 L-1.6,-15 L1.8,-15 L2.4,16 Z"
            fill={wash}
            stroke={ink}
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path
            d="M2,-3 C7,-5 8,-9.5 4.2,-10 C1.6,-8 1.6,-5 2,-3 Z"
            fill={secondary}
            stroke={ink}
            strokeWidth="1"
          />
          <path
            d="M-2,4.5 C-7,2.5 -8,-2 -4.2,-2.5 C-1.6,-0.5 -1.6,2.5 -2,4.5 Z"
            fill={secondary}
            stroke={ink}
            strokeWidth="1"
          />
          <ellipse cx="0" cy="-14" rx="4.4" ry="2.6" fill={secondary} stroke={ink} strokeWidth="1" />
        </g>
      )}
    </g>
  );
}

/** Posições clássicas simétricas dos pips de 1 a 10. */
function getPipPositions(number: number): Array<{ x: number; y: number; flip?: boolean }> {
  switch (number) {
    case 1:
      return [{ x: 90, y: 108 }];
    case 2:
      return [
        { x: 90, y: 66 },
        { x: 90, y: 152, flip: true },
      ];
    case 3:
      return [
        { x: 90, y: 56 },
        { x: 90, y: 108 },
        { x: 90, y: 162, flip: true },
      ];
    case 4:
      return [
        { x: 56, y: 68 },
        { x: 124, y: 68 },
        { x: 56, y: 152, flip: true },
        { x: 124, y: 152, flip: true },
      ];
    case 5:
      return [
        { x: 54, y: 62 },
        { x: 126, y: 62 },
        { x: 90, y: 108 },
        { x: 54, y: 158, flip: true },
        { x: 126, y: 158, flip: true },
      ];
    case 6:
      return [
        { x: 56, y: 60 },
        { x: 124, y: 60 },
        { x: 56, y: 108 },
        { x: 124, y: 108 },
        { x: 56, y: 158, flip: true },
        { x: 124, y: 158, flip: true },
      ];
    case 7:
      return [
        { x: 54, y: 56 },
        { x: 126, y: 56 },
        { x: 90, y: 82 },
        { x: 54, y: 112 },
        { x: 126, y: 112 },
        { x: 54, y: 162, flip: true },
        { x: 126, y: 162, flip: true },
      ];
    case 8:
      return [
        { x: 54, y: 54 },
        { x: 126, y: 54 },
        { x: 90, y: 82 },
        { x: 54, y: 108 },
        { x: 126, y: 108 },
        { x: 90, y: 136, flip: true },
        { x: 54, y: 164, flip: true },
        { x: 126, y: 164, flip: true },
      ];
    case 9:
      return [
        { x: 52, y: 52 },
        { x: 128, y: 52 },
        { x: 52, y: 90 },
        { x: 128, y: 90 },
        { x: 90, y: 108 },
        { x: 52, y: 128, flip: true },
        { x: 128, y: 128, flip: true },
        { x: 52, y: 166, flip: true },
        { x: 128, y: 166, flip: true },
      ];
    default:
      return [
        { x: 52, y: 48 },
        { x: 128, y: 48 },
        { x: 90, y: 72 },
        { x: 52, y: 96 },
        { x: 128, y: 96 },
        { x: 52, y: 124, flip: true },
        { x: 128, y: 124, flip: true },
        { x: 90, y: 148, flip: true },
        { x: 52, y: 170, flip: true },
        { x: 128, y: 170, flip: true },
      ];
  }
}

/**
 * Emblemas exclusivos dos 22 Arcanos Maiores com estética de gravura aquarelada
 * em nanquim preto, rosa-pó, sálvia, azul desbotado e preto fosco noturno
 * (diretamente inspirada nas referências enviadas).
 */
function MajorArcanaEmblem({ number }: { number: number }) {
  const ink = '#211a1d';
  const blush = '#dfa8b6';
  const softPink = '#edd0d8';
  const sage = '#9fb5aa';
  const sky = '#a4bcc9';
  const ochre = '#c9ae82';
  const cream = '#f6eedc';

  switch (number) {
    case 0: // O Louco — rosa branca, colina suave, sol pálido e borboletas/estrelinhas
      return (
        <g>
          <rect x="14" y="14" width="152" height="192" fill={sky} opacity="0.28" />
          <circle cx="122" cy="54" r="24" fill={ochre} opacity="0.48" />
          <circle cx="122" cy="54" r="14" fill={cream} stroke={ink} strokeWidth="1.2" />
          <path d="M14,186 Q66,126 116,154 T166,138 L166,206 L14,206 Z" fill={blush} opacity="0.46" stroke={ink} strokeWidth="1.15" />
          <line x1="68" y1="68" x2="112" y2="152" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M62,74 C52,96 76,104 82,82 Z" fill={softPink} stroke={ink} strokeWidth="1.3" />
          <circle cx="56" cy="116" r="10" fill={cream} stroke={ink} strokeWidth="1.2" />
          <circle cx="56" cy="116" r="3" fill={blush} />
          <InkStarburst x={46} y={48} r={5} />
          <InkStarburst x={92} y={38} r={3.5} opacity={0.5} />
        </g>
      );
    case 1: // O Mago — infinito à mão livre e mesa com 4 símbolos em aquarela
      return (
        <g>
          <rect x="14" y="14" width="152" height="192" fill={softPink} opacity="0.34" />
          <path d="M56,48 C56,33 83,33 90,48 C97,63 124,63 124,48 C124,33 97,33 90,48 C83,63 56,63 56,48 Z" fill="none" stroke={ink} strokeWidth="1.8" />
          <line x1="90" y1="70" x2="90" y2="132" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="90" cy="68" r="5" fill={blush} stroke={ink} strokeWidth="1.2" />
          <rect x="30" y="138" width="120" height="8" fill={ochre} opacity="0.55" stroke={ink} strokeWidth="1.2" />
          <line x1="42" y1="146" x2="42" y2="188" stroke={ink} strokeWidth="1.6" />
          <line x1="138" y1="146" x2="138" y2="188" stroke={ink} strokeWidth="1.6" />
          <circle cx="52" cy="128" r="7" fill={ochre} opacity="0.7" stroke={ink} strokeWidth="1.15" />
          <path d="M72,133 L84,133 L82,122 L74,122 Z" fill={blush} stroke={ink} strokeWidth="1.1" />
          <line x1="108" y1="134" x2="108" y2="114" stroke={ink} strokeWidth="1.4" />
          <line x1="102" y1="128" x2="114" y2="128" stroke={ink} strokeWidth="1.4" />
          <line x1="126" y1="135" x2="132" y2="116" stroke={ink} strokeWidth="1.5" strokeLinecap="round" />
          <InkStarburst x={34} y={42} r={5} />
          <InkStarburst x={144} y={48} r={4.5} />
        </g>
      );
    case 2: // A Sacerdotisa — véu noturno, colunas e lua crescente delicada
      return (
        <g>
          <rect x="14" y="14" width="152" height="192" fill="#1d191c" />
          <rect x="26" y="26" width="18" height="168" fill={cream} opacity="0.88" stroke={ink} strokeWidth="1" />
          <rect x="136" y="26" width="18" height="168" fill={cream} opacity="0.22" stroke={cream} strokeWidth="0.9" />
          <path d="M44,58 C72,38 108,38 136,58 L136,184 C108,166 72,166 44,184 Z" fill={blush} opacity="0.16" />
          <circle cx="90" cy="100" r="28" fill={cream} />
          <circle cx="101" cy="92" r="23" fill="#1d191c" />
          <path d="M84,142 C84,132 96,132 96,142 C96,152 84,152 84,142 Z" fill={blush} opacity="0.85" />
          <InkStarburst x={64} y={46} r={5} color={cream} opacity={0.8} />
          <InkStarburst x={118} y={54} r={4} color={cream} opacity={0.75} />
          <circle cx="62" cy="144" r="1.8" fill={cream} />
          <circle cx="120" cy="138" r="1.6" fill={cream} />
        </g>
      );
    case 3: // A Imperatriz — coroa floral, coração Vênus e trigo riscado
      return (
        <g>
          <rect x="14" y="14" width="152" height="192" fill={blush} opacity="0.32" />
          <circle cx="90" cy="112" r="54" fill={sage} opacity="0.28" />
          <path d="M48,78 L58,50 L74,70 L90,42 L106,70 L122,50 L132,78 Z" fill={cream} stroke={ink} strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="90" cy="120" r="22" fill={softPink} stroke={ink} strokeWidth="1.6" />
          <line x1="90" y1="142" x2="90" y2="178" stroke={ink} strokeWidth="1.6" />
          <line x1="74" y1="160" x2="106" y2="160" stroke={ink} strokeWidth="1.6" />
          <path d="M36,168 Q46,134 62,118" fill="none" stroke={ink} strokeWidth="1.2" />
          <path d="M144,168 Q134,134 118,118" fill="none" stroke={ink} strokeWidth="1.2" />
          <InkStarburst x={44} y={40} r={4.5} color={blush} opacity={0.95} />
          <InkStarburst x={136} y={42} r={4.5} color={blush} opacity={0.95} />
        </g>
      );
    case 4: // O Imperador — escudo traçado à mão e coroa geométrica
      return (
        <g>
          <rect x="14" y="14" width="152" height="192" fill={ochre} opacity="0.26" />
          <path d="M48,60 L132,60 L132,126 C132,162 90,184 90,184 C90,184 48,162 48,126 Z" fill={blush} opacity="0.58" stroke={ink} strokeWidth="1.7" />
          <path d="M90,78 L112,116 L68,116 Z" fill={cream} opacity="0.9" stroke={ink} strokeWidth="1.25" />
          <line x1="90" y1="116" x2="90" y2="156" stroke={ink} strokeWidth="1.8" />
          <line x1="74" y1="136" x2="106" y2="136" stroke={ink} strokeWidth="1.8" />
          <rect x="64" y="38" width="52" height="12" fill={cream} stroke={ink} strokeWidth="1.3" />
          <InkStarburst x={34} y={50} r={4} />
          <InkStarburst x={146} y={50} r={4} />
        </g>
      );
    case 5: // O Hierofante — arco de capela e chaves cruzadas
      return (
        <g>
          <rect x="14" y="14" width="152" height="192" fill={sage} opacity="0.22" />
          <path d="M36,184 L36,92 C36,52 144,52 144,92 L144,184" fill={cream} opacity="0.55" stroke={ink} strokeWidth="1.5" />
          <path d="M52,184 L52,96 C52,68 128,68 128,96 L128,184" fill={blush} opacity="0.22" stroke={ink} strokeWidth="0.9" strokeDasharray="3 3" />
          <line x1="90" y1="42" x2="90" y2="102" stroke={ink} strokeWidth="1.5" />
          <line x1="76" y1="60" x2="104" y2="60" stroke={ink} strokeWidth="1.5" />
          <line x1="80" y1="74" x2="100" y2="74" stroke={ink} strokeWidth="1.3" />
          <line x1="60" y1="166" x2="120" y2="116" stroke={ink} strokeWidth="2" strokeLinecap="round" />
          <line x1="120" y1="166" x2="60" y2="116" stroke={ink} strokeWidth="2" strokeLinecap="round" />
          <circle cx="58" cy="168" r="8" fill={ochre} opacity="0.7" stroke={ink} strokeWidth="1.3" />
          <circle cx="122" cy="168" r="8" fill={ochre} opacity="0.7" stroke={ink} strokeWidth="1.3" />
        </g>
      );
    case 6: // Os Enamorados — homenagem direta à estética de "The Lovers" da referência!
      return (
        <g>
          <rect x="14" y="14" width="152" height="192" fill={blush} opacity="0.46" />
          {/* Padrão delicado de pequenos corações sálvia no fundo */}
          {[32, 56, 80, 104, 128, 148].map((hx, idx) => (
            <path
              key={hx}
              d={`M${hx},${idx % 2 === 0 ? 32 : 44} c-3,-4 -7,0 0,6 c7,-6 3,-10 0,-6 z`}
              fill={sage}
              stroke={ink}
              strokeWidth="0.6"
              opacity="0.72"
            />
          ))}
          {/* Manto creme fofo envolvendo duas figuras estilizadas */}
          <path
            d="M28,194 C26,128 46,84 74,78 C86,60 112,58 128,74 C150,92 154,142 152,194 Z"
            fill={cream}
            stroke={ink}
            strokeWidth="1.4"
          />
          {/* Dois círculos suaves sugerindo encontro */}
          <circle cx="72" cy="96" r="15" fill={softPink} stroke={ink} strokeWidth="1.3" />
          <circle cx="106" cy="108" r="15" fill={sky} opacity="0.55" stroke={ink} strokeWidth="1.3" />
          {/* Rosa delicada central */}
          <line x1="90" y1="168" x2="90" y2="128" stroke={ink} strokeWidth="1.35" />
          <circle cx="90" cy="126" r="11" fill={blush} stroke={ink} strokeWidth="1.3" />
          <path d="M84,126 C86,120 94,120 96,126 C92,132 86,132 84,126 Z" fill="none" stroke={ink} strokeWidth="0.95" />
          <InkStarburst x={34} y={142} r={4} opacity={0.5} />
          <InkStarburst x={144} y={136} r={4} opacity={0.5} />
        </g>
      );
    case 7: // O Carro — dossel estrelado e rodas desenhadas à tinta
      return (
        <g>
          <rect x="14" y="14" width="152" height="192" fill={sky} opacity="0.32" />
          <path d="M40,86 L40,54 C40,38 140,38 140,54 L140,86 Z" fill="#231c20" />
          <InkStarburst x={68} y={62} r={4} color={cream} opacity={0.9} />
          <InkStarburst x={90} y={54} r={5} color={blush} opacity={0.95} />
          <InkStarburst x={112} y={62} r={4} color={cream} opacity={0.9} />
          <rect x="48" y="88" width="84" height="56" fill={cream} stroke={ink} strokeWidth="1.4" />
          <circle cx="90" cy="116" r="14" fill={blush} opacity="0.52" stroke={ink} strokeWidth="1.2" />
          <circle cx="52" cy="162" r="18" fill={cream} stroke={ink} strokeWidth="1.8" />
          <circle cx="128" cy="162" r="18" fill={cream} stroke={ink} strokeWidth="1.8" />
          <circle cx="52" cy="162" r="4" fill={ink} />
          <circle cx="128" cy="162" r="4" fill={ink} />
        </g>
      );
    case 8: // A Força — infinito delicado e sol rosado com estrela
      return (
        <g>
          <rect x="14" y="14" width="152" height="192" fill={softPink} opacity="0.38" />
          <path d="M56,48 C56,33 83,33 90,48 C97,63 124,63 124,48 C124,33 97,33 90,48 C83,63 56,63 56,48 Z" fill="none" stroke={ink} strokeWidth="1.6" />
          <circle cx="90" cy="122" r="42" fill={blush} opacity="0.55" stroke={ink} strokeWidth="1.2" strokeDasharray="3 2" />
          <circle cx="90" cy="122" r="28" fill={cream} stroke={ink} strokeWidth="1.4" />
          <InkStarburst x={90} y={122} r={16} color={ink} opacity={0.85} />
          <circle cx="90" cy="122" r="4.5" fill={blush} stroke={ink} strokeWidth="1.1" />
        </g>
      );
    case 9: // O Eremita — lanterna acesa na noite fosca de nanquim
      return (
        <g>
          <rect x="14" y="14" width="152" height="192" fill="#1e1a1c" />
          <circle cx="90" cy="104" r="46" fill={ochre} opacity="0.22" />
          <circle cx="90" cy="104" r="26" fill={cream} opacity="0.3" />
          <path d="M72,72 L108,72 L114,132 L66,132 Z" fill={cream} stroke={ink} strokeWidth="1.4" />
          <path d="M66,72 L90,50 L114,72 Z" fill={ochre} opacity="0.82" />
          <InkStarburst x={90} y={102} r={11} color={ink} opacity={0.85} />
          <line x1="90" y1="34" x2="90" y2="50" stroke={cream} strokeWidth="1.5" />
          <path d="M14,174 Q64,152 108,166 T166,154 L166,206 L14,206 Z" fill={blush} opacity="0.22" />
          <circle cx="42" cy="44" r="1.6" fill={cream} />
          <circle cx="136" cy="52" r="1.8" fill={cream} />
        </g>
      );
    case 10: // A Roda da Fortuna — roda delicada em nanquim sobre aquarela sálvia
      return (
        <g>
          <rect x="14" y="14" width="152" height="192" fill={ochre} opacity="0.22" />
          <circle cx="90" cy="108" r="54" fill={cream} opacity="0.72" stroke={ink} strokeWidth="1.7" />
          <circle cx="90" cy="108" r="42" fill={softPink} opacity="0.45" stroke={ink} strokeWidth="1.1" />
          <circle cx="90" cy="108" r="12" fill={cream} stroke={ink} strokeWidth="1.3" />
          {[0, 45, 90, 135].map((deg) => (
            <line key={deg} x1="90" y1="54" x2="90" y2="162" stroke={ink} strokeWidth="1.1" transform={`rotate(${deg} 90 108)`} />
          ))}
          <InkStarburst x={34} y={40} r={5} />
          <InkStarburst x={146} y={40} r={5} />
          <InkStarburst x={34} y={176} r={5} />
          <InkStarburst x={146} y={176} r={5} />
        </g>
      );
    case 11: // A Justiça — balança e espada fina aquareladas
      return (
        <g>
          <rect x="14" y="14" width="152" height="192" fill={sage} opacity="0.26" />
          <line x1="90" y1="30" x2="90" y2="178" stroke={ink} strokeWidth="2" strokeLinecap="round" />
          <path d="M90,26 L96,40 L84,40 Z" fill={sky} stroke={ink} strokeWidth="1.1" />
          <line x1="72" y1="146" x2="108" y2="146" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="42" y1="78" x2="138" y2="78" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M42,78 L28,118 L56,118 Z" fill="none" stroke={ink} strokeWidth="1.1" />
          <path d="M138,78 L124,118 L152,118 Z" fill="none" stroke={ink} strokeWidth="1.1" />
          <path d="M26,118 C26,130 58,130 58,118 Z" fill={blush} stroke={ink} strokeWidth="1.2" />
          <path d="M122,118 C122,130 154,130 154,118 Z" fill={blush} stroke={ink} strokeWidth="1.2" />
        </g>
      );
    case 12: // O Enforcado — arco simples e auréola de estrelinhas
      return (
        <g>
          <rect x="14" y="14" width="152" height="192" fill={sky} opacity="0.28" />
          <line x1="36" y1="44" x2="144" y2="44" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
          <line x1="48" y1="44" x2="48" y2="180" stroke={ink} strokeWidth="2.2" />
          <line x1="132" y1="44" x2="132" y2="180" stroke={ink} strokeWidth="2.2" />
          <line x1="90" y1="44" x2="90" y2="108" stroke={ink} strokeWidth="1.4" />
          <circle cx="90" cy="142" r="24" fill={blush} opacity="0.46" stroke={ink} strokeWidth="1" strokeDasharray="3 2" />
          <circle cx="90" cy="142" r="14" fill={cream} stroke={ink} strokeWidth="1.4" />
          <path d="M78,124 L102,124 L90,106 Z" fill={softPink} stroke={ink} strokeWidth="1.2" />
          <InkStarburst x={90} y={142} r={8} opacity={0.5} />
        </g>
      );
    case 13: // A Morte — rosa branca desabrochando sobre fundo escuro fosco
      return (
        <g>
          <rect x="14" y="14" width="152" height="192" fill="#211b1d" />
          <circle cx="90" cy="154" r="28" fill={blush} opacity="0.72" />
          <path d="M14,154 L166,154 L166,206 L14,206 Z" fill="#3a2930" />
          <circle cx="90" cy="94" r="26" fill={cream} stroke={ink} strokeWidth="1.3" />
          <path d="M90,74 C100,82 100,106 90,114 C80,106 80,82 90,74 Z" fill={softPink} opacity="0.8" />
          <path d="M70,94 C78,84 102,84 110,94 C102,104 78,104 70,94 Z" fill={softPink} opacity="0.7" />
          <circle cx="90" cy="94" r="4.5" fill={ochre} />
          <InkStarburst x={42} y={48} r={4.5} color={cream} opacity={0.78} />
          <InkStarburst x={138} y={54} r={4} color={cream} opacity={0.72} />
        </g>
      );
    case 14: // A Temperança — duas taças delicadas com fluxo azul-pálido
      return (
        <g>
          <rect x="14" y="14" width="152" height="192" fill={softPink} opacity="0.26" />
          <circle cx="90" cy="48" r="16" fill={ochre} opacity="0.55" stroke={ink} strokeWidth="1" />
          <path d="M40,174 C40,102 140,102 140,174" fill="none" stroke={sage} strokeWidth="1.8" opacity="0.65" />
          <path d="M46,84 L74,72 L78,94 L50,106 Z" fill={cream} stroke={ink} strokeWidth="1.3" />
          <path d="M106,126 L134,114 L138,136 L110,148 Z" fill={blush} stroke={ink} strokeWidth="1.3" />
          <path d="M74,88 C94,96 98,114 114,124" fill="none" stroke={sky} strokeWidth="4.4" strokeLinecap="round" />
          <path d="M44,174 L136,174" stroke={sky} strokeWidth="2.4" opacity="0.75" />
        </g>
      );
    case 15: // O Diabo — pentagrama de giz sobre fundo noturno e elos soltos
      return (
        <g>
          <rect x="14" y="14" width="152" height="192" fill="#1d181b" />
          <circle cx="90" cy="90" r="38" fill="none" stroke={blush} strokeWidth="1.6" opacity="0.85" />
          <path
            d="M90,124 L79,93 L50,93 L73,75 L64,46 L90,64 L116,46 L107,75 L130,93 L101,93 Z"
            fill="none"
            stroke={cream}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <ellipse cx="70" cy="154" rx="18" ry="10" fill="none" stroke={cream} strokeWidth="1.8" />
          <ellipse cx="110" cy="154" rx="18" ry="10" fill="none" stroke={cream} strokeWidth="1.8" />
          <line x1="86" y1="154" x2="94" y2="154" stroke={blush} strokeWidth="2.2" />
        </g>
      );
    case 16: // A Torre — torre riscada e raio delicado creme-rosado
      return (
        <g>
          <rect x="14" y="14" width="152" height="192" fill="#231c20" />
          <rect x="64" y="84" width="52" height="104" fill="#473a40" stroke={cream} strokeWidth="1.1" />
          <path d="M58,84 L68,66 L82,84 L90,64 L98,84 L112,66 L122,84 Z" fill={blush} stroke={cream} strokeWidth="1" />
          <rect x="78" y="106" width="10" height="14" fill={cream} opacity="0.82" />
          <rect x="94" y="138" width="10" height="14" fill={cream} opacity="0.82" />
          <path d="M132,30 L102,68 L116,72 L78,118" fill="none" stroke={cream} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <InkStarburst x={42} y={56} r={4} color={blush} />
        </g>
      );
    case 17: // A Estrela — homenagem direta à "The Star" da referência IMG_3452!
      return (
        <g>
          {/* Fundo preto fosco com topo ocre suave como na carta original */}
          <rect x="14" y="14" width="152" height="192" fill="#191618" />
          <path d="M14,14 L166,14 L166,68 C134,82 114,56 78,66 C48,74 30,86 14,76 Z" fill={ochre} opacity="0.72" />
          {/* Jarro despejando chuva de estrelinhas creme */}
          <ellipse cx="90" cy="78" rx="22" ry="18" fill={sky} opacity="0.85" stroke={cream} strokeWidth="1" />
          <path d="M74,88 L64,102 L78,108 L86,94 Z" fill={sky} opacity="0.9" stroke={cream} strokeWidth="0.9" />
          {/* Cascata de pequenas estrelas creme sobre o fundo preto */}
          {[
            [68, 118, 4], [78, 128, 5.5], [60, 138, 4.5], [90, 136, 4.5],
            [72, 150, 5], [102, 148, 4], [52, 158, 3.8], [86, 162, 6],
            [114, 162, 4.5], [64, 174, 4.5], [98, 176, 5], [126, 146, 3.5],
            [44, 130, 3.2], [116, 124, 3.4], [80, 184, 3.8],
          ].map(([cx, cy, r], i) => (
            <path
              key={i}
              d={`M${cx},${cy - r} L${cx + r * 0.34},${cy - r * 0.34} L${cx + r},${cy} L${cx + r * 0.34},${cy + r * 0.34} L${cx},${cy + r} L${cx - r * 0.34},${cy + r * 0.34} L${cx - r},${cy} L${cx - r * 0.34},${cy - r * 0.34} Z`}
              fill={cream}
            />
          ))}
        </g>
      );
    case 18: // A Lua — lua crescente cremosa, duas torres e neblina rosada
      return (
        <g>
          <rect x="14" y="14" width="152" height="192" fill="#201d24" />
          <circle cx="90" cy="68" r="28" fill={cream} opacity="0.92" />
          <circle cx="102" cy="62" r="22" fill="#201d24" />
          <rect x="30" y="106" width="24" height="62" fill="#3a333e" stroke={cream} strokeWidth="0.9" opacity="0.9" />
          <rect x="126" y="106" width="24" height="62" fill="#3a333e" stroke={cream} strokeWidth="0.9" opacity="0.9" />
          <path d="M90,114 C72,136 112,158 90,194" fill="none" stroke={blush} strokeWidth="9" opacity="0.28" />
          <InkStarburst x={46} y={44} r={4} color={cream} opacity={0.75} />
          <InkStarburst x={136} y={48} r={3.5} color={cream} opacity={0.7} />
        </g>
      );
    case 19: // O Sol — sol aquarelado pálido com raios à mão e flores
      return (
        <g>
          <rect x="14" y="14" width="152" height="192" fill={ochre} opacity="0.24" />
          <circle cx="90" cy="84" r="30" fill={blush} opacity="0.52" stroke={ink} strokeWidth="1.4" />
          <circle cx="90" cy="84" r="19" fill={cream} stroke={ink} strokeWidth="1.1" />
          {Array.from({ length: 12 }).map((_, i) => (
            <line
              key={i}
              x1="90"
              y1="34"
              x2="90"
              y2={i % 2 === 0 ? '48' : '50'}
              stroke={ink}
              strokeWidth={i % 2 === 0 ? '1.5' : '1'}
              strokeLinecap="round"
              transform={`rotate(${i * 30} 90 84)`}
            />
          ))}
          {[52, 90, 128].map((cx) => (
            <g key={cx}>
              <line x1={cx} y1="150" x2={cx} y2="188" stroke={ink} strokeWidth="1.3" />
              <circle cx={cx} cy="146" r="8" fill={softPink} stroke={ink} strokeWidth="1.2" />
              <circle cx={cx} cy="146" r="3" fill={ochre} stroke={ink} strokeWidth="0.9" />
            </g>
          ))}
        </g>
      );
    case 20: // O Julgamento — raios suaves de despertar e sino celeste
      return (
        <g>
          <rect x="14" y="14" width="152" height="192" fill={sky} opacity="0.25" />
          <circle cx="90" cy="64" r="34" fill={blush} opacity="0.34" />
          <line x1="90" y1="30" x2="90" y2="122" stroke={ink} strokeWidth="1.8" />
          <path d="M74,98 L106,98 L90,126 Z" fill={cream} stroke={ink} strokeWidth="1.3" />
          <line x1="60" y1="68" x2="120" y2="68" stroke={ink} strokeWidth="1.8" />
          <path d="M40,56 L72,82 M140,56 L108,82" stroke={ink} strokeWidth="1.1" opacity="0.65" />
          <path d="M36,164 L144,164" stroke={ink} strokeWidth="1.4" />
          <path d="M52,164 C52,146 68,146 68,164 M82,164 C82,142 98,142 98,164 M112,164 C112,146 128,146 128,164" fill={softPink} stroke={ink} strokeWidth="1.2" />
        </g>
      );
    default: // 21 — O Mundo — guirlanda sálvia, laço rosa e estrelinhas nos cantos
      return (
        <g>
          <rect x="14" y="14" width="152" height="192" fill={softPink} opacity="0.28" />
          <ellipse cx="90" cy="108" rx="44" ry="58" fill="none" stroke={sage} strokeWidth="10" opacity="0.72" />
          <ellipse cx="90" cy="108" rx="44" ry="58" fill="none" stroke={ink} strokeWidth="1.1" strokeDasharray="4 4" />
          <path d="M62,156 C78,170 102,170 118,156" fill="none" stroke={blush} strokeWidth="5" strokeLinecap="round" />
          <path d="M90,72 L104,108 L90,144 L76,108 Z" fill={cream} stroke={ink} strokeWidth="1.35" />
          <InkStarburst x={34} y={40} r={6} />
          <InkStarburst x={146} y={40} r={6} />
          <InkStarburst x={34} y={176} r={6} />
          <InkStarburst x={146} y={176} r={6} />
        </g>
      );
  }
}

/** Moldura de corte (Pajem, Cavaleiro, Rainha, Rei) em traço nanquim + aquarela. */
function CourtEmblem({ suit, number }: { suit: TarotSuit; number: number }) {
  const palette = SUIT_PALETTE[suit];
  const crown = number >= 13;
  const feather = number === 11;

  return (
    <g>
      <rect x="14" y="14" width="152" height="192" fill={palette.bg} />
      <path d="M36,108 C36,56 144,56 144,108 C144,160 36,160 36,108 Z" fill="none" stroke={palette.ink} strokeWidth="1.05" strokeDasharray="3 3" opacity="0.55" />
      <circle cx="90" cy="112" r="38" fill="#f7f0e1" stroke={palette.ink} strokeWidth="1.4" />

      {crown && (
        <path
          d={
            number === 14
              ? 'M64,72 L70,50 L82,64 L90,44 L98,64 L110,50 L116,72 Z'
              : 'M68,72 L76,54 L90,66 L104,54 L112,72 Z'
          }
          fill={palette.wash}
          stroke={palette.ink}
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
      )}
      {number === 12 && (
        <path
          d="M66,70 Q90,40 114,70"
          fill="none"
          stroke={palette.ink}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}
      {feather && (
        <path
          d="M78,68 C88,46 106,40 114,48 C104,56 94,64 78,68 Z"
          fill={palette.secondary}
          stroke={palette.ink}
          strokeWidth="1.15"
        />
      )}

      <SuitGlyph
        suit={suit}
        x={90}
        y={112}
        scale={1.4}
        ink={palette.ink}
        wash={palette.wash}
        secondary={palette.secondary}
      />

      <InkStarburst x={34} y={36} r={5} opacity={0.6} />
      <InkStarburst x={146} y={36} r={5} opacity={0.6} />
      <SuitGlyph suit={suit} x={38} y={176} scale={0.44} ink={palette.ink} wash={palette.wash} secondary={palette.secondary} />
      <SuitGlyph suit={suit} x={142} y={176} scale={0.44} ink={palette.ink} wash={palette.wash} secondary={palette.secondary} />
    </g>
  );
}

export function TarotCardArt({
  card,
  orientation,
  className = '',
  showCaption = true,
}: TarotCardArtProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const isReversed = orientation === 'invertida';
  const showCustomImage = Boolean(card.imageUrl && !imgFailed);

  const palette = card.suit
    ? SUIT_PALETTE[card.suit]
    : { ink: '#241b1e', wash: '#dfaeb9', secondary: '#9ab3c2', bg: '#f6eee0' };

  return (
    <figure
      className={`select-none ${className}`}
      aria-label={`Carta ${card.name}, posição ${isReversed ? 'invertida' : 'normal'}`}
    >
      <div
        className={`tarot-parchment relative w-[220px] sm:w-[238px] aspect-[238/376] mx-auto rounded-[16px] p-[9px] border border-[#241b1e]/80 shadow-[4px_6px_0_rgba(36,27,30,0.12),0_18px_36px_rgba(78,46,56,0.22)] transition-transform duration-500 ${
          isReversed ? 'rotate-180' : ''
        }`}
      >
        <div className="w-full h-full rounded-[6px] border border-[#241b1e]/80 flex flex-col overflow-hidden bg-[#f7f0e1]">
          {/* Cabeçalho clássico estilo carta antiga ("VI", "XVII") */}
          <div className="py-1.5 px-2 text-center border-b border-[#241b1e]/75 bg-[#f7f0e1]">
            <span className="font-tarot-serif text-[14px] tracking-[0.14em] font-semibold text-[#221a1d]">
              {card.rankLabel}
              {card.suit ? ` · ${card.suit}` : ''}
            </span>
          </div>

          {/* Área principal da ilustração */}
          <div className="flex-1 flex items-center justify-center overflow-hidden">
            {showCustomImage ? (
              <img
                src={card.imageUrl}
                alt={`${card.name}${isReversed ? ' (invertida)' : ''}`}
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <svg
                viewBox="0 0 180 220"
                className="w-full h-full"
                role="img"
                aria-hidden="true"
              >
                {card.arcana === 'Maior' ? (
                  <MajorArcanaEmblem number={card.number} />
                ) : card.suit && card.number >= 11 ? (
                  <CourtEmblem suit={card.suit} number={card.number} />
                ) : card.suit ? (
                  <g>
                    <rect x="0" y="0" width="180" height="220" fill={palette.bg} />
                    <InkStarburst x={26} y={28} r={4.2} opacity={0.42} />
                    <InkStarburst x={154} y={28} r={4.2} opacity={0.42} />
                    <InkStarburst x={26} y={192} r={4.2} opacity={0.42} />
                    <InkStarburst x={154} y={192} r={4.2} opacity={0.42} />
                    {getPipPositions(card.number).map((pos, idx) => (
                      <g
                        key={idx}
                        transform={pos.flip ? `rotate(180 ${pos.x} ${pos.y})` : undefined}
                      >
                        <SuitGlyph
                          suit={card.suit!}
                          x={pos.x}
                          y={pos.y}
                          scale={card.number === 1 ? 2.0 : card.number <= 4 ? 1.12 : 0.88}
                          ink={palette.ink}
                          wash={palette.wash}
                          secondary={palette.secondary}
                        />
                      </g>
                    ))}
                  </g>
                ) : null}
              </svg>
            )}
          </div>

          {/* Título caligráfico manuscrito */}
          <div className="px-2 py-2 text-center border-t border-[#241b1e]/75 bg-[#f7f0e1]">
            <span className="font-tarot-script text-[24px] leading-[1] text-[#221a1d] block truncate">
              {card.name}
            </span>
          </div>
        </div>
      </div>

      {isReversed && showCaption && (
        <figcaption className="mt-2.5 text-center font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#a43b49]">
          Carta exibida invertida (de cabeça para baixo)
        </figcaption>
      )}
    </figure>
  );
}
