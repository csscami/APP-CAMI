import React from 'react';

/**
 * Ilustração botânica de lírios desenhada à bico de pena (inspirada diretamente
 * na página direita da referência de livro de Sudoku enviada pela usuária).
 */
export function BotanicalLilyIllustration({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 280"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      {/* Hastes delicadas */}
      <path
        d="M118 258 C114 212 108 172 102 128 C98 98 96 76 100 58"
        stroke="#221a1d"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M118 258 C126 218 140 184 156 154"
        stroke="#221a1d"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M112 204 C92 178 72 152 62 126"
        stroke="#221a1d"
        strokeWidth="1.35"
        strokeLinecap="round"
      />

      {/* Folhas finas alongadas */}
      <path
        d="M108 214 C82 208 62 192 52 172 C74 176 96 190 108 214 Z"
        fill="#f7f0e1"
        stroke="#221a1d"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path d="M104 210 C86 196 72 186 58 176" stroke="#221a1d" strokeWidth="0.7" />
      <path
        d="M124 226 C148 218 168 198 178 176 C156 184 138 202 124 226 Z"
        fill="#f7f0e1"
        stroke="#221a1d"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path d="M128 222 C146 208 160 194 172 182" stroke="#221a1d" strokeWidth="0.7" />
      <path
        d="M98 158 C78 156 58 148 44 136 C64 134 84 140 98 158 Z"
        fill="#e7cfd6"
        fillOpacity="0.45"
        stroke="#221a1d"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Lírio superior esquerdo */}
      <g transform="translate(88, 66) rotate(-18)">
        {[
          'M0,0 C-14,-18 -14,-38 0,-46 C14,-38 14,-18 0,0 Z',
          'M0,0 C20,-12 38,-6 44,8 C28,16 12,12 0,0 Z',
          'M0,0 C16,18 18,36 4,44 C-8,34 -10,16 0,0 Z',
          'M0,0 C-18,16 -36,14 -42,0 C-30,-12 -14,-10 0,0 Z',
          'M0,0 C-22,-10 -34,-26 -24,-36 C-12,-28 -6,-14 0,0 Z',
        ].map((d, i) => (
          <path
            key={i}
            d={d}
            fill={i % 2 === 0 ? '#f7f0e1' : '#f1dce0'}
            fillOpacity={i % 2 === 0 ? '0.96' : '0.62'}
            stroke="#221a1d"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
        ))}
        {/* Pontilhismo delicado e estames */}
        <circle cx="0" cy="-12" r="1.1" fill="#221a1d" />
        <circle cx="4" cy="-18" r="0.9" fill="#221a1d" />
        <circle cx="-4" cy="-16" r="0.9" fill="#221a1d" />
        <circle cx="12" cy="2" r="1" fill="#221a1d" />
        <circle cx="-11" cy="3" r="1" fill="#221a1d" />
        <line x1="0" y1="0" x2="10" y2="-16" stroke="#a43b49" strokeWidth="1" />
        <line x1="0" y1="0" x2="-8" y2="-15" stroke="#a43b49" strokeWidth="1" />
        <line x1="0" y1="0" x2="4" y2="-20" stroke="#a43b49" strokeWidth="1" />
        <circle cx="10" cy="-16" r="1.8" fill="#a43b49" />
        <circle cx="-8" cy="-15" r="1.8" fill="#a43b49" />
        <circle cx="4" cy="-20" r="1.8" fill="#a43b49" />
      </g>

      {/* Lírio principal direito */}
      <g transform="translate(154, 140) rotate(16) scale(1.06)">
        {[
          'M0,0 C-14,-18 -14,-38 0,-46 C14,-38 14,-18 0,0 Z',
          'M0,0 C20,-12 38,-6 44,8 C28,16 12,12 0,0 Z',
          'M0,0 C16,18 18,36 4,44 C-8,34 -10,16 0,0 Z',
          'M0,0 C-18,16 -36,14 -42,0 C-30,-12 -14,-10 0,0 Z',
          'M0,0 C-22,-10 -34,-26 -24,-36 C-12,-28 -6,-14 0,0 Z',
          'M0,0 C18,-22 32,-24 38,-14 C28,-2 14,0 0,0 Z',
        ].map((d, i) => (
          <path
            key={i}
            d={d}
            fill={i % 2 === 0 ? '#f7f0e1' : '#edd5dc'}
            fillOpacity={i % 2 === 0 ? '0.96' : '0.58'}
            stroke="#221a1d"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
        ))}
        <circle cx="-6" cy="-14" r="1" fill="#221a1d" />
        <circle cx="6" cy="-12" r="1" fill="#221a1d" />
        <circle cx="14" cy="4" r="0.9" fill="#221a1d" />
        <circle cx="-12" cy="5" r="0.9" fill="#221a1d" />
        <circle cx="2" cy="14" r="1" fill="#221a1d" />
        <line x1="0" y1="0" x2="12" y2="-14" stroke="#a43b49" strokeWidth="1" />
        <line x1="0" y1="0" x2="-9" y2="-14" stroke="#a43b49" strokeWidth="1" />
        <line x1="0" y1="0" x2="3" y2="-19" stroke="#a43b49" strokeWidth="1" />
        <circle cx="12" cy="-14" r="1.9" fill="#a43b49" />
        <circle cx="-9" cy="-14" r="1.9" fill="#a43b49" />
        <circle cx="3" cy="-19" r="1.9" fill="#a43b49" />
      </g>

      {/* Botão lateral delicado */}
      <g transform="translate(64, 114) rotate(-32)">
        <path
          d="M0,12 C-10,-4 -8,-22 0,-28 C8,-22 10,-4 0,12 Z"
          fill="#efd9df"
          stroke="#221a1d"
          strokeWidth="1.25"
        />
        <line x1="0" y1="-26" x2="0" y2="10" stroke="#221a1d" strokeWidth="0.7" />
      </g>
    </svg>
  );
}

