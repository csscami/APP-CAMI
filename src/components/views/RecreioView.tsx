import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { LifeOSState, NavTab } from '../../types/lifeos';
import { RecreioSection, RecreioStoreData } from '../../types/recreio';
import { loadRecreioData, RECREIO_UPDATE_EVENT } from '../../utils/recreioStorage';
import { MinhaMesinha } from '../recreio/MinhaMesinha';
import { CacaPalavras } from '../recreio/CacaPalavras';
import { RecreioTileArt, RecreioTileId } from '../recreio/RecreioTileArt';

interface RecreioViewProps {
  state: LifeOSState;
  todayISO: string;
  onSelectTab: (tab: NavTab) => void;
}

const SECTION_TABS: Array<{ id: RecreioSection; label: string }> = [
  { id: 'mesinha', label: 'Minha Mesinha' },
  { id: 'caca-palavras', label: 'Caça-palavras' },
];

interface GalleryTile {
  id: RecreioTileId;
  title: string;
  tiltClass: string;
  tapeColor: string;
  onOpen: () => void;
}

export function RecreioView({ state, todayISO, onSelectTab }: RecreioViewProps) {
  const [section, setSection] = useState<RecreioSection>('hub');
  const [recreio, setRecreio] = useState<RecreioStoreData>(() => loadRecreioData());

  useEffect(() => {
    const sync = () => {
      setRecreio(loadRecreioData());
    };
    window.addEventListener(RECREIO_UPDATE_EVENT, sync);
    return () => window.removeEventListener(RECREIO_UPDATE_EVENT, sync);
  }, []);

  const galleryTiles: GalleryTile[] = [
    {
      id: 'mesinha',
      title: 'Minha Mesinha',
      tiltClass: '-rotate-[1deg]',
      tapeColor: 'bg-[#e3c3cc]/80',
      onOpen: () => setSection('mesinha'),
    },
    {
      id: 'tarot',
      title: 'Máquina de Tarot',
      tiltClass: 'rotate-[1.2deg]',
      tapeColor: 'bg-[#d9c8b4]/80',
      onOpen: () => onSelectTab('Tarot'),
    },
    {
      id: 'sudoku',
      title: 'Sudoku',
      tiltClass: '-rotate-[0.8deg]',
      tapeColor: 'bg-[#c5d4c8]/85',
      onOpen: () => onSelectTab('Sudoku'),
    },
    {
      id: 'caca-palavras',
      title: 'Caça-palavras',
      tiltClass: 'rotate-[1.4deg]',
      tapeColor: 'bg-[#e3c3cc]/80',
      onOpen: () => setSection('caca-palavras'),
    },
    {
      id: 'entretenimento',
      title: 'Entretenimento',
      tiltClass: 'rotate-[0.9deg]',
      tapeColor: 'bg-[#d6cce0]/85',
      onOpen: () => onSelectTab('Entretenimento'),
    },
    {
      id: 'diario',
      title: 'Diário',
      tiltClass: '-rotate-[0.9deg]',
      tapeColor: 'bg-[#e3c3cc]/80',
      onOpen: () => onSelectTab('Diário'),
    },
    {
      id: 'metas',
      title: 'Metas',
      tiltClass: 'rotate-[1.1deg]',
      tapeColor: 'bg-[#c5d4c8]/85',
      onOpen: () => onSelectTab('Metas'),
    },
  ];

  return (
    <div className="max-w-[1100px] mx-auto space-y-6 pb-8">
      <header className="tarot-parchment relative overflow-hidden rounded-[26px] border-2 border-[#241b1e] shadow-[5px_5px_0_rgba(36,27,30,0.12)] px-5 sm:px-8 py-4 sm:py-5">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            {section !== 'hub' && (
              <button
                type="button"
                onClick={() => setSection('hub')}
                className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#9d3a49] hover:text-[#241b1e] cursor-pointer mb-0.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Journal</span>
              </button>
            )}
            <h1 className="font-tarot-script text-[52px] sm:text-[64px] leading-[0.88] text-[#241b1e]">
              Journal
            </h1>
          </div>

          <div className="shrink-0 relative rotate-[2deg] rounded-[14px] bg-[#fcf8ee] p-1.5 border-[1.5px] border-[#241b1e]/80 shadow-[3px_3px_0_rgba(36,27,30,0.14)]">
            <img
              src="/assets/aistudio/IMG_3464_bdf5d592.jpeg"
              alt="Cisnes"
              className="w-[78px] h-[86px] sm:w-[96px] sm:h-[104px] object-cover rounded-[10px] block"
            />
          </div>
        </div>

        {section !== 'hub' && (
          <nav
            aria-label="Seções do Journal"
            className="mt-4 pt-3.5 border-t border-dashed border-[#241b1e]/25 flex flex-wrap gap-2"
          >
            {SECTION_TABS.map((t) => {
              const active = section === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSection(t.id)}
                  className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-medium border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#9d3a49] text-white border-[#241b1e] shadow-[2px_2px_0_rgba(36,27,30,0.65)]'
                      : 'bg-[#fcf8ee] text-[#3e2d30] border-[#241b1e]/35 hover:bg-[#f2dfe6]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {section === 'hub' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6 pt-2">
          {galleryTiles.map((tile) => (
            <button
              key={tile.id}
              type="button"
              onClick={tile.onOpen}
              aria-label={`Abrir ${tile.title}`}
              className={`group relative ${tile.tiltClass} hover:rotate-0 hover:-translate-y-1.5 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9d3a49] rounded-[18px]`}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 w-12 h-4 rounded-[2px] ${tile.tapeColor} border border-[#241b1e]/25 z-20 rotate-[-2deg]`}
              />

              <div className="overflow-hidden rounded-[18px] border-2 border-[#241b1e] shadow-[4px_5px_0_rgba(36,27,30,0.14)] p-2 pb-3 bg-[#fcf8ee]">
                <div className="overflow-hidden rounded-[12px] border border-[#241b1e]/60 aspect-[240/165] bg-[#f7efe3] group-hover:scale-[1.015] transition-transform duration-200">
                  <RecreioTileArt id={tile.id} />
                </div>
                <p className="mt-2.5 text-center font-tarot-serif text-[20px] sm:text-[22px] font-bold leading-tight px-1 text-[#241b1e]">
                  {tile.title}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {section === 'mesinha' && (
        <MinhaMesinha
          state={state}
          recreio={recreio}
          todayISO={todayISO}
          onNavigateTab={onSelectTab}
          onOpenWordSearch={() => setSection('caca-palavras')}
        />
      )}

      {section === 'caca-palavras' && <CacaPalavras recreio={recreio} />}
    </div>
  );
}
