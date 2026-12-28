import React, { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { LifeOSState, NavTab } from '../../types/lifeos';
import { RecreioStoreData } from '../../types/recreio';
import { getDailyTarotRecordForDate, hasTarotOnDate } from '../../utils/recreioStorage';
import { getTarotCardById } from '../../data/tarotDeck';

interface MinhaMesinhaProps {
  state: LifeOSState;
  recreio: RecreioStoreData;
  todayISO: string;
  onNavigateTab: (tab: NavTab) => void;
  onOpenWordSearch: () => void;
}

type DeskObjectId =
  | 'plantinha'
  | 'luminaria'
  | 'xicara'
  | 'caderno'
  | 'tarot'
  | 'livro'
  | 'jogos'
  | 'bilhetinhos';

export function MinhaMesinha({
  state,
  recreio,
  todayISO,
  onNavigateTab,
  onOpenWordSearch,
}: MinhaMesinhaProps) {
  const [hovered, setHovered] = useState<DeskObjectId | null>(null);
  const [showGamesChoice, setShowGamesChoice] = useState(false);
  const [cupMessage, setCupMessage] = useState<string | null>(null);

  // Estados reais lidos diretamente do aplicativo
  const habitsDoneToday = state.habits.filter((h) => h.completedDates.includes(todayISO)).length;
  const studyDoneToday = (state.studySessions ?? []).some(
    (s) => s.date === todayISO && s.completed
  );
  const journalToday = state.journal.some((j) => j.date === todayISO);
  const dailyTarot = getDailyTarotRecordForDate(todayISO);
  const dailyCard = dailyTarot ? getTarotCardById(dailyTarot.cardId) : null;
  const tarotRevealedToday = hasTarotOnDate(todayISO, recreio);
  const mediaInProgress = state.media.find((m) => m.status === 'Em andamento');
  const recentMediaToday = recreio.mediaActivityLogs.find((l) => l.date === todayISO);
  const showOpenBook = Boolean(mediaInProgress || recentMediaToday);
  const tasksDoneToday = state.tasks.filter((t) => {
    if (!t.completed) return false;
    const d = recreio.taskCompletionDates[t.id];
    return d === todayISO || (!d && t.createdAt === todayISO);
  }).length;
  const pendingTasks = state.tasks.filter((t) => !t.completed).length;

  const objectMeta: Record<DeskObjectId, { label: string; detail: string }> = {
    plantinha: {
      label: 'Plantinha dos hábitos',
      detail:
        habitsDoneToday > 0
          ? `${habitsDoneToday} ${habitsDoneToday === 1 ? 'hábito cuidado' : 'hábitos cuidados'} hoje`
          : 'Toque para abrir Saúde e Hábitos',
    },
    luminaria: {
      label: 'Luminária dos estudos',
      detail: studyDoneToday
        ? 'Acesa · estudo registrado hoje'
        : 'Toque para abrir Estudos',
    },
    xicara: {
      label: 'Xícara quentinha',
      detail: 'Respire fundo um pouquinho',
    },
    caderno: {
      label: 'Caderno do diário',
      detail: journalToday
        ? 'Com fita marcada · página escrita hoje'
        : 'Toque para abrir Diário',
    },
    tarot: {
      label: dailyCard ? `Carta do dia: ${dailyCard.name}` : 'Carta do dia',
      detail: tarotRevealedToday
        ? 'Virada para cima · toque para abrir Tarot'
        : 'Toque para abrir a Máquina de Tarot',
    },
    livro: {
      label: showOpenBook
        ? `Acompanhando: ${mediaInProgress?.title ?? recentMediaToday?.title ?? 'Obra'}`
        : 'Livro de memórias',
      detail: showOpenBook
        ? 'Aberto · toque para abrir Entretenimento'
        : 'Toque para abrir Entretenimento',
    },
    jogos: {
      label: 'Caderninho de jogos',
      detail: 'Escolha Sudoku ou Caça-palavras',
    },
    bilhetinhos: {
      label: 'Bilhetinhos de tarefas',
      detail:
        tasksDoneToday > 0
          ? `${tasksDoneToday} ${tasksDoneToday === 1 ? 'feito' : 'feitos'} hoje · ${pendingTasks} em aberto`
          : 'Toque para abrir Tarefas',
    },
  };

  const activeTip = hovered ? objectMeta[hovered] : null;

  return (
    <section
      aria-label="Minha Mesinha interativa"
      className="tarot-parchment rounded-[24px] border-[1.5px] border-[#241b1e]/80 shadow-[4px_4px_0_rgba(36,27,30,0.1)] p-4 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#241b1e]/25 pb-2.5">
        <h2 className="font-tarot-serif text-[26px] sm:text-[28px] font-bold text-[#241b1e] leading-tight">
          Minha Mesinha
        </h2>

        {activeTip && (
          <div className="px-3 py-1 rounded-xl bg-[#f1dfe4]/90 border border-dashed border-[#241b1e]/40 text-right max-w-[260px]">
            <p className="font-tarot-serif text-[15px] font-bold text-[#241b1e] leading-tight">
              {activeTip.label}
            </p>
            <p className="font-mono text-[10px] text-[#543f41]">{activeTip.detail}</p>
          </div>
        )}
      </div>

      {/* Cena ilustrada interativa */}
      <div className="relative rounded-[18px] overflow-hidden border-[1.5px] border-[#241b1e] bg-[#f4e7e6] shadow-[inset_0_2px_10px_rgba(92,56,68,0.08)]">
        <svg
          viewBox="0 0 720 430"
          className="w-full h-auto block select-none"
          role="group"
          aria-label="Objetos clicáveis da mesinha"
        >
          <defs>
            <radialGradient id="lampGlowGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f8df9c" stopOpacity="0.88" />
              <stop offset="55%" stopColor="#f5cfa6" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#f5cfa6" stopOpacity="0" />
            </radialGradient>
            <pattern id="deskDots" width="18" height="18" patternUnits="userSpaceOnUse">
              <circle cx="3" cy="3" r="0.8" fill="#8b6b64" opacity="0.22" />
            </pattern>
            <linearGradient id="deskTopGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e8d4c3" />
              <stop offset="100%" stopColor="#dbc0ab" />
            </linearGradient>
          </defs>

          {/* Parede blush pontilhada + aura aquarela */}
          <rect x="0" y="0" width="720" height="252" fill="#f3e5e5" />
          <rect x="0" y="0" width="720" height="252" fill="url(#deskDots)" />
          <ellipse cx="180" cy="90" rx="140" ry="70" fill="#e6c4cf" opacity="0.32" />
          <ellipse cx="565" cy="84" rx="125" ry="62" fill="#cad8ce" opacity="0.28" />

          {/* Estrelas e lua penduradas na parede */}
          <g className="animate-recreio-float" opacity="0.85">
            <line x1="358" y1="0" x2="358" y2="48" stroke="#241b1e" strokeWidth="1" strokeDasharray="3 3" opacity="0.45" />
            <path
              d="M366,44 C351,45 344,59 349,73 C354,84 366,86 376,80 C363,80 355,70 357,58 C358,51 362,46 366,44 Z"
              fill="#f7ecd2"
              stroke="#241b1e"
              strokeWidth="1.4"
            />
          </g>
          <g className="animate-recreio-twinkle">
            <line x1="422" y1="0" x2="422" y2="38" stroke="#241b1e" strokeWidth="0.9" strokeDasharray="2 3" opacity="0.4" />
            <path d="M422,34 L424,41 L431,43 L424,45 L422,52 L420,45 L413,43 L420,41 Z" fill="#dfaeb9" stroke="#241b1e" strokeWidth="1" />
          </g>
          <g opacity="0.72">
            <path d="M294,48 L295.5,52 L299.5,53.5 L295.5,55 L294,59 L292.5,55 L288.5,53.5 L292.5,52 Z" fill="#241b1e" />
            <path d="M472,72 L473.2,75 L476.2,76.2 L473.2,77.4 L472,80.4 L470.8,77.4 L467.8,76.2 L470.8,75 Z" fill="#9d3a49" />
            <circle cx="322" cy="86" r="1.8" fill="#241b1e" opacity="0.55" />
            <circle cx="445" cy="88" r="1.5" fill="#9d3a49" opacity="0.55" />
          </g>

          {/* Tampo da mesinha de madeira clara creme */}
          <path d="M0,252 L720,252 L720,430 L0,430 Z" fill="url(#deskTopGrad)" />
          <line x1="0" y1="252" x2="720" y2="252" stroke="#241b1e" strokeWidth="2.2" />
          <line x1="0" y1="258" x2="720" y2="258" stroke="#faf4e8" strokeWidth="2" opacity="0.55" />
          {/* Toalhinha rendada / papel de fundo */}
          <ellipse cx="372" cy="340" rx="145" ry="44" fill="#faf4e8" stroke="#241b1e" strokeWidth="1" strokeDasharray="4 4" opacity="0.65" />
          {/* Veios sutis da madeira */}
          <path d="M36,315 Q160,310 290,318" fill="none" stroke="#b69780" strokeWidth="1" opacity="0.4" />
          <path d="M440,382 Q565,376 688,386" fill="none" stroke="#b69780" strokeWidth="1" opacity="0.4" />

          {/* =====================================================
           * 1. BILHETINHOS / POST-ITS NA PAREDE (Tarefas)
           * ===================================================== */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Bilhetinhos de tarefas. Abrir aba Tarefas."
            className="cursor-pointer outline-none"
            onMouseEnter={() => setHovered('bilhetinhos')}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered('bilhetinhos')}
            onBlur={() => setHovered(null)}
            onClick={() => onNavigateTab('Tarefas')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onNavigateTab('Tarefas');
              }
            }}
          >
            {/* Moldura cortiça/papel */}
            <rect x="44" y="42" width="152" height="122" rx="10" fill="#faf4e8" stroke="#241b1e" strokeWidth="1.8" />
            <rect x="52" y="50" width="136" height="106" rx="6" fill="#f0dfd8" stroke="#241b1e" strokeWidth="0.9" strokeDasharray="3 3" opacity="0.7" />
            {/* Post-it 1 */}
            <g transform="translate(62, 62) rotate(-3)">
              <rect width="52" height="50" rx="3" fill="#fcf6df" stroke="#241b1e" strokeWidth="1.3" />
              <rect x="16" y="-4" width="20" height="8" rx="1" fill="#dfaeb9" stroke="#241b1e" strokeWidth="0.9" />
              <line x1="8" y1="16" x2="42" y2="16" stroke="#241b1e" strokeWidth="1.1" opacity="0.55" />
              <line x1="8" y1="25" x2="36" y2="25" stroke="#241b1e" strokeWidth="1.1" opacity="0.55" />
              {tasksDoneToday > 0 && (
                <g transform="translate(26, 36) rotate(-10)">
                  <rect x="-18" y="-7" width="36" height="13" rx="2" fill="none" stroke="#9d3a49" strokeWidth="1.2" strokeDasharray="2 1" />
                  <text y="3" textAnchor="middle" fontSize="7.5" fill="#9d3a49" fontFamily="monospace" fontWeight="700">FEITO</text>
                </g>
              )}
            </g>
            {/* Post-it 2 */}
            <g transform="translate(124, 72) rotate(4)">
              <rect width="54" height="52" rx="3" fill="#f2dfe6" stroke="#241b1e" strokeWidth="1.3" />
              <circle cx="27" cy="4" r="3.5" fill="#9d3a49" stroke="#241b1e" strokeWidth="0.9" />
              <line x1="9" y1="20" x2="43" y2="20" stroke="#241b1e" strokeWidth="1.1" opacity="0.5" />
              <line x1="9" y1="29" x2="38" y2="29" stroke="#241b1e" strokeWidth="1.1" opacity="0.5" />
              <text x="27" y="43" textAnchor="middle" fontSize="8" fill="#543f41" fontFamily="monospace">
                {pendingTasks > 0 ? `${pendingTasks} aberta${pendingTasks > 1 ? 's' : ''}` : 'em paz'}
              </text>
            </g>
            <text x="120" y="150" textAnchor="middle" fontSize="9.5" fill="#543f41" fontFamily="monospace" letterSpacing="1">
              TAREFAS
            </text>
          </g>

          {/* =====================================================
           * 2. LUMINÁRIA (Estudos)
           * ===================================================== */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Luminária dos estudos. Abrir aba Estudos."
            className="cursor-pointer outline-none"
            onMouseEnter={() => setHovered('luminaria')}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered('luminaria')}
            onBlur={() => setHovered(null)}
            onClick={() => onNavigateTab('Estudos')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onNavigateTab('Estudos');
              }
            }}
          >
            {studyDoneToday && (
              <ellipse cx="595" cy="198" rx="92" ry="86" fill="url(#lampGlowGrad)" className="animate-recreio-glow" />
            )}
            {/* Sombra */}
            <ellipse cx="595" cy="285" rx="34" ry="8" fill="#241b1e" opacity="0.14" />
            {/* Base e haste */}
            <path d="M565,282 Q595,274 625,282 L620,272 L570,272 Z" fill="#ebd2d8" stroke="#241b1e" strokeWidth="1.6" />
            <line x1="595" y1="272" x2="595" y2="198" stroke="#241b1e" strokeWidth="3.2" />
            <line x1="595" y1="272" x2="595" y2="198" stroke="#d5be98" strokeWidth="1.5" />
            {/* Cúpula plissada */}
            <polygon
              points="550,202 640,202 624,142 566,142"
              fill={studyDoneToday ? '#f8e6b8' : '#f4e6e1'}
              stroke="#241b1e"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <line x1="576" y1="142" x2="568" y2="202" stroke="#241b1e" strokeWidth="0.9" opacity="0.4" />
            <line x1="595" y1="142" x2="595" y2="202" stroke="#241b1e" strokeWidth="0.9" opacity="0.4" />
            <line x1="614" y1="142" x2="622" y2="202" stroke="#241b1e" strokeWidth="0.9" opacity="0.4" />
            <ellipse cx="595" cy="142" rx="29" ry="5" fill="#9d3a49" stroke="#241b1e" strokeWidth="1.4" />
            <text x="595" y="298" textAnchor="middle" fontSize="9.5" fill="#543f41" fontFamily="monospace" letterSpacing="1">
              ESTUDOS
            </text>
          </g>

          {/* =====================================================
           * 3. PLANTINHA DOS HÁBITOS (Saúde / Hábitos)
           * ===================================================== */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Plantinha dos hábitos. Abrir aba Saúde."
            className="cursor-pointer outline-none"
            onMouseEnter={() => setHovered('plantinha')}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered('plantinha')}
            onBlur={() => setHovered(null)}
            onClick={() => onNavigateTab('Saúde')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onNavigateTab('Saúde');
              }
            }}
          >
            <ellipse cx="106" cy="316" rx="34" ry="8" fill="#241b1e" opacity="0.16" />
            {/* Vasinho */}
            <path d="M78,272 L134,272 L125,314 L87,314 Z" fill="#d9b29a" stroke="#241b1e" strokeWidth="1.8" strokeLinejoin="round" />
            <rect x="74" y="263" width="64" height="12" rx="3" fill="#e5c6b0" stroke="#241b1e" strokeWidth="1.6" />
            {/* Laço bordô no vasinho */}
            <path d="M106,288 C95,280 91,290 100,293 Z" fill="#9d3a49" stroke="#241b1e" strokeWidth="1" />
            <path d="M106,288 C117,280 121,290 112,293 Z" fill="#9d3a49" stroke="#241b1e" strokeWidth="1" />
            <circle cx="106" cy="289" r="2.2" fill="#faf4e8" stroke="#241b1e" strokeWidth="0.9" />
            {/* Folhas */}
            <path d="M106,263 C92,240 66,236 62,216 C82,214 98,232 106,263 Z" fill="#7d9c87" stroke="#241b1e" strokeWidth="1.5" />
            <path d="M106,263 C122,240 144,238 150,218 C130,214 114,232 106,263 Z" fill="#8ea894" stroke="#241b1e" strokeWidth="1.5" />
            <path d="M106,263 C98,230 98,200 106,184 C116,200 114,230 106,263 Z" fill="#6f8e79" stroke="#241b1e" strokeWidth="1.5" />
            {/* Flores que brotam conforme hábitos concluídos hoje */}
            {habitsDoneToday >= 1 && (
              <g transform="translate(106, 184)">
                <circle r="7.5" fill="#dfaeb9" stroke="#241b1e" strokeWidth="1.2" />
                <circle r="3" fill="#f7e7c1" stroke="#241b1e" strokeWidth="0.8" />
              </g>
            )}
            {habitsDoneToday >= 2 && (
              <g transform="translate(72, 214)">
                <circle r="6.5" fill="#faf4e8" stroke="#241b1e" strokeWidth="1.1" />
                <circle r="2.4" fill="#dfaeb9" />
              </g>
            )}
            {habitsDoneToday >= 3 && (
              <g transform="translate(141, 216)">
                <circle r="6.5" fill="#e9c8d0" stroke="#241b1e" strokeWidth="1.1" />
                <circle r="2.4" fill="#f7e7c1" />
              </g>
            )}
            <text x="106" y="332" textAnchor="middle" fontSize="9.5" fill="#543f41" fontFamily="monospace" letterSpacing="1">
              HÁBITOS
            </text>
          </g>

          {/* =====================================================
           * 4. CARTA DE TAROT APOIADA (Tarot)
           * ===================================================== */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Carta de tarot. Abrir aba Tarot."
            className="cursor-pointer outline-none"
            onMouseEnter={() => setHovered('tarot')}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered('tarot')}
            onBlur={() => setHovered(null)}
            onClick={() => onNavigateTab('Tarot')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onNavigateTab('Tarot');
              }
            }}
          >
            {/* Suporte de madeira */}
            <rect x="210" y="294" width="74" height="11" rx="3" fill="#a87d65" stroke="#241b1e" strokeWidth="1.4" />
            <g transform="translate(218, 198) rotate(-3)">
              <rect
                width="62"
                height="98"
                rx="6"
                fill={tarotRevealedToday ? '#fcf8ee' : '#efd7dd'}
                stroke="#241b1e"
                strokeWidth="1.9"
              />
              <rect
                x="5"
                y="5"
                width="52"
                height="88"
                rx="3"
                fill="none"
                stroke={tarotRevealedToday ? '#9d3a49' : '#241b1e'}
                strokeWidth="1"
                strokeDasharray={tarotRevealedToday ? undefined : '3 2'}
                opacity="0.7"
              />
              {tarotRevealedToday ? (
                <>
                  <circle cx="31" cy="40" r="14" fill="#ebd2d8" opacity="0.7" />
                  <path
                    d="M31,26 L33.5,36.5 L44,39 L33.5,41.5 L31,52 L28.5,41.5 L18,39 L28.5,36.5 Z"
                    fill="#9d3a49"
                    opacity="0.9"
                  />
                  <text x="31" y="74" textAnchor="middle" fontSize="6.5" fill="#241b1e" fontFamily="Georgia, serif" fontWeight="700">
                    {(dailyCard?.name ?? 'Revelada').slice(0, 12)}
                  </text>
                  <text x="31" y="84" textAnchor="middle" fontSize="6" fill="#9d3a49" fontFamily="monospace">
                    ✶ HOJE ✶
                  </text>
                </>
              ) : (
                <>
                  <path
                    d="M31,34 L33,43 L42,45 L33,47 L31,56 L29,47 L20,45 L29,43 Z"
                    fill="none"
                    stroke="#241b1e"
                    strokeWidth="1.3"
                  />
                  <text x="31" y="74" textAnchor="middle" fontSize="6.5" fill="#543f41" fontFamily="monospace">
                    TAROT
                  </text>
                </>
              )}
            </g>
            <text x="247" y="321" textAnchor="middle" fontSize="9.5" fill="#543f41" fontFamily="monospace" letterSpacing="1">
              TAROT
            </text>
          </g>

          {/* =====================================================
           * 5. CADERNO / ENVELOPE (Diário)
           * ===================================================== */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Caderno do diário. Abrir aba Diário."
            className="cursor-pointer outline-none"
            onMouseEnter={() => setHovered('caderno')}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered('caderno')}
            onBlur={() => setHovered(null)}
            onClick={() => onNavigateTab('Diário')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onNavigateTab('Diário');
              }
            }}
          >
            <g transform="translate(298, 292) rotate(2)">
              <rect x="4" y="6" width="124" height="74" rx="5" fill="#241b1e" opacity="0.14" />
              <rect width="124" height="74" rx="5" fill="#faf4e8" stroke="#241b1e" strokeWidth="1.8" />
              <rect x="0" y="0" width="13" height="74" rx="3" fill="#9d3a49" stroke="#241b1e" strokeWidth="1.6" />
              <line x1="25" y1="22" x2="108" y2="22" stroke="#241b1e" strokeWidth="1" opacity="0.3" />
              <line x1="25" y1="35" x2="108" y2="35" stroke="#241b1e" strokeWidth="1" opacity="0.3" />
              <line x1="25" y1="48" x2="90" y2="48" stroke="#241b1e" strokeWidth="1" opacity="0.3" />
              <text x="68" y="64" textAnchor="middle" fontSize="13" fill="#241b1e" fontFamily="Georgia, serif" fontStyle="italic">
                diário
              </text>
              {/* Fitinha marcadora quando há registro no Diário hoje */}
              {journalToday && (
                <path d="M98,74 L98,94 L104,88 L110,94 L110,74 Z" fill="#9d3a49" stroke="#241b1e" strokeWidth="1.2" />
              )}
            </g>
            <text x="360" y="388" textAnchor="middle" fontSize="9.5" fill="#543f41" fontFamily="monospace" letterSpacing="1">
              DIÁRIO
            </text>
          </g>

          {/* =====================================================
           * 6. XÍCARA QUENTINHA (Pausa afetiva)
           * ===================================================== */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Xícara quentinha. Fazer uma pausa."
            className="cursor-pointer outline-none"
            onMouseEnter={() => setHovered('xicara')}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered('xicara')}
            onBlur={() => setHovered(null)}
            onClick={() =>
              setCupMessage('Um gole de calma antes de continuar. Nada aqui tem pressa.')
            }
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setCupMessage('Um gole de calma antes de continuar. Nada aqui tem pressa.');
              }
            }}
          >
            {/* Fumacinha discreta animada */}
            <g className="animate-recreio-steam" opacity="0.58" fill="none" stroke="#8a6c70" strokeWidth="1.6" strokeLinecap="round">
              <path d="M362,216 C356,204 368,196 362,184" />
              <path d="M376,214 C382,202 370,192 377,178" />
            </g>
            {/* Pires */}
            <ellipse cx="372" cy="264" rx="34" ry="8" fill="#fcf8ee" stroke="#241b1e" strokeWidth="1.5" />
            {/* Alça */}
            <path d="M394,234 C410,234 410,254 393,254" fill="none" stroke="#241b1e" strokeWidth="2.8" />
            <path d="M394,234 C409,234 409,254 393,254" fill="none" stroke="#f2dfe6" strokeWidth="1.2" />
            {/* Corpo da xícara */}
            <path d="M348,226 L396,226 L391,257 C389,264 381,266 372,266 C363,266 355,264 353,257 Z" fill="#f2dfe6" stroke="#241b1e" strokeWidth="1.7" />
            <ellipse cx="372" cy="226" rx="24" ry="5" fill="#9c6c56" stroke="#241b1e" strokeWidth="1.3" />
            {/* Coraçãozinho na xícara */}
            <path d="M372,243 C369,239 365,241 366,245 C367,248 372,251 372,251 C372,251 377,248 378,245 C379,241 375,239 372,243 Z" fill="#9d3a49" />
          </g>

          {/* =====================================================
           * 7. LIVRO (Entretenimento)
           * ===================================================== */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Livro. Abrir aba Entretenimento."
            className="cursor-pointer outline-none"
            onMouseEnter={() => setHovered('livro')}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered('livro')}
            onBlur={() => setHovered(null)}
            onClick={() => onNavigateTab('Entretenimento')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onNavigateTab('Entretenimento');
              }
            }}
          >
            {showOpenBook ? (
              /* Livro aberto */
              <g transform="translate(442, 238)">
                <path
                  d="M0,12 Q30,2 60,12 Q90,2 120,12 L120,62 Q90,52 60,62 Q30,52 0,62 Z"
                  fill="#faf4e8"
                  stroke="#241b1e"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <line x1="60" y1="12" x2="60" y2="62" stroke="#241b1e" strokeWidth="1.5" />
                <line x1="14" y1="24" x2="48" y2="22" stroke="#241b1e" strokeWidth="1" opacity="0.45" />
                <line x1="14" y1="33" x2="48" y2="31" stroke="#241b1e" strokeWidth="1" opacity="0.45" />
                <line x1="14" y1="42" x2="40" y2="40" stroke="#241b1e" strokeWidth="1" opacity="0.45" />
                <line x1="72" y1="22" x2="106" y2="24" stroke="#241b1e" strokeWidth="1" opacity="0.45" />
                <line x1="72" y1="31" x2="106" y2="33" stroke="#241b1e" strokeWidth="1" opacity="0.45" />
                <path d="M84,9 L84,38 L90,32 L96,38 L96,8" fill="#9d3a49" stroke="#241b1e" strokeWidth="0.9" />
              </g>
            ) : (
              /* Pilha aconchegante de livros fechados */
              <g transform="translate(448, 250)">
                <rect x="6" y="24" width="104" height="22" rx="4" fill="#d9c6d4" stroke="#241b1e" strokeWidth="1.6" />
                <rect x="0" y="6" width="110" height="20" rx="4" fill="#c9d7ce" stroke="#241b1e" strokeWidth="1.6" />
                <line x1="14" y1="16" x2="96" y2="16" stroke="#241b1e" strokeWidth="0.9" strokeDasharray="3 3" opacity="0.5" />
              </g>
            )}
            <text x="502" y="316" textAnchor="middle" fontSize="9.5" fill="#543f41" fontFamily="monospace" letterSpacing="1">
              LIVROS &amp; TELAS
            </text>
          </g>

          {/* =====================================================
           * 8. CADERNINHO DE JOGOS (Sudoku ou Caça-palavras)
           * ===================================================== */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Caderninho de jogos. Escolher Sudoku ou Caça-palavras."
            className="cursor-pointer outline-none"
            onMouseEnter={() => setHovered('jogos')}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered('jogos')}
            onBlur={() => setHovered(null)}
            onClick={() => setShowGamesChoice((v) => !v)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setShowGamesChoice((v) => !v);
              }
            }}
          >
            <g transform="translate(534, 316) rotate(-5)">
              <rect x="3" y="4" width="106" height="68" rx="4" fill="#241b1e" opacity="0.14" />
              <rect width="106" height="68" rx="4" fill="#ebf2ec" stroke="#241b1e" strokeWidth="1.7" />
              <rect x="10" y="10" width="40" height="40" rx="2" fill="#fcf8ee" stroke="#241b1e" strokeWidth="1.2" />
              <line x1="23.3" y1="10" x2="23.3" y2="50" stroke="#241b1e" strokeWidth="0.8" opacity="0.5" />
              <line x1="36.6" y1="10" x2="36.6" y2="50" stroke="#241b1e" strokeWidth="0.8" opacity="0.5" />
              <line x1="10" y1="23.3" x2="50" y2="23.3" stroke="#241b1e" strokeWidth="0.8" opacity="0.5" />
              <line x1="10" y1="36.6" x2="50" y2="36.6" stroke="#241b1e" strokeWidth="0.8" opacity="0.5" />
              <text x="16.5" y="19" fontSize="8" fill="#395547" fontFamily="Georgia, serif" fontWeight="700" textAnchor="middle">5</text>
              <text x="43" y="32.5" fontSize="8" fill="#9d3a49" fontFamily="Georgia, serif" fontWeight="700" textAnchor="middle">9</text>
              <text x="78" y="29" textAnchor="middle" fontSize="9.5" fill="#241b1e" fontFamily="Georgia, serif" fontStyle="italic">jogos</text>
              <text x="78" y="42" textAnchor="middle" fontSize="7" fill="#395547" fontFamily="monospace">SUDOKU</text>
              <text x="78" y="51" textAnchor="middle" fontSize="7" fill="#9d3a49" fontFamily="monospace">PALAVRAS</text>
            </g>
            <text x="588" y="405" textAnchor="middle" fontSize="9.5" fill="#543f41" fontFamily="monospace" letterSpacing="1">
              JOGUINHOS
            </text>
          </g>
        </svg>

        {/* Popover de escolha para o caderninho de jogos */}
        {showGamesChoice && (
          <div className="absolute bottom-3 right-3 sm:bottom-5 sm:right-5 rounded-2xl bg-[#faf4e8] border-2 border-[#241b1e] shadow-[4px_4px_0_rgba(36,27,30,0.18)] p-3 flex flex-col gap-2 min-w-[200px]">
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#6e5756]">
              Qual caderninho abrir?
            </p>
            <button
              type="button"
              onClick={() => {
                setShowGamesChoice(false);
                onOpenWordSearch();
              }}
              className="px-3 py-2 rounded-full bg-[#e9f0ea] hover:bg-[#dce7de] border border-[#241b1e] text-[12.5px] font-semibold text-[#241b1e] inline-flex items-center justify-between gap-2 cursor-pointer"
            >
              <span>Caça-palavras</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#395547]" />
            </button>
            <button
              type="button"
              onClick={() => {
                setShowGamesChoice(false);
                onNavigateTab('Sudoku');
              }}
              className="px-3 py-2 rounded-full bg-[#f2dfe6] hover:bg-[#ebd0da] border border-[#241b1e] text-[12.5px] font-semibold text-[#241b1e] inline-flex items-center justify-between gap-2 cursor-pointer"
            >
              <span>Sudoku</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#9d3a49]" />
            </button>
          </div>
        )}

        {/* Recadinho delicado da xícara */}
        {cupMessage && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-[#faf4e8] border-[1.5px] border-[#241b1e] shadow-[3px_3px_0_rgba(36,27,30,0.12)] flex items-center gap-2 max-w-[90%]">
            <Sparkles className="w-3.5 h-3.5 text-[#9d3a49] shrink-0" />
            <span className="font-tarot-serif italic text-[15px] text-[#241b1e] truncate">
              {cupMessage}
            </span>
            <button
              type="button"
              onClick={() => setCupMessage(null)}
              className="font-mono text-[10px] text-[#6e5756] hover:text-[#241b1e] cursor-pointer ml-1"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* Atalhos rápidos em pílula para toque super confortável no celular */}
      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          onClick={() => onNavigateTab('Saúde')}
          className="px-3 py-1.5 rounded-full bg-[#ebf2ec] border border-[#241b1e]/45 text-[12px] font-medium text-[#241b1e] hover:bg-[#dbe7de] cursor-pointer"
        >
          Plantinha · Saúde
        </button>
        <button
          type="button"
          onClick={() => onNavigateTab('Estudos')}
          className="px-3 py-1.5 rounded-full bg-[#f8f0df] border border-[#241b1e]/45 text-[12px] font-medium text-[#241b1e] hover:bg-[#f0e2c9] cursor-pointer"
        >
          Luminária · Estudos
        </button>
        <button
          type="button"
          onClick={() => onNavigateTab('Diário')}
          className="px-3 py-1.5 rounded-full bg-[#f5ece1] border border-[#241b1e]/45 text-[12px] font-medium text-[#241b1e] hover:bg-[#eadbcc] cursor-pointer"
        >
          Caderno · Diário
        </button>
        <button
          type="button"
          onClick={() => onNavigateTab('Tarot')}
          className="px-3 py-1.5 rounded-full bg-[#f2dfe6] border border-[#241b1e]/45 text-[12px] font-medium text-[#241b1e] hover:bg-[#e6ccd6] cursor-pointer"
        >
          Carta · Tarot
        </button>
        <button
          type="button"
          onClick={() => onNavigateTab('Entretenimento')}
          className="px-3 py-1.5 rounded-full bg-[#f0ecf4] border border-[#241b1e]/45 text-[12px] font-medium text-[#241b1e] hover:bg-[#e2dce9] cursor-pointer"
        >
          Livro · Entretenimento
        </button>
        <button
          type="button"
          onClick={() => onNavigateTab('Tarefas')}
          className="px-3 py-1.5 rounded-full bg-[#fcf6df] border border-[#241b1e]/45 text-[12px] font-medium text-[#241b1e] hover:bg-[#f3e9c5] cursor-pointer"
        >
          Bilhetinhos · Tarefas
        </button>
      </div>
    </section>
  );
}