/** Pequeno ramalhete simétrico para colocar logo abaixo do número da página. */
export function TinyFloralVignette({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 88 26"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <path d="M44 21 C34 14 24 12 14 14" stroke="#221a1d" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M44 21 C54 14 64 12 74 14" stroke="#221a1d" strokeWidth="1.1" strokeLinecap="round" />
      <circle cx="44" cy="12" r="3.4" fill="#d99eb0" stroke="#221a1d" strokeWidth="1" />
      <circle cx="28" cy="10" r="2.6" fill="#f7f0e1" stroke="#221a1d" strokeWidth="1" />
      <circle cx="60" cy="10" r="2.6" fill="#f7f0e1" stroke="#221a1d" strokeWidth="1" />
      <circle cx="15" cy="14" r="1.8" fill="#a43b49" />
      <circle cx="73" cy="14" r="1.8" fill="#a43b49" />
      <path d="M36 18 C34 14 38 11 40 15" stroke="#221a1d" strokeWidth="0.9" />
      <path d="M52 18 C54 14 50 11 48 15" stroke="#221a1d" strokeWidth="0.9" />
    </svg>
  );
}

/** Laço pontilhado delicado inspirado na capa de ponto-cruz das referências. */
export function CrossStitchBow({ className = '' }: { className?: string }) {
  const dots: Array<[number, number]> = [
    // Laço esquerdo
    [16, 12], [20, 10], [24, 10], [28, 12], [32, 15], [36, 18],
    [14, 16], [14, 20], [16, 24], [20, 26], [24, 26], [28, 24], [32, 21],
    // Laço direito
    [64, 12], [60, 10], [56, 10], [52, 12], [48, 15], [44, 18],
    [66, 16], [66, 20], [64, 24], [60, 26], [56, 26], [52, 24], [48, 21],
    // Centro e fitas
    [40, 18], [40, 22], [36, 26], [32, 31], [29, 36],
    [44, 26], [48, 31], [51, 36],
  ];
  return (
    <svg viewBox="0 0 80 42" className={className} aria-hidden="true">
      {dots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.45" fill="currentColor" />
      ))}
    </svg>
  );
}
