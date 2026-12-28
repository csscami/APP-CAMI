import React from 'react';

interface DrawingMeta {
  id: string;
  label: string;
  render: () => React.ReactNode;
}

function TinyStar({
  x,
  y,
  r = 4,
  color = '#221a1d',
  opacity = 0.75,
}: {
  x: number;
  y: number;
  r?: number;
  color?: string;
  opacity?: number;
}) {
  return (
    <path
      d={`M${x},${y - r} Q${x + r * 0.14},${y - r * 0.14} ${x + r},${y} Q${x + r * 0.14},${y + r * 0.14} ${x},${y + r} Q${x - r * 0.14},${y + r * 0.14} ${x - r},${y} Q${x - r * 0.14},${y - r * 0.14} ${x},${y - r} Z`}
      fill={color}
      opacity={opacity}
    />
  );
}

function BurstDots({ x, y, color = '#221a1d' }: { x: number; y: number; color?: string }) {
  return (
    <g transform={`translate(${x}, ${y})`} opacity="0.65">
      {[0, 45, 90, 135].map((deg) => (
        <line
          key={deg}
          x1="-4.5"
          y1="0"
          x2="4.5"
          y2="0"
          stroke={color}
          strokeWidth="0.9"
          strokeLinecap="round"
          transform={`rotate(${deg})`}
        />
      ))}
    </g>
  );
}

