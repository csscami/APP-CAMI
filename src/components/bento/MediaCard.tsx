import React, { useState } from 'react';
import { BookOpen, Film, Tv, Plus } from 'lucide-react';
import { MediaItem, MediaType } from '../../types/lifeos';

interface MediaCardProps {
  media: MediaItem[];
  onUpdateProgress: (mediaId: string, newProgress: number) => void;
}

type MediaCardTab = 'Geral' | MediaType;
const MEDIA_TABS: MediaCardTab[] = ['Geral', 'Livro', 'Série', 'Filme'];

function isWishlistOnly(item: MediaItem): boolean {
  if (
    item.currentProgress >= item.totalProgress ||
    item.status === 'Concluído' ||
    item.status === 'Finalizado'
  ) {
    return false;
  }
  return item.currentProgress <= 0 || item.status === 'Não iniciado' || item.status === 'Na fila';
}

export function MediaCard({ media, onUpdateProgress }: MediaCardProps) {
  const [activeTab, setActiveTab] = useState<MediaCardTab>('Geral');
  const [editing, setEditing] = useState(false);
  const [draftVal, setDraftVal] = useState('');
  const [imgErrorIds, setImgErrorIds] = useState<Record<string, boolean>>({});

  const shelfMedia = media.filter((m) => !isWishlistOnly(m));

  const activeItem =
    activeTab === 'Geral'
      ? undefined
      : shelfMedia.find((m) => m.type === activeTab && m.status === 'Em andamento') ??
        shelfMedia.find((m) => m.type === activeTab);

  const pct = activeItem
    ? Math.min(
        100,
        Math.round((activeItem.currentProgress / Math.max(1, activeItem.totalProgress)) * 100)
      )
    : 0;

  const stepAmount = activeTab === 'Livro' ? 10 : activeTab === 'Série' ? 1 : 15;

  const handleSaveDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem) return;
    const parsed = parseInt(draftVal, 10);
    if (!isNaN(parsed)) {
      onUpdateProgress(activeItem.id, parsed);
    }
    setEditing(false);
  };

  const FallbackIcon =
    activeTab === 'Livro' ? BookOpen : activeTab === 'Série' ? Tv : Film;

  return (
    <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 flex flex-col justify-between shadow-[0_1px_2px_rgba(136,19,55,0.04)]">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Entretenimento
          </h2>

          <div className="inline-flex items-center p-1 bg-rose-50/90 rounded-xl border border-rose-100">
            {MEDIA_TABS.map((tab) => {
              const isSelected = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab);
                    setEditing(false);
                  }}
                  className={`px-2 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'bg-white text-rose-950 shadow-sm'
                      : 'text-rose-900/60 hover:text-rose-950'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {activeTab === 'Geral' ? (
          shelfMedia.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">
              Nenhum livro, série ou filme em andamento.
            </div>
          ) : (
            <div className="mt-4 divide-y divide-rose-100/70">
              {shelfMedia.slice(0, 3).map((item) => {
              const itemPct = Math.min(
                100,
                Math.round((item.currentProgress / Math.max(1, item.totalProgress)) * 100)
              );
              const ItemIcon = item.type === 'Livro' ? BookOpen : item.type === 'Série' ? Tv : Film;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.type)}
                  className="w-full py-2.5 first:pt-1 last:pb-0 flex items-center gap-3 text-left group cursor-pointer"
                >
                  <div className="w-10 h-12 rounded-lg overflow-hidden bg-slate-100 border border-slate-200/80 shrink-0 flex items-center justify-center">
                    {item.coverUrl && !imgErrorIds[item.id] ? (
                      <img
                        src={item.coverUrl}
                        alt={`Capa de ${item.title}`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setImgErrorIds((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ItemIcon className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 group-hover:text-rose-700 truncate transition-colors">
                        {item.title}
                      </span>
                      <span className="text-[11px] font-semibold text-rose-700 tabular-nums shrink-0">
                        {itemPct}%
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate">
                      {item.type} · {item.currentProgress}/{item.totalProgress} {item.unitLabel}
                      {item.rating ? ` · ★ ${item.rating}/5` : ''}
                      {(item.comments?.length ?? 0) > 0 ? ` · ${item.comments!.length} notas` : ''}
                    </p>
                    <div className="mt-1.5 h-1.5 w-full bg-rose-100/70 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-rose-600 rounded-full transition-all duration-200"
                        style={{ width: `${itemPct}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
            </div>
          )
        ) : !activeItem ? (
          <div className="py-12 text-center text-sm text-slate-400">
            Nenhum título em andamento em {activeTab}.
          </div>
        ) : (
          <div className="mt-5 flex gap-4">
            {/* Cover Artwork */}
            <div className="w-20 h-28 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/80 shrink-0 flex items-center justify-center">
              {activeItem.coverUrl && !imgErrorIds[activeItem.id] ? (
                <img
                  src={activeItem.coverUrl}
                  alt={`Capa de ${activeItem.title}`}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setImgErrorIds((prev) => ({ ...prev, [activeItem.id]: true }))
                  }
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-rose-50 to-rose-100 flex flex-col items-center justify-center p-2 text-center">
                  <FallbackIcon className="w-5 h-5 text-rose-500 mb-1" />
                  <span className="text-[10px] font-medium text-rose-800 line-clamp-2">
                    {activeItem.title}
                  </span>
                </div>
              )}
            </div>

            {/* Metadata + Progress */}
            <div className="flex-1 min-w-0 flex flex-col justify-between">
              <div>
                <p className="text-xs text-slate-400">
                  {activeItem.type} · {activeItem.status}
                  {activeItem.rating ? ` · ★ ${activeItem.rating}/5` : ''}
                </p>
                <h3 className="font-display text-base font-semibold text-slate-900 leading-snug mt-0.5 line-clamp-2">
                  {activeItem.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 truncate">{activeItem.creator}</p>
              </div>

              <div className="mt-3">
                <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                  <span className="text-slate-600 font-medium">
                    {activeItem.currentProgress} / {activeItem.totalProgress} {activeItem.unitLabel}
                  </span>
                  <span className="font-semibold text-slate-900">{pct}%</span>
                </div>
                <div className="h-2 w-full bg-rose-100/70 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-rose-600 rounded-full transition-all duration-200"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls when on specific media tab */}
      {activeItem && (
        <div className="mt-5 pt-4 border-t border-rose-100">
          {editing ? (
            <form onSubmit={handleSaveDraft} className="flex items-center gap-2">
              <input
                type="number"
                autoFocus
                min={0}
                max={activeItem.totalProgress}
                value={draftVal}
                onChange={(e) => setDraftVal(e.target.value)}
                placeholder={`0 a ${activeItem.totalProgress}`}
                className="flex-1 px-3 py-1.5 text-xs bg-rose-50/70 border border-rose-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-rose-600"
              />
              <button
                type="submit"
                className="px-3 py-1.5 text-xs font-medium text-white bg-rose-600 rounded-lg hover:bg-rose-700 cursor-pointer"
              >
                Salvar
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-2.5 py-1.5 text-xs text-slate-500 hover:bg-rose-50 rounded-lg cursor-pointer"
              >
                Cancelar
              </button>
            </form>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setDraftVal(String(activeItem.currentProgress));
                  setEditing(true);
                }}
                className="px-3 py-1.5 text-xs font-medium text-rose-950 bg-rose-50/70 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors cursor-pointer"
              >
                Atualizar progresso
              </button>

              <button
                type="button"
                disabled={activeItem.currentProgress >= activeItem.totalProgress}
                onClick={() =>
                  onUpdateProgress(activeItem.id, activeItem.currentProgress + stepAmount)
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-40 rounded-lg transition-colors cursor-pointer tabular-nums"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>
                  {stepAmount} {activeItem.unitLabel}
                </span>
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
