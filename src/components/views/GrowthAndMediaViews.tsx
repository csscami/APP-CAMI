import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Film,
  Loader2,
  NotebookPen,
  Plus,
  Search,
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
  onUpdateStatus: (id: string, status: CareerItem['status']) => void;
}

export function CarreiraView({ items, onAddCareer, onUpdateStatus }: CarreiraViewProps) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<CareerItem['type']>('Projeto');
  const [dueDate, setDueDate] = useState('30 Dez');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddCareer({
      title: title.trim(),
      type,
      status: 'Em foco',
      dueDate,
      notes: notes.trim(),
    });
    setTitle('');
    setNotes('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Carreira</h1>
        <p className="text-sm text-slate-500 mt-1">
          Projetos estratégicos, habilidades e contatos profissionais.
        </p>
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
              <input
                type="text"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                placeholder="Prazo"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notas ou próximos passos..."
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl resize-none"
            />
            <button
              type="submit"
              className="w-full py-2.5 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl cursor-pointer"
            >
              Adicionar iniciativa
            </button>
          </form>
        </section>

        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <section
              key={item.id}
              className="bg-white rounded-[20px] border border-rose-200/75 p-6 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>{item.type}</span>
                  <span>·</span>
                  <span>Prazo {item.dueDate}</span>
                </p>
                <h3 className="font-display text-base font-semibold text-slate-900 mt-1">
                  {item.title}
                </h3>
                {item.notes && <p className="text-sm text-slate-600 mt-1">{item.notes}</p>}
              </div>

              <select
                value={item.status}
                onChange={(e) => onUpdateStatus(item.id, e.target.value as CareerItem['status'])}
                className="px-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl cursor-pointer"
              >
                <option value="Em foco">Em foco</option>
                <option value="Planejado">Planejado</option>
                <option value="Concluído">Concluído</option>
              </select>
            </section>
          ))}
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

