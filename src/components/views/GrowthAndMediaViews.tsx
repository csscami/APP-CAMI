import React, { useEffect, useRef, useState } from 'react';
import {
  BookmarkPlus,
  BookOpen,
  Briefcase,
  Check,
  ChevronLeft,
  ChevronRight,
  Film,
  Loader2,
  MessageSquare,
  NotebookPen,
  Pencil,
  Play,
  Plus,
  Search,
  Star,
  Trash2,
  Tv,
  X,
} from 'lucide-react';
import {
  CareerItem,
  JournalEntry,
  MediaItem,
  MediaStatus,
  MediaType,
  MoodKey,
} from '../../types/lifeos';
import { formatDateISO } from '../../data/initialState';
import { formatShortDatePT, MOOD_OPTIONS } from '../../utils/formatters';
import {
  fetchSeriesEpisodeCount,
  MediaSearchSuggestion,
  searchMediaTitles,
} from '../../utils/mediaSearch';

/* ===================== DIÁRIO VIEW ===================== */
interface DiarioViewProps {
  entries: JournalEntry[];
  onAddEntry: (input: Omit<JournalEntry, 'id'>) => void;
  onDeleteEntry: (id: string) => void;
}

export function DiarioView({ entries, onAddEntry, onDeleteEntry }: DiarioViewProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<MoodKey>('bem');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    onAddEntry({
      date: formatDateISO(new Date()),
      title: title.trim(),
      content: content.trim(),
      mood,
    });
    setTitle('');
    setContent('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Diário</h1>
        <p className="text-sm text-slate-500 mt-1">
          Registre reflexões diárias, estado emocional e aprendizados.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 h-fit">
          <h2 className="font-display text-base font-semibold text-slate-900">Nova entrada</h2>
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <div className="grid grid-cols-5 gap-1.5">
              {MOOD_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setMood(opt.key)}
                  className={`py-2 rounded-xl border text-center cursor-pointer ${
                    mood === opt.key
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span className="text-base block leading-none">{opt.emoji}</span>
                </button>
              ))}
            </div>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Título da nota"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            />
            <textarea
              rows={5}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Como foi o seu dia?"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl resize-none"
            />
            <button
              type="submit"
              className="w-full py-2.5 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl cursor-pointer"
            >
              Salvar registro
            </button>
          </form>
        </section>

        <div className="lg:col-span-2 space-y-4">
          {entries.map((entry) => {
            const moodMeta = MOOD_OPTIONS.find((m) => m.key === entry.mood);
            return (
              <article
                key={entry.id}
                className="bg-white rounded-[20px] border border-rose-200/75 p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-400 flex items-center gap-1.5">
                      <NotebookPen className="w-3.5 h-3.5" />
                      <span>{formatShortDatePT(entry.date)}</span>
                      <span>·</span>
                      <span>
                        {moodMeta?.emoji} {moodMeta?.label}
                      </span>
                    </p>
                    <h3 className="font-display text-lg font-semibold text-slate-900 mt-1">
                      {entry.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteEntry(entry.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {entry.content}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ===================== CARREIRA VIEW ===================== */
interface CarreiraViewProps {
  items: CareerItem[];
  onAddCareer: (input: Omit<CareerItem, 'id'>) => void;
  onUpdateCareer: (id: string, patch: Partial<Omit<CareerItem, 'id'>>) => void;
  onUpdateStatus: (id: string, status: CareerItem['status']) => void;
  onDeleteCareer: (id: string) => void;
}

export function CarreiraView({
  items,
  onAddCareer,
  onUpdateCareer,
  onUpdateStatus,
  onDeleteCareer,
}: CarreiraViewProps) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<CareerItem['type']>('Projeto');
  const [status, setStatus] = useState<CareerItem['status']>('Em foco');
  const [dueDate, setDueDate] = useState('30 Dez');
  const [notes, setNotes] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Todos' | CareerItem['status']>('Todos');

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editType, setEditType] = useState<CareerItem['type']>('Projeto');
  const [editStatus, setEditStatus] = useState<CareerItem['status']>('Em foco');
  const [editDueDate, setEditDueDate] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddCareer({
      title: title.trim(),
      type,
      status,
      dueDate: dueDate.trim() || 'Sem prazo',
      notes: notes.trim(),
    });
    setTitle('');
    setNotes('');
  };

  const startEditing = (item: CareerItem) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditType(item.type);
    setEditStatus(item.status);
    setEditDueDate(item.dueDate);
    setEditNotes(item.notes);
  };

  const handleSaveEdit = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    if (!editTitle.trim()) return;
    onUpdateCareer(id, {
      title: editTitle.trim(),
      type: editType,
      status: editStatus,
      dueDate: editDueDate.trim() || 'Sem prazo',
      notes: editNotes.trim(),
    });
    setEditingId(null);
  };

  const filteredItems = items.filter((item) =>
    statusFilter === 'Todos' ? true : item.status === statusFilter
  );

  const counts = {
    Todos: items.length,
    'Em foco': items.filter((i) => i.status === 'Em foco').length,
    Planejado: items.filter((i) => i.status === 'Planejado').length,
    Concluído: items.filter((i) => i.status === 'Concluído').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Carreira</h1>
          <p className="text-sm text-slate-500 mt-1">
            Projetos estratégicos, habilidades e contatos profissionais.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['Todos', 'Em foco', 'Planejado', 'Concluído'] as const).map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer tabular-nums ${
                  active
                    ? 'bg-rose-600 text-white'
                    : 'bg-white border border-rose-200/75 text-slate-600 hover:bg-rose-50/50'
                }`}
              >
                {tab} ({counts[tab]})
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 h-fit">
          <h2 className="font-display text-base font-semibold text-slate-900">Nova iniciativa</h2>
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nome do projeto ou habilidade"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={type}
                onChange={(e) => setType(e.target.value as CareerItem['type'])}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="Projeto">Projeto</option>
                <option value="Habilidade">Habilidade</option>
                <option value="Networking">Networking</option>
              </select>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as CareerItem['status'])}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="Em foco">Em foco</option>
                <option value="Planejado">Planejado</option>
                <option value="Concluído">Concluído</option>
              </select>
            </div>
            <input
              type="text"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              placeholder="Prazo (ex: 30 Dez)"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            />
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notas ou próximos passos..."
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl resize-none"
            />
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Adicionar iniciativa</span>
            </button>
          </form>
        </section>

        <div className="lg:col-span-2 space-y-4">
          {filteredItems.length === 0 ? (
            <div className="bg-white rounded-[20px] border border-rose-200/75 p-10 text-center">
              <p className="text-sm text-slate-500">
                Nenhuma iniciativa cadastrada neste filtro.
              </p>
            </div>
          ) : (
            filteredItems.map((item) =>
              editingId === item.id ? (
                <form
                  key={item.id}
                  onSubmit={(e) => handleSaveEdit(e, item.id)}
                  className="bg-white rounded-[20px] border border-rose-300 p-6 space-y-3.5 shadow-[0_1px_2px_rgba(136,19,55,0.06)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-rose-700">Editar iniciativa</span>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      aria-label="Cancelar edição"
                      className="p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    placeholder="Nome do projeto ou habilidade"
                    className="w-full px-3 py-2 text-sm bg-rose-50/40 border border-rose-200 rounded-xl"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <select
                      value={editType}
                      onChange={(e) => setEditType(e.target.value as CareerItem['type'])}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      <option value="Projeto">Projeto</option>
                      <option value="Habilidade">Habilidade</option>
                      <option value="Networking">Networking</option>
                    </select>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as CareerItem['status'])}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      <option value="Em foco">Em foco</option>
                      <option value="Planejado">Planejado</option>
                      <option value="Concluído">Concluído</option>
                    </select>
                    <input
                      type="text"
                      value={editDueDate}
                      onChange={(e) => setEditDueDate(e.target.value)}
                      placeholder="Prazo"
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Notas ou próximos passos..."
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl resize-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-3.5 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Salvar alterações</span>
                    </button>
                  </div>
                </form>
              ) : (
                <section
                  key={item.id}
                  className="bg-white rounded-[20px] border border-rose-200/75 p-6 flex flex-wrap items-start justify-between gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-400 flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5" />
                      <span>{item.type}</span>
                      <span>·</span>
                      <span>Prazo {item.dueDate}</span>
                    </p>
                    <h3
                      className={`font-display text-base font-semibold mt-1 ${
                        item.status === 'Concluído'
                          ? 'text-slate-500 line-through'
                          : 'text-slate-900'
                      }`}
                    >
                      {item.title}
                    </h3>
                    {item.notes && (
                      <p className="text-sm text-slate-600 mt-1 whitespace-pre-line">
                        {item.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <select
                      value={item.status}
                      onChange={(e) =>
                        onUpdateStatus(item.id, e.target.value as CareerItem['status'])
                      }
                      aria-label={`Status de ${item.title}`}
                      className="px-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl cursor-pointer"
                    >
                      <option value="Em foco">Em foco</option>
                      <option value="Planejado">Planejado</option>
                      <option value="Concluído">Concluído</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => startEditing(item)}
                      title={`Editar ${item.title}`}
                      aria-label={`Editar ${item.title}`}
                      className="p-2 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCareer(item.id)}
                      title={`Apagar ${item.title}`}
                      aria-label={`Apagar ${item.title}`}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </section>
              )
            )
          )}
        </div>
      </div>
    </div>
  );
}

