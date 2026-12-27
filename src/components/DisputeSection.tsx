import { useMemo, useState } from 'react';
import {
  BookMarked,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Info,
  Play,
  Scale,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  DISPUTE_DEBATES,
  DISPUTE_FACTCHECK,
  DISPUTE_FORMAT_NOTE,
  DISPUTE_VIDEOS,
  GLOSSARY_ITEMS,
  VIDEO_TIMELINE,
} from '../data/disputeData';

const VERDICT_BADGES = {
  confirmed: 'bg-emerald-500/12 text-emerald-700 border-emerald-500/30 dark:text-emerald-400',
  nuance: 'bg-sky-500/12 text-sky-700 border-sky-500/30 dark:text-sky-400',
  context: 'bg-amber-500/12 text-amber-800 border-amber-500/30 dark:text-amber-400',
  disputed: 'bg-purple-500/12 text-purple-700 border-purple-500/30 dark:text-purple-400',
  weak: 'bg-red-500/12 text-red-700 border-red-500/30 dark:text-red-400',
} as const;

export function DisputeSection() {
  const [timelinePart, setTimelinePart] = useState<1 | 2>(1);
  const [query, setQuery] = useState('');
  const [openDebates, setOpenDebates] = useState<Record<number, boolean>>({ 1: true, 3: true });

  const q = query.trim().toLowerCase();

  const filteredDebates = useMemo(
    () =>
      DISPUTE_DEBATES.filter(
        (d) =>
          !q ||
          `${d.title} ${d.salafiView} ${d.hostChallenge} ${d.ashariReply} ${d.verdict}`
            .toLowerCase()
            .includes(q),
      ),
    [q],
  );

  const visibleTimeline = VIDEO_TIMELINE.filter((t) => t.videoPart === timelinePart);

  const toggleDebate = (id: number) => {
    setOpenDebates((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAllDebates = () => {
    const next: Record<number, boolean> = {};
    for (const d of DISPUTE_DEBATES) next[d.id] = true;
    setOpenDebates(next);
  };

  const collapseAllDebates = () => setOpenDebates({});

  return (
    <div className="space-y-8">
      {/* Важное пояснение о формате подкаста */}
      <section className="rounded-[26px] border border-amber-500/30 bg-[var(--bg-card)] p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-400">
            <Info className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-bold sm:text-lg">{DISPUTE_FORMAT_NOTE.title}</h2>
            <p className="reader-prose mt-1.5 text-[var(--text-secondary)]">
              {DISPUTE_FORMAT_NOTE.text}
            </p>
          </div>
        </div>
      </section>

      {/* Карточки двух разобранных видео YouTube */}
      <section className="grid gap-4 md:grid-cols-2">
        {DISPUTE_VIDEOS.map((vid) => (
          <div
            key={vid.youtubeId}
            className="flex flex-col justify-between rounded-[26px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 sm:p-6"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[var(--accent-gold-bg)] px-3 py-1 text-xs font-bold text-[var(--accent-gold)]">
                  Эпизод {vid.part}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)]">
                  <Clock className="h-3.5 w-3.5" />
                  {vid.duration}
                </span>
              </div>
              <h3 className="mt-3 text-base font-bold text-[var(--text-primary)]">{vid.title}</h3>
              <p className="reader-prose mt-2 text-[var(--text-secondary)]">{vid.summary}</p>
            </div>
            <a
              href={vid.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex w-fit items-center gap-2 rounded-full border border-[var(--border-gold)] bg-[var(--accent-gold-bg)] px-4 py-2 text-xs font-semibold text-[var(--accent-gold)] transition-all duration-150 hover:opacity-85 active:scale-[0.97]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Открыть на YouTube</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        ))}
      </section>

      {/* 8 главных богословских споров с поиском и удобным раскрытием */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <Scale className="h-5 w-5 text-[var(--accent-gold)]" />
            <h2 className="text-xl font-bold tracking-tight">8 главных богословских споров</h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Поиск по спорам..."
                aria-label="Поиск по богословским спорам"
                className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] py-2 pr-8 pl-9 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-gold)] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Очистить"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-[var(--text-muted)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs">
              <button
                type="button"
                onClick={expandAllDebates}
                className="cursor-pointer font-semibold text-[var(--accent-gold)] hover:underline"
              >
                Раскрыть все
              </button>
              <button
                type="button"
                onClick={collapseAllDebates}
                className="cursor-pointer font-medium text-[var(--text-secondary)] hover:underline"
              >
                Свернуть
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {filteredDebates.map((debate) => {
            const isOpen = Boolean(openDebates[debate.id] || q.length > 0);
            return (
              <article
                key={debate.id}
                className="overflow-hidden rounded-[26px] border border-[var(--border-hairline)] bg-[var(--bg-card)] transition-colors hover:border-[var(--border-gold)]"
              >
                <div className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleDebate(debate.id)}
                      aria-expanded={isOpen}
                      className="flex flex-1 cursor-pointer items-center gap-2.5 text-left"
                    >
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent-gold-bg)] text-xs font-bold text-[var(--accent-gold)]">
                        {debate.id}
                      </span>
                      <h3 className="text-base font-bold text-[var(--text-primary)] sm:text-lg">
                        {debate.title}
                      </h3>
                      {isOpen ? (
                        <ChevronUp className="ml-auto h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                      ) : (
                        <ChevronDown className="ml-auto h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                      )}
                    </button>

                    <a
                      href={debate.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-medium text-[var(--accent-gold)] transition-all hover:border-[var(--border-gold)] active:scale-[0.97]"
                    >
                      <Play className="h-3 w-3 fill-current" />
                      <span>
                        {debate.videoLabel} ({debate.timestamp})
                      </span>
                    </a>
                  </div>

                  {!isOpen && (
                    <p className="mt-2.5 text-sm text-[var(--text-secondary)]">
                      <strong className="text-[var(--accent-gold)]">Вывод: </strong>
                      {debate.verdict}
                    </p>
                  )}

                  {isOpen && (
                    <>
                      <div className="mt-4 grid gap-3.5 lg:grid-cols-3">
                        <div className="rounded-2xl border border-[var(--border-hairline)] border-l-[3px] border-l-emerald-500/75 bg-[var(--bg-subtle)] p-4">
                          <p className="text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                            Саляфиты (Абдуррахман)
                          </p>
                          <p className="reader-prose mt-1.5 text-[var(--text-secondary)]">
                            {debate.salafiView}
                          </p>
                        </div>

                        <div className="rounded-2xl border border-[var(--border-hairline)] border-l-[3px] border-l-amber-500/75 bg-[var(--bg-subtle)] p-4">
                          <p className="text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-amber-400">
                            Выпад ведущего (Шахид)
                          </p>
                          <p className="reader-prose mt-1.5 text-[var(--text-secondary)]">
                            {debate.hostChallenge}
                          </p>
                        </div>

                        <div className="rounded-2xl border border-[var(--border-hairline)] border-l-[3px] border-l-sky-500/75 bg-[var(--bg-subtle)] p-4">
                          <p className="text-xs font-bold uppercase tracking-wide text-sky-700 dark:text-sky-400">
                            Реальный ответ ашаритов
                          </p>
                          <p className="reader-prose mt-1.5 text-[var(--text-secondary)]">
                            {debate.ashariReply}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 rounded-2xl border border-[var(--border-gold)] bg-[var(--accent-gold-bg)] px-4 py-3 text-sm">
                        <strong className="text-[var(--accent-gold)]">Баланс и вывод: </strong>
                        <span className="text-[var(--text-primary)]">{debate.verdict}</span>
                      </div>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Сводная таблица фактчека источников видео */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="h-5 w-5 text-[var(--accent-gold)]" />
          <h2 className="text-xl font-bold tracking-tight">Фактчек 10 ключевых источников из обоих видео</h2>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-label="Таблица проверки источников из диспута"
          className="responsive-table-wrap"
        >
          <table className="responsive-table">
            <thead>
              <tr>
                <th scope="col">Источник / утверждение</th>
                <th scope="col">Кто привёл</th>
                <th scope="col">Вердикт</th>
                <th scope="col">Пояснение</th>
              </tr>
            </thead>
            <tbody>
              {DISPUTE_FACTCHECK.map((row, idx) => (
                <tr key={idx}>
                  <th scope="row" className="font-semibold text-[var(--text-primary)]">
                    {row.source}
                  </th>
                  <td data-label="Кто привёл" className="text-xs text-[var(--text-muted)]">
                    {row.citedBy}
                  </td>
                  <td data-label="Вердикт">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${VERDICT_BADGES[row.verdictType]}`}
                    >
                      {row.verdictLabel}
                    </span>
                  </td>
                  <td data-label="Пояснение" className="text-[var(--text-secondary)]">
                    {row.explanation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Хронологическая карта таймкодов YouTube */}
      <section className="rounded-[26px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-[var(--accent-gold)]" />
            <h2 className="text-lg font-bold tracking-tight">Карта таймкодов обоих роликов</h2>
          </div>

          <div className="inline-flex rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1">
            <button
              type="button"
              onClick={() => setTimelinePart(1)}
              className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                timelinePart === 1
                  ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Часть 1 (02:53:41)
            </button>
            <button
              type="button"
              onClick={() => setTimelinePart(2)}
              className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                timelinePart === 2
                  ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Часть 2 (02:19:16)
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {visibleTimeline.map((item) => (
            <a
              key={`${item.videoPart}-${item.timestamp}`}
              href={item.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4 transition-all duration-150 hover:border-[var(--border-gold)] active:scale-[0.99]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-gold-bg)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--accent-gold)]">
                  <Play className="h-3 w-3 fill-current" />
                  {item.timestamp}
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-[var(--text-muted)] group-hover:text-[var(--accent-gold)]" />
              </div>
              <h3 className="mt-2 text-sm font-bold text-[var(--text-primary)]">{item.topic}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{item.summary}</p>
            </a>
          ))}
        </div>
      </section>

      {/* Мини-словарь терминов */}
      <section className="rounded-[26px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <BookMarked className="h-5 w-5 text-[var(--accent-gold)]" />
          <h2 className="text-lg font-bold tracking-tight">Словарь терминов простым языком</h2>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {GLOSSARY_ITEMS.map((g) => (
            <div
              key={g.term}
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">{g.term}</h3>
                <span className="arabic-text !text-base text-[var(--accent-gold)]">{g.arabic}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {g.definition}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
