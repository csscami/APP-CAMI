import React from 'react';

export type RecreioTileId =
  | 'mesinha'
  | 'caca-palavras'
  | 'tarot'
  | 'sudoku'
  | 'entretenimento'
  | 'metas'
  | 'diario';

function MiniStar({
  x,
  y,
  r = 4,
  color = '#241b1e',
  opacity = 0.78,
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

function DaisyBurst({
  x,
  y,
  r = 8,
  color = '#dfb5bf',
  filled = true,
  opacity = 0.55,
}: {
  x: number;
  y: number;
  r?: number;
  color?: string;
  filled?: boolean;
  opacity?: number;
}) {
  return (
    <g transform={`translate(${x}, ${y})`} opacity={opacity}>
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <path
          key={deg}
          d={`M0,0 L${-r * 0.22},${-r} L${r * 0.22},${-r} Z`}
          fill={filled ? color : 'none'}
          stroke={color}
          strokeWidth={filled ? 0.3 : 1}
          strokeLinejoin="round"
          transform={`rotate(${deg})`}
        />
      ))}
    </g>
  );
}

export function RecreioTileArt({ id }: { id: RecreioTileId }) {
  switch (id) {
    case 'mesinha':
      return (
        <svg viewBox="0 0 240 165" className="w-full h-full block" aria-hidden="true">
          <rect width="240" height="165" fill="#f7efe3" />
          <DaisyBurst x={46} y={48} r={26} color="#e2bcc6" opacity={0.48} />
          <DaisyBurst x={198} y={56} r={22} color="#c5d4c8" opacity={0.46} />
          {/* Lua pendurada */}
          <line x1="120" y1="0" x2="120" y2="22" stroke="#241b1e" strokeWidth="0.9" strokeDasharray="2 2" opacity="0.55" />
          <path d="M124,20 C115,21 111,29 114,38 C117,45 124,46 130,42 C122,42 117,36 118,29 C119,24 121,21 124,20 Z" fill="#f4e2bc" stroke="#241b1e" strokeWidth="1.2" />
          {/* Mesa */}
          <rect x="0" y="106" width="240" height="59" fill="#e5cebd" />
          <line x1="0" y1="106" x2="240" y2="106" stroke="#241b1e" strokeWidth="1.8" />
          <ellipse cx="122" cy="128" rx="68" ry="18" fill="#fcf8ee" stroke="#241b1e" strokeWidth="0.9" strokeDasharray="3 3" opacity="0.72" />
          {/* Vasinho com plantinha */}
          <path d="M36,92 L62,92 L58,118 L40,118 Z" fill="#d9b29a" stroke="#241b1e" strokeWidth="1.4" strokeLinejoin="round" />
          <rect x="33" y="87" width="32" height="7" rx="2" fill="#e6c7b2" stroke="#241b1e" strokeWidth="1.3" />
          <path d="M49,87 C40,74 30,72 28,60 C40,59 46,72 49,87 Z" fill="#8ea894" stroke="#241b1e" strokeWidth="1.2" />
          <path d="M49,87 C58,74 68,72 70,60 C58,59 52,72 49,87 Z" fill="#7c9a84" stroke="#241b1e" strokeWidth="1.2" />
          <circle cx="49" cy="60" r="6" fill="#e4b7c2" stroke="#241b1e" strokeWidth="1.1" />
          <circle cx="49" cy="60" r="2.2" fill="#f7e7c1" />
          {/* Xícara fumegante */}
          <g fill="none" stroke="#8f6c72" strokeWidth="1.2" strokeLinecap="round" opacity="0.68">
            <path d="M114,82 C110,74 118,68 114,60" />
            <path d="M126,80 C130,72 122,66 126,57" />
          </g>
          <ellipse cx="120" cy="120" rx="24" ry="5.5" fill="#fcf8ee" stroke="#241b1e" strokeWidth="1.3" />
          <path d="M135,96 C146,96 146,112 134,112" fill="none" stroke="#241b1e" strokeWidth="2.2" />
          <path d="M135,96 C145,96 145,112 134,112" fill="none" stroke="#f2dfe6" strokeWidth="1" />
          <path d="M102,90 L138,90 L134,115 C132,120 126,121 120,121 C114,121 108,120 106,115 Z" fill="#f2dfe6" stroke="#241b1e" strokeWidth="1.4" />
          <ellipse cx="120" cy="90" rx="18" ry="3.8" fill="#a2735d" stroke="#241b1e" strokeWidth="1.1" />
          <path d="M120,103 C118,100 115,101.5 116,104.5 C116.8,106.8 120,109 120,109 C120,109 123.2,106.8 124,104.5 C125,101.5 122,100 120,103 Z" fill="#9d3a49" />
          {/* Luminária quentinha */}
          <ellipse cx="192" cy="86" rx="34" ry="30" fill="#f7e2aa" opacity="0.5" />
          <polygon points="170,84 214,84 205,54 179,54" fill="#f7e8c0" stroke="#241b1e" strokeWidth="1.4" strokeLinejoin="round" />
          <ellipse cx="192" cy="54" rx="13" ry="3" fill="#9d3a49" stroke="#241b1e" strokeWidth="1.1" />
          <line x1="192" y1="84" x2="192" y2="116" stroke="#241b1e" strokeWidth="2.4" />
          <path d="M178,118 Q192,113 206,118 Z" fill="#ebd2d8" stroke="#241b1e" strokeWidth="1.3" />
          <MiniStar x={82} y={36} r={5} color="#9d3a49" />
          <MiniStar x={158} y={30} r={4} color="#241b1e" />
        </svg>
      );

    case 'caca-palavras':
      return (
        <svg viewBox="0 0 240 165" className="w-full h-full block" aria-hidden="true">
          <rect width="240" height="165" fill="#eff2ea" />
          <DaisyBurst x={40} y={38} r={24} color="#d6e2d5" opacity={0.75} />
          <DaisyBurst x={202} y={132} r={28} color="#e5c6cf" opacity={0.45} />
          {/* Cartão de grade levemente inclinado */}
          <g transform="translate(120, 84) rotate(-4)">
            <rect x="-66" y="-56" width="132" height="114" rx="10" fill="#241b1e" opacity="0.1" transform="translate(4,5)" />
            <rect x="-66" y="-56" width="132" height="114" rx="10" fill="#fcf8ee" stroke="#241b1e" strokeWidth="1.8" />
            {/* Marca-texto pastel nas palavras */}
            <rect x="-54" y="-41" width="76" height="18" rx="9" fill="#e6b8c4" opacity="0.72" />
            <rect x="-24" y="-12" width="78" height="18" rx="9" fill="#b9d2be" opacity="0.75" />
            <rect x="-50" y="18" width="52" height="18" rx="9" fill="#e6d2a4" opacity="0.72" />
            {/* Grade de letrinhas delicadas */}
            {['L','U','A','R','M','E','S','A','F','O','R','A','S','O','L','T','C','E','U','I','P','E','N','A'].map((ch, idx) => {
              const col = idx % 5;
              const row = Math.floor(idx / 5);
              if (row > 3) return null;
              return (
                <text
                  key={idx}
                  x={-44 + col * 22}
                  y={-27 + row * 28}
                  textAnchor="middle"
                  fontSize="13"
                  fontFamily="monospace"
                  fontWeight="700"
                  fill="#241b1e"
                >
                  {ch}
                </text>
              );
            })}
          </g>
          {/* Lápis vintage apoiado */}
          <g transform="translate(184, 72) rotate(32)">
            <rect x="-5" y="-42" width="10" height="68" rx="2" fill="#e3bcc7" stroke="#241b1e" strokeWidth="1.3" />
            <rect x="-5" y="-42" width="10" height="12" rx="2" fill="#9d3a49" stroke="#241b1e" strokeWidth="1.3" />
            <polygon points="-5,26 5,26 0,40" fill="#f3e5cf" stroke="#241b1e" strokeWidth="1.3" />
            <polygon points="-1.8,35 1.8,35 0,40" fill="#241b1e" />
          </g>
          <MiniStar x={38} y={130} r={5.5} color="#395547" />
          <MiniStar x={198} y={30} r={5} color="#9d3a49" />
        </svg>
      );

    case 'tarot':
      return (
        <svg viewBox="0 0 240 165" className="w-full h-full block" aria-hidden="true">
          <rect width="240" height="165" fill="#f5ede0" />
          <DaisyBurst x={46} y={42} r={24} color="#dfb5bf" opacity={0.48} />
          <DaisyBurst x={196} y={128} r={26} color="#dfb5bf" opacity={0.42} />
          {/* Carta traseira escura estilo A Estrela */}
          <g transform="translate(142, 86) rotate(12)">
            <rect x="-34" y="-54" width="68" height="108" rx="7" fill="#fcf8ee" stroke="#241b1e" strokeWidth="1.7" />
            <rect x="-28" y="-46" width="56" height="92" rx="4" fill="#231c20" />
            <MiniStar x={0} y={-10} r={14} color="#f5e6c8" opacity={0.95} />
            <MiniStar x={-14} y={16} r={5} color="#f5e6c8" opacity={0.85} />
            <MiniStar x={14} y={20} r={4.5} color="#f5e6c8" opacity={0.85} />
            <MiniStar x={0} y={28} r={4} color="#dfaeb9" opacity={0.9} />
          </g>
          {/* Carta da frente clara estilo Os Amantes */}
          <g transform="translate(96, 86) rotate(-9)">
            <rect x="-34" y="-54" width="68" height="108" rx="7" fill="#241b1e" opacity="0.12" transform="translate(3,4)" />
            <rect x="-34" y="-54" width="68" height="108" rx="7" fill="#fcf8ee" stroke="#241b1e" strokeWidth="1.8" />
            <rect x="-28" y="-46" width="56" height="92" rx="4" fill="#f1d8df" stroke="#241b1e" strokeWidth="0.9" />
            <circle cx="0" cy="-10" r="14" fill="#fcf8ee" stroke="#241b1e" strokeWidth="1.2" />
            <path d="M3,-20 C-5,-19 -9,-11 -5,-3 C-2,3 5,4 10,0 C2,1 -3,-5 -2,-12 C-1,-16 1,-19 3,-20 Z" fill="#9d3a49" />
            <line x1="-18" y1="22" x2="18" y2="22" stroke="#241b1e" strokeWidth="1" opacity="0.5" />
            <text x="0" y="36" textAnchor="middle" fontSize="9.5" fill="#241b1e" fontFamily="Georgia, serif" fontStyle="italic">arcano</text>
          </g>
          <MiniStar x={42} y={120} r={5.5} color="#9d3a49" />
          <MiniStar x={198} y={36} r={5.5} color="#241b1e" />
        </svg>
      );

    case 'sudoku':
      return (
        <svg viewBox="0 0 240 165" className="w-full h-full block" aria-hidden="true">
          <rect width="240" height="165" fill="#f4eee6" />
          {/* Livrinho aberto estilo referência IMG_3454 */}
          <g transform="translate(120, 86)">
            <rect x="-92" y="-58" width="184" height="118" rx="8" fill="#241b1e" opacity="0.12" transform="translate(3,4)" />
            <path d="M0,-54 Q-45,-62 -90,-52 L-90,54 Q-45,46 0,56 Q45,46 90,54 L90,-52 Q45,-62 0,-54 Z" fill="#fcf8ee" stroke="#241b1e" strokeWidth="1.8" strokeLinejoin="round" />
            <line x1="0" y1="-54" x2="0" y2="56" stroke="#241b1e" strokeWidth="1.3" opacity="0.55" />
            {/* Página esquerda: grade Sudoku */}
            <rect x="-76" y="-36" width="60" height="60" fill="#faf6ec" stroke="#241b1e" strokeWidth="1.6" />
            <line x1="-56" y1="-36" x2="-56" y2="24" stroke="#241b1e" strokeWidth="1" />
            <line x1="-36" y1="-36" x2="-36" y2="24" stroke="#241b1e" strokeWidth="1" />
            <line x1="-76" y1="-16" x2="-16" y2="-16" stroke="#241b1e" strokeWidth="1" />
            <line x1="-76" y1="4" x2="-16" y2="4" stroke="#241b1e" strokeWidth="1" />
            <text x="-66" y="-22" textAnchor="middle" fontSize="11" fontFamily="Georgia, serif" fontWeight="700" fill="#241b1e">6</text>
            <text x="-46" y="-22" textAnchor="middle" fontSize="11" fontFamily="Georgia, serif" fontStyle="italic" fill="#9d3a49">7</text>
            <text x="-26" y="-2" textAnchor="middle" fontSize="11" fontFamily="Georgia, serif" fontWeight="700" fill="#241b1e">4</text>
            <text x="-46" y="18" textAnchor="middle" fontSize="11" fontFamily="Georgia, serif" fontStyle="italic" fill="#395547">9</text>
            <text x="-66" y="-2" textAnchor="middle" fontSize="11" fontFamily="Georgia, serif" fontWeight="700" fill="#241b1e">2</text>
            <text x="-26" y="18" textAnchor="middle" fontSize="11" fontFamily="Georgia, serif" fontWeight="700" fill="#241b1e">5</text>
            <text x="-46" y="38" textAnchor="middle" fontSize="7" fontFamily="monospace" fill="#6e5756">1 2 3 4 5</text>
            {/* Página direita: lírio botânico em nanquim */}
            <path d="M44,40 C42,18 46,-6 44,-26" fill="none" stroke="#241b1e" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M44,18 C30,14 26,4 32,-2 C38,4 42,10 44,18 Z" fill="#d9e3d8" stroke="#241b1e" strokeWidth="1.1" />
            <path d="M44,12 C58,8 62,-4 56,-8 C50,-2 46,4 44,12 Z" fill="#d9e3d8" stroke="#241b1e" strokeWidth="1.1" />
            <g transform="translate(44, -22)">
              <path d="M0,0 C-14,-8 -14,-22 0,-26 C14,-22 14,-8 0,0 Z" fill="#f3dce2" stroke="#241b1e" strokeWidth="1.1" />
              <path d="M0,0 C-18,0 -22,-14 -10,-16" fill="#fcf8ee" stroke="#241b1e" strokeWidth="1.1" />
              <path d="M0,0 C18,0 22,-14 10,-16" fill="#fcf8ee" stroke="#241b1e" strokeWidth="1.1" />
              <circle cx="0" cy="-12" r="2.2" fill="#9d3a49" />
            </g>
          </g>
        </svg>
      );

    case 'entretenimento':
      return (
        <svg viewBox="0 0 240 165" className="w-full h-full block" aria-hidden="true">
          <rect width="240" height="165" fill="#f3eef5" />
          <DaisyBurst x={50} y={40} r={24} color="#e2bcc6" opacity={0.45} />
          <DaisyBurst x={196} y={128} r={22} color="#cfd6e3" opacity={0.55} />
          {/* Pilha de livrinhos vintage */}
          <g transform="translate(42, 66)">
            <rect x="6" y="42" width="122" height="24" rx="5" fill="#ebd1da" stroke="#241b1e" strokeWidth="1.6" />
            <rect x="14" y="42" width="106" height="24" fill="#fcf8ee" stroke="#241b1e" strokeWidth="1.1" opacity="0.55" />
            <rect x="0" y="20" width="132" height="24" rx="5" fill="#c9d7ce" stroke="#241b1e" strokeWidth="1.6" />
            <line x1="18" y1="32" x2="114" y2="32" stroke="#241b1e" strokeWidth="1" strokeDasharray="3 3" opacity="0.55" />
            <rect x="14" y="-2" width="104" height="24" rx="5" fill="#d9cee2" stroke="#241b1e" strokeWidth="1.6" />
            <path d="M88,-2 L88,28 L94,21 L100,28 L100,-2 Z" fill="#9d3a49" stroke="#241b1e" strokeWidth="1" />
          </g>
          {/* Ticket de cinema antigo apoiado */}
          <g transform="translate(174, 68) rotate(14)">
            <rect x="-26" y="-38" width="52" height="76" rx="5" fill="#fcf8ee" stroke="#241b1e" strokeWidth="1.6" />
            <rect x="-20" y="-30" width="40" height="60" rx="3" fill="none" stroke="#9d3a49" strokeWidth="1" strokeDasharray="2.5 2" />
            <circle cx="-26" cy="0" r="5" fill="#f3eef5" stroke="#241b1e" strokeWidth="1.4" />
            <circle cx="26" cy="0" r="5" fill="#f3eef5" stroke="#241b1e" strokeWidth="1.4" />
            <MiniStar x={0} y={-10} r={8} color="#9d3a49" />
            <text x="0" y="14" textAnchor="middle" fontSize="7" fill="#241b1e" fontFamily="monospace" fontWeight="700">SESSÃO</text>
            <text x="0" y="23" textAnchor="middle" fontSize="6" fill="#6e5756" fontFamily="monospace">Nº 07</text>
          </g>
          <MiniStar x={48} y={136} r={5} color="#7c5674" />
          <MiniStar x={144} y={32} r={5.5} color="#9d3a49" />
        </svg>
      );

    case 'metas':
      return (
        <svg viewBox="0 0 240 165" className="w-full h-full block" aria-hidden="true">
          <rect width="240" height="165" fill="#f7f1e3" />
          <DaisyBurst x={44} y={38} r={24} color="#e5c6cf" opacity={0.5} />
          <DaisyBurst x={198} y={128} r={26} color="#cad8ce" opacity={0.5} />
          {/* Caminho tracejado subindo até a estrela */}
          <path
            d="M36,132 C76,120 88,82 126,76 C158,70 170,48 192,38"
            fill="none"
            stroke="#9d3a49"
            strokeWidth="1.4"
            strokeDasharray="4 3"
            opacity="0.72"
          />
          {/* Banderola / alvo delicado */}
          <g transform="translate(116, 86)">
            <circle r="44" fill="#fcf8ee" stroke="#241b1e" strokeWidth="1.6" />
            <circle r="31" fill="#f2dfe6" stroke="#9d3a49" strokeWidth="1" strokeDasharray="3 2.5" />
            <circle r="18" fill="#e9f0ea" stroke="#395547" strokeWidth="1.1" />
            <circle r="7" fill="#9d3a49" stroke="#241b1e" strokeWidth="1" />
          </g>
          {/* Flechinha botânica */}
          <g transform="translate(116, 86) rotate(-32)">
            <line x1="2" y1="0" x2="62" y2="0" stroke="#241b1e" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M54,-8 L64,0 L54,8" fill="none" stroke="#9d3a49" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M46,-6 L55,0 L46,6" fill="none" stroke="#9d3a49" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          {/* Lua e estrelinhas de conquista */}
          <MiniStar x={192} y={36} r={9} color="#9d3a49" opacity={0.92} />
          <MiniStar x={52} y={118} r={5.5} color="#395547" />
          <MiniStar x={174} y={122} r={5} color="#241b1e" opacity={0.65} />
          <path d="M62,36 C56,37 53,43 55,49 C57,54 62,55 66,52 C61,52 57,48 58,43 C58.5,39.5 60,37 62,36 Z" fill="#f4e1bc" stroke="#241b1e" strokeWidth="1.1" />
        </svg>
      );

    case 'diario':
      return (
        <svg viewBox="0 0 240 165" className="w-full h-full block" aria-hidden="true">
          <rect width="240" height="165" fill="#f6ecee" />
          <DaisyBurst x={46} y={126} r={24} color="#e2bcc6" opacity={0.48} />
          <DaisyBurst x={198} y={40} r={22} color="#d9c6b4" opacity={0.48} />
          {/* Caderno aberto de diário */}
          <g transform="translate(120, 86) rotate(-3)">
            <rect x="-78" y="-50" width="156" height="100" rx="8" fill="#241b1e" opacity="0.11" transform="translate(3,4)" />
            <rect x="-78" y="-50" width="156" height="100" rx="8" fill="#fcf8ee" stroke="#241b1e" strokeWidth="1.7" />
            <rect x="-78" y="-50" width="14" height="100" rx="4" fill="#9d3a49" stroke="#241b1e" strokeWidth="1.5" />
            {/* Linhas de caderno delicadas */}
            <line x1="-48" y1="-26" x2="60" y2="-26" stroke="#241b1e" strokeWidth="0.9" opacity="0.28" />
            <line x1="-48" y1="-10" x2="60" y2="-10" stroke="#241b1e" strokeWidth="0.9" opacity="0.28" />
            <line x1="-48" y1="6" x2="54" y2="6" stroke="#241b1e" strokeWidth="0.9" opacity="0.28" />
            <line x1="-48" y1="22" x2="36" y2="22" stroke="#241b1e" strokeWidth="0.9" opacity="0.28" />
            {/* Selo de coração em cera */}
            <circle cx="48" cy="24" r="14" fill="#e9bec8" stroke="#9d3a49" strokeWidth="1.1" />
            <path d="M48,22 C45.8,19 42.5,20.5 43.3,23.5 C44,26 48,29 48,29 C48,29 52,26 52.7,23.5 C53.5,20.5 50.2,19 48,22 Z" fill="#9d3a49" />
            {/* Fitinha marcadora */}
            <path d="M10,50 L10,66 L16,60 L22,66 L22,50 Z" fill="#9d3a49" stroke="#241b1e" strokeWidth="1.1" />
            {/* Texto cursivo sutil */}
            <text x="-8" y="-34" textAnchor="middle" fontSize="9.5" fill="#9d3a49" fontFamily="Georgia, serif" fontStyle="italic">querido diário</text>
          </g>
          {/* Caneta-tinteiro delicada */}
          <g transform="translate(178, 56) rotate(36)">
            <rect x="-3.5" y="-26" width="7" height="40" rx="2" fill="#e9d2d8" stroke="#241b1e" strokeWidth="1.2" />
            <polygon points="-3.5,14 3.5,14 0,28" fill="#f5e7cb" stroke="#241b1e" strokeWidth="1.1" />
            <circle cx="0" cy="21" r="1" fill="#241b1e" />
          </g>
          <MiniStar x={38} y={36} r={5} color="#9d3a49" />
          <MiniStar x={196} y={132} r={5.5} color="#241b1e" opacity={0.7} />
        </svg>
      );
  }
}