/* ===================== ENTRETENIMENTO VIEW ===================== */
interface EntretenimentoViewProps {
  media: MediaItem[];
  onUpdateProgress: (id: string, progress: number) => void;
  onAddMedia: (item: Omit<MediaItem, 'id'>) => void;
  onDeleteMedia: (id: string) => void;
  onAddMediaComment: (mediaId: string, text: string, progressRef?: number) => void;
  onDeleteMediaComment: (mediaId: string, commentId: string) => void;
  onUpdateMediaRating: (mediaId: string, rating: number | undefined) => void;
}

function normalizeMediaStatus(item: MediaItem): MediaStatus {
  if (item.currentProgress <= 0 || item.status === 'Na fila' || item.status === 'Não iniciado') {
    if (item.currentProgress >= item.totalProgress) return 'Finalizado';
    if (item.currentProgress > 0) return 'Em andamento';
    return 'Não iniciado';
  }
  if (
    item.currentProgress >= item.totalProgress ||
    item.status === 'Concluído' ||
    item.status === 'Finalizado'
  ) {
    return 'Finalizado';
  }
  return 'Em andamento';
}

interface WishlistCompactRowProps {
  item: MediaItem;
  showTypePrefix?: boolean;
  compact?: boolean;
  onStartMedia: (id: string) => void;
  onDeleteMedia: (id: string) => void;
}