export const IDLE_DRAWINGS: DrawingMeta[] = [
  {
    id: 'moon-stars',
    label: 'Lua crescente e estrelas desenhadas à mão',
    render: () => (
      <svg viewBox="0 0 260 88" className="w-full h-full max-w-[260px]" aria-hidden="true">
        <ellipse cx="130" cy="44" rx="54" ry="28" fill="#ebd2d8" opacity="0.52" />
        <circle cx="130" cy="44" r="24" fill="#a7bac7" opacity="0.28" />
        {/* Lua crescente */}
        <path
          d="M138,18 C118,20 107,38 115,57 C121,70 137,74 150,66 C135,67 123,55 124,40 C125,29 131,22 138,18 Z"
          fill="#f2e4c8"
          stroke="#221a1d"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Rosto sereno delicado */}
        <path d="M119,43 Q122,45 125,43" fill="none" stroke="#221a1d" strokeWidth="1" strokeLinecap="round" />
        <circle cx="122" cy="49" r="0.9" fill="#221a1d" />
        {/* Estrelas penduradas */}
        <line x1="78" y1="6" x2="78" y2="34" stroke="#221a1d" strokeWidth="0.8" strokeDasharray="2 2" opacity="0.6" />
        <TinyStar x={78} y={38} r={7} color="#dfaeb9" opacity={0.9} />
        <TinyStar x={78} y={38} r={4} color="#221a1d" opacity={0.85} />
        <line x1="184" y1="8" x2="184" y2="28" stroke="#221a1d" strokeWidth="0.8" strokeDasharray="2 2" opacity="0.6" />
        <TinyStar x={184} y={33} r={6} color="#221a1d" opacity={0.8} />
        <BurstDots x={56} y={54} />
        <BurstDots x={205} y={52} />
        <TinyStar x={162} y={24} r={3.5} color="#b33d4b" opacity={0.75} />
        <circle cx="96" cy="56" r="1.4" fill="#221a1d" opacity="0.65" />
        <circle cx="166" cy="58" r="1.4" fill="#221a1d" opacity="0.65" />
      </svg>
    ),
  },
  {
    id: 'butterfly',
    label: 'Borboleta em nanquim e aquarela rosa',
    render: () => (
      <svg viewBox="0 0 260 88" className="w-full h-full max-w-[260px]" aria-hidden="true">
        <ellipse cx="130" cy="44" rx="58" ry="26" fill="#f0d9df" opacity="0.45" />
        {/* Asas superiores */}
        <path
          d="M128,40 C114,16 80,14 78,30 C77,42 98,48 127,45 Z"
          fill="#e7c3cc"
          stroke="#221a1d"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M132,40 C146,16 180,14 182,30 C183,42 162,48 133,45 Z"
          fill="#e7c3cc"
          stroke="#221a1d"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Asas inferiores */}
        <path
          d="M127,46 C106,48 86,60 94,70 C102,78 121,67 128,54 Z"
          fill="#d7c2c8"
          stroke="#221a1d"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path
          d="M133,46 C154,48 174,60 166,70 C158,78 139,67 132,54 Z"
          fill="#d7c2c8"
          stroke="#221a1d"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        {/* Detalhes e nervuras */}
        <path d="M90,30 C102,28 112,33 122,40" fill="none" stroke="#221a1d" strokeWidth="0.9" opacity="0.7" />
        <path d="M170,30 C158,28 148,33 138,40" fill="none" stroke="#221a1d" strokeWidth="0.9" opacity="0.7" />
        <circle cx="96" cy="30" r="3.4" fill="#fcf8ee" stroke="#221a1d" strokeWidth="0.9" />
        <circle cx="164" cy="30" r="3.4" fill="#fcf8ee" stroke="#221a1d" strokeWidth="0.9" />
        <circle cx="106" cy="60" r="2.2" fill="#fcf8ee" opacity="0.9" />
        <circle cx="154" cy="60" r="2.2" fill="#fcf8ee" opacity="0.9" />
        {/* Corpo e antenas */}
        <ellipse cx="130" cy="48" rx="3" ry="16" fill="#221a1d" />
        <path d="M128,33 C124,22 117,18 113,18" fill="none" stroke="#221a1d" strokeWidth="1.15" strokeLinecap="round" />
        <path d="M132,33 C136,22 143,18 147,18" fill="none" stroke="#221a1d" strokeWidth="1.15" strokeLinecap="round" />
        <circle cx="112" cy="18" r="1.4" fill="#221a1d" />
        <circle cx="148" cy="18" r="1.4" fill="#221a1d" />
        <TinyStar x={58} y={28} r={5.5} color="#221a1d" opacity={0.7} />
        <TinyStar x={202} y={58} r={5.5} color="#b33d4b" opacity={0.68} />
        <BurstDots x={204} y={26} />
        <BurstDots x={56} y={60} />
      </svg>
    ),
  },
  {
    id: 'swans',
    label: 'Dois cisnes frente a frente',
    render: () => (
      <svg viewBox="0 0 260 88" className="w-full h-full max-w-[260px]" aria-hidden="true">
        <ellipse cx="130" cy="60" rx="68" ry="13" fill="#b7c8d1" opacity="0.38" />
        {/* Ondinhas */}
        <path d="M62,66 Q80,62 98,66 T134,66 T170,66 T200,66" fill="none" stroke="#221a1d" strokeWidth="0.9" opacity="0.5" />
        <path d="M78,72 Q100,69 122,72 T166,72 T184,72" fill="none" stroke="#221a1d" strokeWidth="0.75" opacity="0.38" />
        {/* Cisne esquerdo */}
        <path
          d="M78,56 C78,46 92,42 104,48 C110,44 114,32 110,23 C107,17 116,12 123,19 C125,21 124,25 121,26 C120,26 119,35 117,45 C115,54 110,60 98,60 C86,60 78,58 78,56 Z"
          fill="#fcf8ee"
          stroke="#221a1d"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path d="M84,50 C92,47 100,50 105,54" fill="none" stroke="#221a1d" strokeWidth="0.9" opacity="0.7" />
        {/* Cisne direito */}
        <path
          d="M182,56 C182,46 168,42 156,48 C150,44 146,32 150,23 C153,17 144,12 137,19 C135,21 136,25 139,26 C140,26 141,35 143,45 C145,54 150,60 162,60 C174,60 182,58 182,56 Z"
          fill="#fcf8ee"
          stroke="#221a1d"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path d="M176,50 C168,47 160,50 155,54" fill="none" stroke="#221a1d" strokeWidth="0.9" opacity="0.7" />
        {/* Coraçãozinho formado no encontro */}
        <path
          d="M130,36 C127,32 122,33 123,37 C124,40 130,43 130,43 C130,43 136,40 137,37 C138,33 133,32 130,36 Z"
          fill="#dfaeb9"
          stroke="#221a1d"
          strokeWidth="0.9"
        />
        <TinyStar x={130} y={14} r={4.5} color="#221a1d" opacity={0.75} />
        <BurstDots x={58} y={32} />
        <BurstDots x={202} y={32} />
      </svg>
    ),
  },
  {
    id: 'rose',
    label: 'Rosa antiga em aquarela e tinta',
    render: () => (
      <svg viewBox="0 0 260 88" className="w-full h-full max-w-[260px]" aria-hidden="true">
        <circle cx="130" cy="40" r="32" fill="#e9c8d0" opacity="0.46" />
        {/* Haste inclinada */}
        <path d="M130,52 C131,63 126,72 119,79" fill="none" stroke="#221a1d" strokeWidth="1.5" strokeLinecap="round" />
        {/* Folhas */}
        <path
          d="M128,62 C116,56 104,58 98,64 C107,68 119,69 128,62 Z"
          fill="#c4d1be"
          stroke="#221a1d"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M129,59 C142,54 154,56 161,63 C151,67 139,67 129,59 Z"
          fill="#c4d1be"
          stroke="#221a1d"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Pétalas externas */}
        <path
          d="M130,14 C114,14 106,25 110,39 C114,50 124,54 130,54 C136,54 146,50 150,39 C154,25 146,14 130,14 Z"
          fill="#dfaeb9"
          stroke="#221a1d"
          strokeWidth="1.4"
        />
        {/* Espiral central da rosa */}
        <path
          d="M122,29 C122,22 135,20 138,28 C141,36 130,42 122,38 C117,35 117,27 123,24"
          fill="#f2dce1"
          stroke="#221a1d"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path d="M127,31 C128,28 133,28 133,32 C133,35 129,36 127,34" fill="none" stroke="#221a1d" strokeWidth="1.15" />
        {/* Raios e estrelinhas */}
        <line x1="88" y1="30" x2="72" y2="24" stroke="#221a1d" strokeWidth="0.9" strokeLinecap="round" opacity="0.55" />
        <line x1="172" y1="30" x2="188" y2="24" stroke="#221a1d" strokeWidth="0.9" strokeLinecap="round" opacity="0.55" />
        <TinyStar x={76} y={48} r={5.5} color="#221a1d" opacity={0.75} />
        <TinyStar x={184} y={48} r={5.5} color="#b33d4b" opacity={0.7} />
        <BurstDots x={92} y={18} />
        <BurstDots x={168} y={18} />
      </svg>
    ),
  },
  {
    id: 'candle',
    label: 'Vela acesa e aura de estrelas',
    render: () => (
      <svg viewBox="0 0 260 88" className="w-full h-full max-w-[260px]" aria-hidden="true">
        <circle cx="130" cy="28" r="24" fill="#f0d9a8" opacity="0.48" />
        <circle cx="130" cy="28" r="14" fill="#f7e7c1" opacity="0.65" />
        {/* Raios de luz */}
        {[-62, -32, 0, 32, 62].map((deg) => (
          <line
            key={deg}
            x1="0"
            y1="-21"
            x2="0"
            y2="-27"
            stroke="#221a1d"
            strokeWidth="0.95"
            strokeLinecap="round"
            opacity="0.6"
            transform={`translate(130, 29) rotate(${deg})`}
          />
        ))}
        {/* Chama */}
        <path
          d="M130,13 C124,22 123,29 130,33 C137,29 136,22 130,13 Z"
          fill="#ecc984"
          stroke="#221a1d"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <line x1="130" y1="33" x2="130" y2="38" stroke="#221a1d" strokeWidth="1.2" />
        {/* Corpo da vela */}
        <rect x="118" y="38" width="24" height="34" rx="2.5" fill="#ebd2d8" stroke="#221a1d" strokeWidth="1.35" />
        <path
          d="M118,43 Q123,51 126,44 Q129,56 133,44 Q137,50 142,43"
          fill="#fcf8ee"
          stroke="#221a1d"
          strokeWidth="1"
        />
        {/* Pires */}
        <ellipse cx="130" cy="73" rx="24" ry="5" fill="#fcf8ee" stroke="#221a1d" strokeWidth="1.3" />
        <TinyStar x={74} y={38} r={5} color="#221a1d" opacity={0.75} />
        <TinyStar x={186} y={38} r={5} color="#221a1d" opacity={0.75} />
        <BurstDots x={62} y={62} />
        <BurstDots x={198} y={62} />
      </svg>
    ),
  },
  {
    id: 'sun',
    label: 'Sol místico riscado em nanquim',
    render: () => (
      <svg viewBox="0 0 260 88" className="w-full h-full max-w-[260px]" aria-hidden="true">
        <circle cx="130" cy="44" r="34" fill="#efd8bf" opacity="0.52" />
        {/* Raios */}
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, idx) => (
          <path
            key={deg}
            d={idx % 2 === 0 ? 'M0,-20 L0,-34' : 'M0,-20 Q3,-25 0,-30'}
            fill="none"
            stroke="#221a1d"
            strokeWidth={idx % 2 === 0 ? 1.25 : 0.95}
            strokeLinecap="round"
            transform={`translate(130, 44) rotate(${deg})`}
          />
        ))}
        <circle cx="130" cy="44" r="17" fill="#f7ebd0" stroke="#221a1d" strokeWidth="1.45" />
        {/* Olhos fechados e sorriso */}
        <path d="M122,42 Q125,45 128,42" fill="none" stroke="#221a1d" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M132,42 Q135,45 138,42" fill="none" stroke="#221a1d" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M126,50 Q130,53 134,50" fill="none" stroke="#221a1d" strokeWidth="1" strokeLinecap="round" />
        <circle cx="121" cy="47" r="2.2" fill="#dfaeb9" opacity="0.7" />
        <circle cx="139" cy="47" r="2.2" fill="#dfaeb9" opacity="0.7" />
        <TinyStar x={66} y={28} r={4.5} color="#221a1d" opacity={0.72} />
        <TinyStar x={194} y={60} r={4.5} color="#b33d4b" opacity={0.7} />
        <BurstDots x={62} y={58} />
        <BurstDots x={198} y={28} />
      </svg>
    ),
  },
  {
    id: 'key-bow',
    label: 'Chave antiga com laço rosa',
    render: () => (
      <svg viewBox="0 0 260 88" className="w-full h-full max-w-[260px]" aria-hidden="true">
        <ellipse cx="130" cy="44" rx="64" ry="22" fill="#ebd2d8" opacity="0.45" />
        {/* Chave horizontal delicada */}
        <circle cx="92" cy="44" r="14" fill="#fcf8ee" stroke="#221a1d" strokeWidth="1.45" />
        <circle cx="92" cy="44" r="7" fill="#f3e1e6" stroke="#221a1d" strokeWidth="1.1" />
        <line x1="106" y1="44" x2="176" y2="44" stroke="#221a1d" strokeWidth="2.1" strokeLinecap="round" />
        {/* Dentes da chave */}
        <path d="M161,44 L161,56 M168,44 L168,53 M174,44 L174,58" stroke="#221a1d" strokeWidth="1.8" strokeLinecap="round" />
        {/* Lacinho rosa */}
        <path
          d="M128,44 C118,28 108,33 116,44 C108,55 118,60 128,44 Z"
          fill="#dfaeb9"
          stroke="#221a1d"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M128,44 C138,28 148,33 140,44 C148,55 138,60 128,44 Z"
          fill="#dfaeb9"
          stroke="#221a1d"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <circle cx="128" cy="44" r="3" fill="#b33d4b" stroke="#221a1d" strokeWidth="1" />
        <TinyStar x={56} y={44} r={5} color="#221a1d" opacity={0.75} />
        <TinyStar x={204} y={44} r={5} color="#221a1d" opacity={0.75} />
        <BurstDots x={148} y={20} />
        <BurstDots x={112} y={68} />
      </svg>
    ),
  },
  {
    id: 'chalice',
    label: 'Taça ornamentada e estrelas',
    render: () => (
      <svg viewBox="0 0 260 88" className="w-full h-full max-w-[260px]" aria-hidden="true">
        <circle cx="130" cy="42" r="30" fill="#ebd2d8" opacity="0.48" />
        {/* Estrelas saindo da taça */}
        <TinyStar x={116} y={18} r={4.5} color="#221a1d" opacity={0.8} />
        <TinyStar x={132} y={12} r={5.5} color="#b33d4b" opacity={0.78} />
        <TinyStar x={146} y={21} r={4} color="#221a1d" opacity={0.75} />
        {/* Taça */}
        <path
          d="M108,32 L152,32 L147,50 C145,59 138,64 130,64 C122,64 115,59 113,50 Z"
          fill="#dfaeb9"
          stroke="#221a1d"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
        <path d="M114,41 Q130,48 146,41" fill="none" stroke="#fcf8ee" strokeWidth="1.6" />
        <line x1="130" y1="64" x2="130" y2="75" stroke="#221a1d" strokeWidth="1.8" />
        <path d="M116,76 C123,71 137,71 144,76 Z" fill="#fcf8ee" stroke="#221a1d" strokeWidth="1.35" />
        <BurstDots x={72} y={40} />
        <BurstDots x={188} y={40} />
        <TinyStar x={86} y={64} r={3.8} color="#221a1d" opacity={0.65} />
        <TinyStar x={174} y={64} r={3.8} color="#221a1d" opacity={0.65} />
      </svg>
    ),
  },
];