export function EntretenimentoView({
  media,
  onUpdateProgress,
  onAddMedia,
  onDeleteMedia,
}: EntretenimentoViewProps) {
  const [activeTab, setActiveTab] = useState<'Geral' | 'Livros' | 'Séries' | 'Filmes'>('Geral');
  const [statusFilter, setStatusFilter] = useState<'Todos' | MediaStatus>('Todos');

  const [type, setType] = useState<MediaType>('Livro');
  const [title, setTitle] = useState('');
  const [creator, setCreator] = useState('');
  const [total, setTotal] = useState('250');
  const [coverUrl, setCoverUrl] = useState('');
  const [initialStatus, setInitialStatus] = useState<MediaStatus>('Não iniciado');

  // Live search autocomplete state
  const [suggestions, setSuggestions] = useState<MediaSearchSuggestion[]>([]);
  const [searching, setSearching] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const skipNextSearchRef = useRef(false);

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

  const handleSelectTab = (tab: 'Geral' | 'Livros' | 'Séries' | 'Filmes') => {
    setActiveTab(tab);
    if (tab === 'Livros') setType('Livro');
    if (tab === 'Séries') setType('Série');
    if (tab === 'Filmes') setType('Filme');
  };

  const tabFiltered = media.filter((item) => {
    if (activeTab === 'Geral') return true;
    if (activeTab === 'Livros') return item.type === 'Livro';
    if (activeTab === 'Séries') return item.type === 'Série';
    return item.type === 'Filme';
  });

  const filteredMedia = tabFiltered.filter((item) => {
    if (statusFilter === 'Todos') return true;
    return normalizeMediaStatus(item) === statusFilter;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const totalNum = Math.max(1, Number(total) || 100);
    const initialProg =
      initialStatus === 'Finalizado' ? totalNum : initialStatus === 'Em andamento' ? 1 : 0;

    onAddMedia({
      type,
      title: title.trim(),
      creator: creator.trim() || 'Autor / Diretor',
      coverUrl: coverUrl.trim(),
      currentProgress: initialProg,
      totalProgress: totalNum,
      unitLabel: unitMap[type],
      status: initialStatus,
    });
    setTitle('');
    setCreator('');
    setCoverUrl('');
    setSuggestions([]);
    setDropdownOpen(false);
  };

  const tabCounts = {
    Geral: media.length,
    Livros: media.filter((m) => m.type === 'Livro').length,
    Séries: media.filter((m) => m.type === 'Série').length,
    Filmes: media.filter((m) => m.type === 'Filme').length,
  };

  const statusCounts = {
    Todos: tabFiltered.length,
    'Não iniciado': tabFiltered.filter((m) => normalizeMediaStatus(m) === 'Não iniciado').length,
    'Em andamento': tabFiltered.filter((m) => normalizeMediaStatus(m) === 'Em andamento').length,
    Finalizado: tabFiltered.filter((m) => normalizeMediaStatus(m) === 'Finalizado').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">Entretenimento</h1>
            <p className="text-sm text-slate-500 mt-1">
              Busque títulos para preencher capa, autor e páginas automaticamente.
            </p>
          </div>

          {/* 4 Abas: Geral, Livros, Séries, Filmes */}
          <div
            role="tablist"
            aria-label="Categorias de entretenimento"
            className="inline-flex items-center p-1 bg-rose-100/60 border border-rose-200/80 rounded-xl"
          >
            {(['Geral', 'Livros', 'Séries', 'Filmes'] as const).map((tab) => {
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

        {/* Status Filter Bar: Todos, Não iniciado, Em andamento, Finalizado */}
        <div className="flex flex-wrap items-center gap-2">
          {(['Todos', 'Não iniciado', 'Em andamento', 'Finalizado'] as const).map((st) => {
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
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="bg-white rounded-[20px] border border-rose-200/75 p-6 h-fit">
          <h2 className="font-display text-base font-semibold text-slate-900">Adicionar título</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Digite o nome e escolha uma sugestão para preencher tudo sozinho.
          </p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <select
              value={type}
              onChange={(e) => {
                setType(e.target.value as MediaType);
                setSuggestions([]);
                setCoverUrl('');
              }}
              className="w-full px-3 py-2 text-sm bg-rose-50/50 border border-rose-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-600"
            >
              <option value="Livro">Livro</option>
              <option value="Série">Série</option>
              <option value="Filme">Filme</option>
            </select>

            {/* Live Search Title Input + Autocomplete Dropdown */}
            <div className="relative">
              <div className="relative">
                <Search className="w-4 h-4 text-rose-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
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
                        setCoverUrl('');
                        setSuggestions([]);
                        setDropdownOpen(false);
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
                placeholder="Autor / Diretor"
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

            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                Status inicial
              </label>
              <select
                value={initialStatus}
                onChange={(e) => setInitialStatus(e.target.value as MediaStatus)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="Não iniciado">Não iniciado</option>
                <option value="Em andamento">Em andamento</option>
                <option value="Finalizado">Finalizado</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" /> Adicionar à estante
            </button>
          </form>
        </section>

        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-5 content-start">
          {filteredMedia.length === 0 ? (
            <div className="md:col-span-2 bg-white rounded-[20px] border border-rose-200/75 p-10 text-center">
              <p className="text-sm text-slate-500">
                Nenhum título encontrado em {activeTab} ({statusFilter}).
              </p>
            </div>
          ) : (
            filteredMedia.map((item) => {
              const pct = Math.min(
                100,
                Math.round((item.currentProgress / Math.max(1, item.totalProgress)) * 100)
              );
              const Icon = item.type === 'Livro' ? BookOpen : item.type === 'Série' ? Tv : Film;
              const statusLabel = normalizeMediaStatus(item);

              return (
                <section
                  key={item.id}
                  className="bg-white rounded-[20px] border border-rose-200/75 p-5 flex gap-4 group"
                >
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
                                : 'text-slate-500'
                            }
                          >
                            {statusLabel}
                          </span>
                        </p>
                        <button
                          type="button"
                          onClick={() => onDeleteMedia(item.id)}
                          aria-label={`Remover ${item.title}`}
                          className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer transition-opacity"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <h3 className="font-display text-base font-semibold text-slate-900 truncate mt-0.5">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500 truncate">{item.creator}</p>
                    </div>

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
                </section>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