function WishlistCompactRow({
  item,
  showTypePrefix = false,
  compact = false,
  onStartMedia,
  onDeleteMedia,
}: WishlistCompactRowProps) {
  const ItemIcon = item.type === 'Livro' ? BookOpen : item.type === 'Série' ? Tv : Film;

  return (
    <div className={`py-2.5 first:pt-0 last:pb-0 flex items-start group ${compact ? 'gap-2.5' : 'gap-3'}`}>
      <div
        className={`rounded-lg overflow-hidden bg-rose-50 border border-rose-100 shrink-0 flex items-center justify-center ${
          compact ? 'w-8 h-11' : 'w-10 h-14'
        }`}
      >
        {item.coverUrl ? (
          <img
            src={item.coverUrl}
            alt={`Capa de ${item.title}`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        ) : (
          <ItemIcon className="w-4 h-4 text-rose-400" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-1">
          <p className="text-xs font-semibold text-slate-900 truncate">{item.title}</p>
          <button
            type="button"
            onClick={() => onDeleteMedia(item.id)}
            aria-label={`Remover ${item.title}`}
            className="opacity-70 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 p-0.5 text-slate-400 hover:text-rose-600 rounded cursor-pointer transition-opacity shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="text-[11px] text-slate-500 truncate">
          {showTypePrefix ? `${item.type} · ${item.creator}` : item.creator}
        </p>

        {item.wishlistNote && (
          <p className="text-[11px] text-rose-700/90 truncate mt-0.5">{item.wishlistNote}</p>
        )}

        <div className="mt-2">
          <button
            type="button"
            onClick={() => onStartMedia(item.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1 text-[11.5px] font-medium text-[#7b2533] bg-[#f8ecee] hover:bg-[#f0d8de] border border-[#9d3a49]/35 rounded-full transition-colors cursor-pointer whitespace-nowrap"
          >
            <Play className="w-2.5 h-2.5 fill-[#7b2533]/20" />
            <span>
              {item.type === 'Livro'
                ? compact
                  ? 'Ler'
                  : 'Começar leitura'
                : compact
                ? 'Assistir'
                : 'Começar a assistir'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface WishlistCornerCardProps {
  title: string;
  subtitle: string;
  emptyMessage: string;
  icon: 'watch' | 'read';
  items: MediaItem[];
  splitWatchTypes?: boolean;
  onStartMedia: (id: string) => void;
  onDeleteMedia: (id: string) => void;
  onQuickAdd: () => void;
}

function WishlistCornerCard({
  title,
  subtitle,
  emptyMessage,
  icon,
  items,
  splitWatchTypes = false,
  onStartMedia,
  onDeleteMedia,
  onQuickAdd,
}: WishlistCornerCardProps) {
  const HeaderIcon = icon === 'read' ? BookOpen : Film;
  const watchMovies = splitWatchTypes ? items.filter((m) => m.type === 'Filme') : [];
  const watchSeries = splitWatchTypes ? items.filter((m) => m.type === 'Série') : [];

  return (
    <section className="bg-white rounded-[20px] border border-rose-200/75 p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-sm font-semibold text-slate-900 flex items-center gap-2">
            <HeaderIcon className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{title}</span>
            <span className="text-xs font-medium text-rose-700 tabular-nums">
              ({items.length})
            </span>
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">{subtitle}</p>
        </div>

        <button
          type="button"
          onClick={onQuickAdd}
          title={`Adicionar em ${title}`}
          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/70 rounded-lg transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-3 h-3" />
          <span>Adicionar</span>
        </button>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-slate-400 mt-3 leading-relaxed">{emptyMessage}</p>
      ) : splitWatchTypes ? (
        <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-80 overflow-y-auto pr-1">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-rose-700/80 mb-2 flex items-center gap-1.5">
              <Film className="w-3 h-3 shrink-0" />
              <span>Filmes ({watchMovies.length})</span>
            </p>
            {watchMovies.length === 0 ? (
              <p className="text-[11px] text-slate-400 py-2">Nenhum filme salvo.</p>
            ) : (
              <div className="divide-y divide-rose-100/80">
                {watchMovies.map((item) => (
                  <WishlistCompactRow
                    key={item.id}
                    item={item}
                    compact
                    onStartMedia={onStartMedia}
                    onDeleteMedia={onDeleteMedia}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="min-w-0 pt-3 border-t border-rose-100 sm:pt-0 sm:border-t-0 sm:border-l sm:border-rose-100 sm:pl-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-rose-700/80 mb-2 flex items-center gap-1.5">
              <Tv className="w-3 h-3 shrink-0" />
              <span>Séries ({watchSeries.length})</span>
            </p>
            {watchSeries.length === 0 ? (
              <p className="text-[11px] text-slate-400 py-2">Nenhuma série salva.</p>
            ) : (
              <div className="divide-y divide-rose-100/80">
                {watchSeries.map((item) => (
                  <WishlistCompactRow
                    key={item.id}
                    item={item}
                    compact
                    onStartMedia={onStartMedia}
                    onDeleteMedia={onDeleteMedia}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-3.5 divide-y divide-rose-100/80 max-h-80 overflow-y-auto pr-1">
          {items.map((item) => (
            <WishlistCompactRow
              key={item.id}
              item={item}
              onStartMedia={onStartMedia}
              onDeleteMedia={onDeleteMedia}
            />
          ))}
        </div>
      )}
    </section>
  );
}

interface MediaLibraryCardProps {
  item: MediaItem;
  onUpdateProgress: (id: string, progress: number) => void;
  onDeleteMedia: (id: string) => void;
  onAddComment: (mediaId: string, text: string, progressRef?: number) => void;
  onDeleteComment: (mediaId: string, commentId: string) => void;
  onUpdateRating: (mediaId: string, rating: number | undefined) => void;
}

function MediaLibraryCard({
  item,
  onUpdateProgress,
  onDeleteMedia,
  onAddComment,
  onDeleteComment,
  onUpdateRating,
}: MediaLibraryCardProps) {
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [progressRefInput, setProgressRefInput] = useState(() =>
    item.type === 'Série'
      ? String(Math.max(1, item.currentProgress))
      : item.type === 'Livro' && item.currentProgress > 0
      ? String(item.currentProgress)
      : ''
  );

  const pct = Math.min(
    100,
    Math.round((item.currentProgress / Math.max(1, item.totalProgress)) * 100)
  );
  const Icon = item.type === 'Livro' ? BookOpen : item.type === 'Série' ? Tv : Film;
  const statusLabel = normalizeMediaStatus(item);
  const comments = item.comments ?? [];
  const showRating = item.type === 'Filme' || statusLabel === 'Finalizado';

  const openComments = () => {
    if (!commentsOpen) {
      if (item.type === 'Série') {
        setProgressRefInput(String(Math.max(1, item.currentProgress)));
      } else if (item.type === 'Livro') {
        setProgressRefInput(item.currentProgress > 0 ? String(item.currentProgress) : '');
      }
    }
    setCommentsOpen((v) => !v);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    const parsedRef = progressRefInput.trim() ? Number(progressRefInput) : undefined;
    onAddComment(
      item.id,
      commentText,
      parsedRef !== undefined && !Number.isNaN(parsedRef) && parsedRef > 0
        ? parsedRef
        : undefined
    );
    setCommentText('');
  };

  const commentPlaceholder =
    item.type === 'Livro'
      ? 'O que está achando da leitura?'
      : item.type === 'Série'
      ? 'O que achou desse episódio?'
      : 'O que achou do filme?';

  const latestComment = comments[0];

  return (
    <section className="bg-white rounded-[20px] border border-rose-200/75 p-5 flex flex-col group">
      <div className="flex gap-4">
        <div className="w-20 h-28 rounded-xl overflow-hidden bg-rose-50 border border-rose-100 shrink-0 flex items-center justify-center">
          {item.coverUrl ? (
            <img
              src={item.coverUrl}
              alt={`Capa de ${item.title}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <Icon className="w-6 h-6 text-rose-400" />
          )}
        </div>

        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs text-slate-400">
                {item.type} ·{' '}
                <span
                  className={
                    statusLabel === 'Finalizado'
                      ? 'text-emerald-700 font-medium'
                      : statusLabel === 'Em andamento'
                      ? 'text-rose-700 font-medium'
                      : 'text-amber-700 font-medium'
                  }
                >
                  {statusLabel === 'Não iniciado'
                    ? item.type === 'Livro'
                      ? 'Quero ler'
                      : 'Quero ver'
                    : statusLabel}
                </span>
                {item.rating ? (
                  <>
                    {' '}
                    · <span className="text-amber-600 font-medium tabular-nums">★ {item.rating}/5</span>
                  </>
                ) : null}
              </p>
              <button
                type="button"
                onClick={() => onDeleteMedia(item.id)}
                aria-label={`Remover ${item.title}`}
                className="opacity-70 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer transition-opacity"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <h3 className="font-display text-base font-semibold text-slate-900 truncate mt-0.5">
              {item.title}
            </h3>
            <p className="text-xs text-slate-500 truncate">{item.creator}</p>
            {item.wishlistNote && (
              <p className="text-[11px] text-rose-700/90 mt-1 truncate">
                {item.wishlistNote}
              </p>
            )}
          </div>

          {statusLabel === 'Não iniciado' && (
            <div className="mt-2.5">
              <button
                type="button"
                onClick={() => onUpdateProgress(item.id, 1)}
                className="inline-flex items-center gap-1.5 px-3 py-1 text-[11.5px] font-medium text-[#7b2533] bg-[#f8ecee] hover:bg-[#f0d8de] border border-[#9d3a49]/35 rounded-full transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3 h-3 fill-[#7b2533]/20" />
                <span>{item.type === 'Livro' ? 'Começar leitura' : 'Começar a assistir'}</span>
              </button>
            </div>
          )}

          <div className="mt-3">
            <div className="flex items-center justify-between text-xs tabular-nums mb-1.5">
              <span>
                {item.currentProgress}/{item.totalProgress} {item.unitLabel}
              </span>
              <span className="font-semibold text-rose-700">{pct}%</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={item.currentProgress <= 0}
                onClick={() => onUpdateProgress(item.id, item.currentProgress - 1)}
                aria-label={`Diminuir andamento de ${item.title}`}
                title="Voltar 1"
                className="w-6 h-6 rounded-md border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-800 disabled:opacity-35 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <input
                type="range"
                min={0}
                max={item.totalProgress}
                value={item.currentProgress}
                onChange={(e) => onUpdateProgress(item.id, Number(e.target.value))}
                className="flex-1 min-w-0 accent-rose-600 cursor-pointer"
              />
              <button
                type="button"
                disabled={item.currentProgress >= item.totalProgress}
                onClick={() => onUpdateProgress(item.id, item.currentProgress + 1)}
                aria-label={`Avançar andamento de ${item.title}`}
                title="Avançar 1"
                className="w-6 h-6 rounded-md border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-800 disabled:opacity-35 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Avaliação (para Filme sempre, e para Livro/Série ao finalizar) */}
      {showRating && (
        <div className="mt-3.5 pt-3 border-t border-rose-100/80 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-600">
            {item.type === 'Livro'
              ? item.rating
                ? 'Nota do livro finalizado'
                : 'Livro finalizado — dê sua nota'
              : item.type === 'Série'
              ? item.rating
                ? 'Nota da série'
                : 'Série finalizada — dê sua nota'
              : item.rating
              ? 'Sua nota do filme'
              : 'Avaliar filme'}
          </span>
          <div className="flex items-center gap-1" role="group" aria-label={`Nota para ${item.title}`}>
            {[1, 2, 3, 4, 5].map((star) => {
              const filled = (item.rating ?? 0) >= star;
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => onUpdateRating(item.id, item.rating === star ? undefined : star)}
                  aria-label={`${star} de 5 estrelas`}
                  className="p-1 rounded-md hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <Star
                    className={`w-4 h-4 transition-colors ${
                      filled ? 'fill-amber-400 text-amber-500' : 'text-slate-300 hover:text-amber-400'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Barra de comentários */}
      <div className="mt-3 pt-3 border-t border-rose-100/80">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={openComments}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 hover:text-rose-800 cursor-pointer whitespace-nowrap shrink-0"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>
              {comments.length > 0
                ? `Comentários (${comments.length})`
                : item.type === 'Série'
                ? 'Comentar episódio'
                : item.type === 'Livro'
                ? 'Comentar leitura'
                : 'Comentar filme'}
            </span>
          </button>

          {!commentsOpen && latestComment && (
            <p className="text-xs text-slate-400 truncate max-w-[65%]">
              {latestComment.progressRef
                ? `${item.type === 'Série' ? 'Ep.' : 'Pág.'} ${latestComment.progressRef}: `
                : ''}
              {latestComment.text}
            </p>
          )}
        </div>

        {commentsOpen && (
          <div className="mt-3 space-y-3">
            <form onSubmit={handleCommentSubmit} className="space-y-2">
              {(item.type === 'Livro' || item.type === 'Série') && (
                <div className="flex items-center gap-2">
                  <label className="text-[11px] font-medium text-slate-500 whitespace-nowrap">
                    {item.type === 'Série' ? 'Episódio:' : 'Página (opcional):'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={item.totalProgress}
                    value={progressRefInput}
                    onChange={(e) => setProgressRefInput(e.target.value)}
                    placeholder={item.type === 'Série' ? 'Ex: 6' : 'Ex: 120'}
                    className="w-24 px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:border-rose-400"
                  />
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder={commentPlaceholder}
                  className="flex-1 min-w-0 px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-rose-400"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Salvar
                </button>
              </div>
            </form>

            {comments.length === 0 ? (
              <p className="text-xs text-slate-400">
                Nenhum comentário registrado ainda.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto pr-1">
                {comments.map((c) => (
                  <div key={c.id} className="py-2 first:pt-1 last:pb-0 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] text-slate-400 tabular-nums">
                        {c.progressRef ? (
                          <>
                            <span className="font-medium text-rose-700">
                              {item.type === 'Série'
                                ? `Episódio ${c.progressRef}`
                                : item.type === 'Livro'
                                ? `Página ${c.progressRef}`
                                : `${c.progressRef} min`}
                            </span>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                          </>
                        ) : null}
                        <span>{formatShortDatePT(c.date)}</span>
                      </p>
                      <p className="text-xs text-slate-700 mt-0.5 leading-relaxed whitespace-pre-line">
                        {c.text}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteComment(item.id, c.id)}
                      aria-label="Remover comentário"
                      className="p-1 text-slate-300 hover:text-rose-600 rounded cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

type EntertainmentTab =
  | 'Geral'
  | 'Quero ver'
  | 'Quero ler'
  | 'Livros'
  | 'Séries'
  | 'Filmes';

export function EntretenimentoView({
  media,
  onUpdateProgress,
  onAddMedia,
  onDeleteMedia,
  onAddMediaComment,
  onDeleteMediaComment,
  onUpdateMediaRating,
}: EntretenimentoViewProps) {
  const [activeTab, setActiveTab] = useState<EntertainmentTab>('Geral');
  const [statusFilter, setStatusFilter] = useState<'Todos' | 'Em andamento' | 'Finalizado'>('Todos');

  const [type, setType] = useState<MediaType>('Livro');
  const [title, setTitle] = useState('');
  const [creator, setCreator] = useState('');
  const [total, setTotal] = useState('250');
  const [coverUrl, setCoverUrl] = useState('');
  const [initialStatus, setInitialStatus] = useState<MediaStatus>('Em andamento');
  const [wishlistNote, setWishlistNote] = useState('');

  // Live search autocomplete state
  const [suggestions, setSuggestions] = useState<MediaSearchSuggestion[]>([]);
  const [searching, setSearching] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const skipNextSearchRef = useRef(false);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const unitMap: Record<MediaType, string> = {
    Livro: 'págs',
    Série: 'eps',
    Filme: 'min',
  };

  useEffect(() => {
    if (skipNextSearchRef.current) {
      skipNextSearchRef.current = false;
      return;
    }

    const trimmed = title.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    setSearching(true);

    const timer = window.setTimeout(async () => {
      const results = await searchMediaTitles(trimmed, type, controller.signal);
      if (!controller.signal.aborted) {
        setSuggestions(results);
        setDropdownOpen(true);
        setSearching(false);
      }
    }, 350);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [title, type]);

  const handleSelectSuggestion = async (item: MediaSearchSuggestion) => {
    skipNextSearchRef.current = true;
    setTitle(item.title);
    setCreator(item.creator);
    setCoverUrl(item.coverUrl);
    setTotal(String(item.totalProgress));
    setDropdownOpen(false);
    setSuggestions([]);

    if (item.type === 'Série' && item.tvmazeShowId) {
      const epCount = await fetchSeriesEpisodeCount(item.tvmazeShowId);
      if (epCount) {
        setTotal(String(epCount));
      }
    }
  };

  const resetSearchMeta = () => {
    setSuggestions([]);
    setDropdownOpen(false);
    setCoverUrl('');
  };

  const handleSelectTab = (tab: EntertainmentTab) => {
    setActiveTab(tab);
    if (tab === 'Quero ver') {
      setInitialStatus('Não iniciado');
      if (type === 'Livro') {
        setType('Filme');
        setTotal('120');
        resetSearchMeta();
      }
      return;
    }
    if (tab === 'Quero ler') {
      setInitialStatus('Não iniciado');
      if (type !== 'Livro') {
        setType('Livro');
        setTotal('250');
        resetSearchMeta();
      }
      return;
    }
    if (tab === 'Livros' && type !== 'Livro') {
      setType('Livro');
      setTotal('250');
      resetSearchMeta();
    } else if (tab === 'Séries' && type !== 'Série') {
      setType('Série');
      setTotal('10');
      resetSearchMeta();
    } else if (tab === 'Filmes' && type !== 'Filme') {
      setType('Filme');
      setTotal('120');
      resetSearchMeta();
    }
  };

  const handleQuickAddType = (targetType: MediaType) => {
    setInitialStatus('Não iniciado');
    if (type !== targetType) {
      setType(targetType);
      setTotal(targetType === 'Livro' ? '250' : targetType === 'Série' ? '10' : '120');
      resetSearchMeta();
    }
    titleInputRef.current?.focus();
    titleInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const allQueroVerMovies = media.filter(
    (m) => normalizeMediaStatus(m) === 'Não iniciado' && m.type === 'Filme'
  );
  const allQueroVerSeries = media.filter(
    (m) => normalizeMediaStatus(m) === 'Não iniciado' && m.type === 'Série'
  );
  const queroVerItems = media.filter((m) => {
    if (normalizeMediaStatus(m) !== 'Não iniciado') return false;
    if (activeTab === 'Filmes') return m.type === 'Filme';
    if (activeTab === 'Séries') return m.type === 'Série';
    return m.type === 'Filme' || m.type === 'Série';
  });

  const queroLerItems = media.filter(
    (m) => normalizeMediaStatus(m) === 'Não iniciado' && m.type === 'Livro'
  );

  // Estante principal: apenas Em andamento e Finalizado (nunca mistura wishlist em Todos)
  const activeOrFinishedMedia = media.filter(
    (item) => normalizeMediaStatus(item) !== 'Não iniciado'
  );

  const tabFiltered = activeOrFinishedMedia.filter((item) => {
    if (activeTab === 'Geral') return true;
    if (activeTab === 'Livros') return item.type === 'Livro';
    if (activeTab === 'Séries') return item.type === 'Série';
    if (activeTab === 'Filmes') return item.type === 'Filme';
    return false;
  });

  const filteredMedia = tabFiltered.filter((item) => {
    if (statusFilter === 'Todos') return true;
    return normalizeMediaStatus(item) === statusFilter;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const submitType: MediaType =
      activeTab === 'Quero ler'
        ? 'Livro'
        : activeTab === 'Quero ver' && type === 'Livro'
        ? 'Filme'
        : type;

    const totalNum = Math.max(
      1,
      Number(total) || (submitType === 'Livro' ? 250 : submitType === 'Série' ? 10 : 120)
    );
    const effectiveStatus =
      activeTab === 'Quero ver' || activeTab === 'Quero ler' ? 'Não iniciado' : initialStatus;
    const initialProg =
      effectiveStatus === 'Finalizado' ? totalNum : effectiveStatus === 'Em andamento' ? 1 : 0;

    onAddMedia({
      type: submitType,
      title: title.trim(),
      creator: creator.trim() || (submitType === 'Livro' ? 'Autor' : 'Diretor / Elenco'),
      coverUrl: coverUrl.trim(),
      currentProgress: initialProg,
      totalProgress: totalNum,
      unitLabel: unitMap[submitType],
      status: effectiveStatus,
      ...(wishlistNote.trim() ? { wishlistNote: wishlistNote.trim() } : {}),
    });
    setTitle('');
    setCreator('');
    setCoverUrl('');
    setWishlistNote('');
    setSuggestions([]);
    setDropdownOpen(false);
  };

  const tabCounts: Record<EntertainmentTab, number> = {
    Geral: activeOrFinishedMedia.length,
    'Quero ver': allQueroVerMovies.length + allQueroVerSeries.length,
    'Quero ler': queroLerItems.length,
    Livros: activeOrFinishedMedia.filter((m) => m.type === 'Livro').length,
    Séries: activeOrFinishedMedia.filter((m) => m.type === 'Série').length,
    Filmes: activeOrFinishedMedia.filter((m) => m.type === 'Filme').length,
  };

  const statusCounts = {
    Todos: tabFiltered.length,
    'Em andamento': tabFiltered.filter((m) => normalizeMediaStatus(m) === 'Em andamento').length,
    Finalizado: tabFiltered.filter((m) => normalizeMediaStatus(m) === 'Finalizado').length,
  };

  const isWishlistTab = activeTab === 'Quero ver' || activeTab === 'Quero ler';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">Entretenimento</h1>
            <p className="text-sm text-slate-500 mt-1">
              Acompanhe suas leituras, séries e filmes em andamento e organize suas listas separadas.
            </p>
          </div>

          {/* 6 Abas: Geral, Quero ver, Quero ler, Livros, Séries, Filmes */}
          <div
            role="tablist"
            aria-label="Categorias de entretenimento"
            className="inline-flex flex-wrap items-center p-1 bg-rose-100/60 border border-rose-200/80 rounded-xl gap-0.5"
          >
            {(
              ['Geral', 'Quero ver', 'Quero ler', 'Livros', 'Séries', 'Filmes'] as const
            ).map((tab) => {
              const isSelected = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectTab(tab)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                    isSelected
                      ? 'bg-white text-rose-950 shadow-sm font-semibold'
                      : 'text-rose-900/65 hover:text-rose-950'
                  }`}
                >
                  {tab} ({tabCounts[tab]})
                </button>
              );
            })}
          </div>
        </div>

        {/* Sub-filter bar da estante (apenas Em andamento e Finalizado nas abas da estante) */}
        {!isWishlistTab && (
          <div className="flex flex-wrap items-center gap-2">
            {(['Todos', 'Em andamento', 'Finalizado'] as const).map((st) => {
              const active = statusFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                    active
                      ? 'bg-rose-600 text-white'
                      : 'bg-white border border-rose-200/75 text-slate-600 hover:text-rose-950 hover:bg-rose-50/50'
                  }`}
                >
                  {st} ({statusCounts[st]})
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Coluna da esquerda: Adicionar título + listas separadas Quero ver e Quero ler embaixo */}
        <div className="lg:col-span-1 space-y-5">
          <section className="bg-white rounded-[20px] border border-rose-200/75 p-6">
            <h2 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
              <BookmarkPlus className="w-4 h-4 text-rose-600" />
              <span>
                {activeTab === 'Quero ver'
                  ? 'Adicionar em Quero ver'
                  : activeTab === 'Quero ler'
                  ? 'Adicionar em Quero ler'
                  : 'Adicionar título'}
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Digite o nome e escolha uma sugestão para preencher tudo sozinho.
            </p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              {activeTab === 'Quero ler' ? (
                <div className="px-3 py-2 text-sm bg-rose-50/50 border border-rose-200 rounded-xl text-rose-900 font-medium flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Livro — Lista Quero ler</span>
                </div>
              ) : activeTab === 'Quero ver' ? (
                <select
                  value={type === 'Livro' ? 'Filme' : type}
                  onChange={(e) => {
                    const next = e.target.value as 'Filme' | 'Série';
                    setType(next);
                    setTotal(next === 'Série' ? '10' : '120');
                    resetSearchMeta();
                  }}
                  className="w-full px-3 py-2 text-sm bg-rose-50/50 border border-rose-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-600"
                >
                  <option value="Filme">Filme</option>
                  <option value="Série">Série</option>
                </select>
              ) : (
                <select
                  value={type}
                  onChange={(e) => {
                    const next = e.target.value as MediaType;
                    setType(next);
                    setTotal(next === 'Livro' ? '250' : next === 'Série' ? '10' : '120');
                    resetSearchMeta();
                  }}
                  className="w-full px-3 py-2 text-sm bg-rose-50/50 border border-rose-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-600"
                >
                  <option value="Livro">Livro</option>
                  <option value="Série">Série</option>
                  <option value="Filme">Filme</option>
                </select>
              )}

              {/* Live Search Title Input + Autocomplete Dropdown */}
              <div className="relative">
                <div className="relative">
                  <Search className="w-4 h-4 text-rose-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={titleInputRef}
                    type="text"
                    required
                    value={title}
                    onFocus={() => suggestions.length > 0 && setDropdownOpen(true)}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={`Buscar ${type.toLowerCase()}...`}
                    className="w-full pl-9 pr-8 py-2 text-sm bg-rose-50/50 border border-rose-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-600 focus:bg-white"
                  />
                  {searching ? (
                    <Loader2 className="w-4 h-4 text-rose-600 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
                  ) : (
                    title && (
                      <button
                        type="button"
                        onClick={() => {
                          setTitle('');
                          setCreator('');
                          resetSearchMeta();
                        }}
                        aria-label="Limpar busca"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )
                  )}
                </div>

                {dropdownOpen && suggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 z-20 bg-white border border-rose-200 rounded-xl shadow-lg max-h-72 overflow-y-auto divide-y divide-rose-100/70">
                    {suggestions.map((sug) => {
                      const SugIcon =
                        sug.type === 'Livro' ? BookOpen : sug.type === 'Série' ? Tv : Film;
                      return (
                        <button
                          key={sug.id}
                          type="button"
                          onClick={() => handleSelectSuggestion(sug)}
                          className="w-full p-2.5 flex items-center gap-3 text-left hover:bg-rose-50/70 transition-colors cursor-pointer"
                        >
                          <div className="w-9 h-12 rounded-md overflow-hidden bg-rose-50 border border-rose-100 shrink-0 flex items-center justify-center">
                            {sug.coverUrl ? (
                              <img
                                src={sug.coverUrl}
                                alt=""
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <SugIcon className="w-4 h-4 text-rose-400" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-slate-900 truncate">
                              {sug.title}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">{sug.creator}</p>
                            {sug.subtitle && (
                              <p className="text-[10px] text-rose-600/80 truncate mt-0.5">
                                {sug.subtitle}
                              </p>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Auto-filled Cover & Summary Preview when matched */}
              {(coverUrl || creator) && (
                <div className="flex items-center gap-3 p-2.5 rounded-xl bg-rose-50/60 border border-rose-200/70">
                  <div className="w-11 h-14 rounded-lg overflow-hidden bg-white border border-rose-200 shrink-0 flex items-center justify-center">
                    {coverUrl ? (
                      <img
                        src={coverUrl}
                        alt={`Prévia de ${title}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <BookOpen className="w-4 h-4 text-rose-400" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 text-xs">
                    <p className="font-semibold text-slate-900 truncate">{title}</p>
                    <p className="text-slate-500 truncate">{creator}</p>
                    <p className="text-rose-700 font-medium tabular-nums mt-0.5">
                      {total} {unitMap[type]}
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={creator}
                  onChange={(e) => setCreator(e.target.value)}
                  placeholder={type === 'Livro' ? 'Autor(a)' : 'Diretor / Elenco'}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
                <input
                  type="number"
                  min={1}
                  value={total}
                  onChange={(e) => setTotal(e.target.value)}
                  placeholder={`Total (${unitMap[type]})`}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
                />
              </div>

              <input
                type="text"
                value={wishlistNote}
                onChange={(e) => setWishlistNote(e.target.value)}
                placeholder={
                  type === 'Livro'
                    ? 'Onde ler ou indicação (ex: Kindle, livraria...)'
                    : 'Onde assistir ou indicação (ex: Netflix, cinema...)'
                }
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />

              {!isWishlistTab && (
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Onde salvar
                  </label>
                  <select
                    value={initialStatus}
                    onChange={(e) => setInitialStatus(e.target.value as MediaStatus)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="Não iniciado">
                      {type === 'Livro' ? 'Lista: Quero ler' : 'Lista: Quero ver'}
                    </option>
                    <option value="Em andamento">Em andamento</option>
                    <option value="Finalizado">Finalizado</option>
                  </select>
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl cursor-pointer transition-colors"
              >
                <Plus className="w-4 h-4" />{' '}
                {activeTab === 'Quero ver'
                  ? 'Salvar em Quero ver'
                  : activeTab === 'Quero ler'
                  ? 'Salvar em Quero ler'
                  : initialStatus === 'Não iniciado'
                  ? type === 'Livro'
                    ? 'Salvar em Quero ler'
                    : 'Salvar em Quero ver'
                  : 'Adicionar à estante'}
              </button>
            </form>
          </section>

          {/* No cantinho embaixo de Adicionar título nas abas da estante */}
          {!isWishlistTab && activeTab !== 'Livros' && (
            <WishlistCornerCard
              title="Quero ver"
              subtitle="Filmes e séries salvos para assistir"
              emptyMessage="Nenhum filme ou série salvo para ver depois."
              icon="watch"
              splitWatchTypes={activeTab === 'Geral'}
              items={queroVerItems}
              onStartMedia={(id) => onUpdateProgress(id, 1)}
              onDeleteMedia={onDeleteMedia}
              onQuickAdd={() =>
                handleQuickAddType(activeTab === 'Séries' ? 'Série' : 'Filme')
              }
            />
          )}

          {!isWishlistTab && activeTab !== 'Séries' && activeTab !== 'Filmes' && (
            <WishlistCornerCard
              title="Quero ler"
              subtitle="Livros salvos para ler depois"
              emptyMessage="Nenhum livro salvo para ler depois."
              icon="read"
              items={queroLerItems}
              onStartMedia={(id) => onUpdateProgress(id, 1)}
              onDeleteMedia={onDeleteMedia}
              onQuickAdd={() => handleQuickAddType('Livro')}
            />
          )}
        </div>

        {/* Área principal (direita) */}
        {activeTab === 'Quero ver' ? (
          /* Aba Quero ver: de um lado Filmes, do outro lado Séries */
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
            <section className="bg-white rounded-[20px] border border-rose-200/75 p-5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-rose-100">
                <h2 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
                  <Film className="w-4 h-4 text-rose-600" />
                  <span>Filmes</span>
                  <span className="text-xs font-medium text-rose-700 tabular-nums">
                    ({allQueroVerMovies.length})
                  </span>
                </h2>
                <button
                  type="button"
                  onClick={() => handleQuickAddType('Filme')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/70 rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Filme</span>
                </button>
              </div>

              {allQueroVerMovies.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">
                  Nenhum filme na lista Quero ver.
                </p>
              ) : (
                <div className="mt-3.5 divide-y divide-rose-100/80">
                  {allQueroVerMovies.map((item) => (
                    <WishlistCompactRow
                      key={item.id}
                      item={item}
                      onStartMedia={(id) => onUpdateProgress(id, 1)}
                      onDeleteMedia={onDeleteMedia}
                    />
                  ))}
                </div>
              )}
            </section>

            <section className="bg-white rounded-[20px] border border-rose-200/75 p-5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-rose-100">
                <h2 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
                  <Tv className="w-4 h-4 text-rose-600" />
                  <span>Séries</span>
                  <span className="text-xs font-medium text-rose-700 tabular-nums">
                    ({allQueroVerSeries.length})
                  </span>
                </h2>
                <button
                  type="button"
                  onClick={() => handleQuickAddType('Série')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/70 rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Série</span>
                </button>
              </div>

              {allQueroVerSeries.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">
                  Nenhuma série na lista Quero ver.
                </p>
              ) : (
                <div className="mt-3.5 divide-y divide-rose-100/80">
                  {allQueroVerSeries.map((item) => (
                    <WishlistCompactRow
                      key={item.id}
                      item={item}
                      onStartMedia={(id) => onUpdateProgress(id, 1)}
                      onDeleteMedia={onDeleteMedia}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : activeTab === 'Quero ler' ? (
          <div className="lg:col-span-2">
            <section className="bg-white rounded-[20px] border border-rose-200/75 p-5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-rose-100">
                <h2 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-rose-600" />
                  <span>Livros para ler</span>
                  <span className="text-xs font-medium text-rose-700 tabular-nums">
                    ({queroLerItems.length})
                  </span>
                </h2>
                <button
                  type="button"
                  onClick={() => handleQuickAddType('Livro')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/70 rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Livro</span>
                </button>
              </div>

              {queroLerItems.length === 0 ? (
                <p className="text-sm text-slate-400 py-10 text-center">
                  Sua lista "Quero ler" está vazia. Adicione livros ao lado!
                </p>
              ) : (
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-x-6 divide-y md:divide-y-0 divide-rose-100/80">
                  {queroLerItems.map((item) => (
                    <div
                      key={item.id}
                      className="py-2.5 md:p-3 md:rounded-xl md:border md:border-rose-100/80 md:bg-rose-50/20"
                    >
                      <WishlistCompactRow
                        item={item}
                        onStartMedia={(id) => onUpdateProgress(id, 1)}
                        onDeleteMedia={onDeleteMedia}
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : (
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-5 content-start">
            {filteredMedia.length === 0 ? (
              <div className="md:col-span-2 bg-white rounded-[20px] border border-rose-200/75 p-10 text-center">
                <p className="text-sm text-slate-500">
                  {`Nenhum título encontrado em ${activeTab} (${statusFilter}).`}
                </p>
              </div>
            ) : (
              filteredMedia.map((item) => (
                <MediaLibraryCard
                  key={item.id}
                  item={item}
                  onUpdateProgress={onUpdateProgress}
                  onDeleteMedia={onDeleteMedia}
                  onAddComment={onAddMediaComment}
                  onDeleteComment={onDeleteMediaComment}
                  onUpdateRating={onUpdateMediaRating}
                />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
