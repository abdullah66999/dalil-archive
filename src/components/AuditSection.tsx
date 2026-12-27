import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  LayoutGrid,
  ListTree,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Table2,
  X,
} from 'lucide-react';
import {
  AUDIT_CASES,
  AUDIT_CATEGORIES,
  AUDIT_STATS,
  KHILAF_NOTES,
} from '../data/auditData';
import type { AuditCase, AuditCategory, PrimarySourceQuote } from '../types';

interface AuditSectionProps {
  onOpenRebuttals: () => void;
}

// Стилизация бейджей критичности с высоким контрастом в обеих темах
const SEVERITY_STYLES = {
  critical: {
    label: 'Критическое',
    badgeClass: 'bg-red-500/12 text-red-700 border-red-500/25 dark:text-red-400',
  },
  high: {
    label: 'Высокое',
    badgeClass: 'bg-amber-500/12 text-amber-800 border-amber-500/30 dark:text-amber-400',
  },
  medium: {
    label: 'Двойной стандарт',
    badgeClass: 'bg-sky-500/12 text-sky-700 border-sky-500/25 dark:text-sky-400',
  },
} as const;

const SOURCE_BADGES = {
  sahih: {
    label: '100% Сахих',
    className: 'border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:text-emerald-400',
  },
  quran: {
    label: 'Священный Коран',
    className: 'border-[var(--border-gold)] bg-[var(--accent-gold-bg)] text-[var(--accent-gold)]',
  },
  classical: {
    label: 'Первоисточник учёного',
    className: 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-400',
  },
} as const;

// Утилита безопасного копирования текста в буфер обмена
async function copyTextSafe(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    document.body.removeChild(area);
  }
}

export function AuditSection({ onOpenRebuttals }: AuditSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | AuditCategory>('all');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({ 1: true, 2: true, 4: true, 11: true });
  const [highlightedId, setHighlightedId] = useState<number | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Живая фильтрация 18 кейсов по категории и поисковому запросу
  const filteredCases = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AUDIT_CASES.filter((item) => {
      const catMatch = selectedCategory === 'all' || item.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      const haystack = [
        item.title,
        item.shortSummary,
        item.channelClaim,
        item.analysis,
        ...item.tags,
        ...item.posts.map((p) => `#${p.id} ${p.label}`),
        ...item.sources.map((s) => `${s.title} ${s.translation} ${s.arabic}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [selectedCategory, query]);

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = () => {
    const next: Record<number, boolean> = {};
    for (const c of filteredCases) next[c.id] = true;
    setExpandedIds(next);
  };

  const collapseAll = () => {
    setExpandedIds({});
  };

  // Быстрый переход к кейсу из бокового оглавления или сводной таблицы
  const jumpToCase = (id: number) => {
    setSelectedCategory('all');
    setQuery('');
    setViewMode('cards');
    setExpandedIds((prev) => ({ ...prev, [id]: true }));
    setHighlightedId(id);
    setTimeout(() => {
      document.getElementById(`case-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    setTimeout(() => {
      setHighlightedId((curr) => (curr === id ? null : curr));
    }, 1800);
  };

  const triggerCopied = (key: string) => {
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 2000);
  };

  const copyCase = async (item: AuditCase) => {
    const postLinks = item.posts.map((p) => `${p.label}: ${p.url}`).join('\n');
    const sourceBlock = item.sources
      .map((s) => `${s.title}${s.url ? ` (${s.url})` : ''}:\n${s.arabic}\nПеревод: ${s.translation}`)
      .join('\n\n');
    const text = `Кейс #${item.id}. ${item.title}\n\nПосты канала:\n${postLinks}\n\nСуть противоречия:\n${item.analysis}\n\nПервоисточник:\n${sourceBlock}`;
    await copyTextSafe(text);
    triggerCopied(`case-${item.id}`);
  };

  const copySource = async (caseId: number, idx: number, src: PrimarySourceQuote) => {
    const text = `${src.title}${src.url ? `\n${src.url}` : ''}\n\n${src.arabic}\n\nПеревод: ${src.translation}`;
    await copyTextSafe(text);
    triggerCopied(`src-${caseId}-${idx}`);
  };

  return (
    <div className="space-y-8">
      {/* Показательная статистика полного архива канала */}
      <section aria-label="Статистика аудита" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4 sm:p-5">
          <p className="text-xs font-medium text-[var(--text-muted)]">Проверено постов</p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
            {AUDIT_STATS.totalPosts.toLocaleString('ru-RU')}
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">Весь архив {AUDIT_STATS.periodLabel}</p>
        </div>

        <div className="rounded-3xl border border-[var(--border-gold)] bg-[var(--bg-card)] p-4 sm:p-5">
          <p className="text-xs font-medium text-[var(--accent-gold)]">Подтверждённых кейсов</p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--accent-gold)] sm:text-3xl">
            {AUDIT_STATS.verifiedCases}
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">Только 100% Сахих доводы</p>
        </div>

        <div className="rounded-3xl border border-red-500/25 bg-[var(--bg-card)] p-4 sm:p-5">
          <p className="text-xs font-medium text-red-700 dark:text-red-400">Хадис о рабыне (Муслим №537)</p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-red-700 dark:text-red-400 sm:text-3xl">
            {AUDIT_STATS.jariyahMentions} раз
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">За 5 лет канала не разобран</p>
        </div>

        <div className="rounded-3xl border border-amber-500/30 bg-[var(--bg-card)] p-4 sm:p-5">
          <p className="text-xs font-medium text-amber-800 dark:text-amber-400">Текст о нисхождении (Бухари №1145)</p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-amber-800 dark:text-amber-400 sm:text-3xl">
            {AUDIT_STATS.nuzulTextMentions} раз
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">Зато высмеян в посте #1637</p>
        </div>
      </section>

      {/* Панель поиска, фильтров и переключения вида */}
      <section className="space-y-3.5 rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по номеру поста (#1720), имаму (Абу Ханифа), хадису (Бухари 1145)..."
              aria-label="Поиск по аудиту канала"
              className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-2.5 pr-9 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-gold)] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Очистить поиск"
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenRebuttals}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl bg-[var(--accent-gold)] px-4 py-2.5 text-xs font-semibold text-[#111318] transition-all duration-150 hover:opacity-90 active:scale-[0.97]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Шпаргалка Топ-5</span>
            </button>

            <div className="inline-flex rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all duration-150 ${
                  viewMode === 'cards'
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Карточки</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all duration-150 ${
                  viewMode === 'table'
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                <span>Таблица</span>
              </button>
            </div>
          </div>
        </div>

        {/* Фильтр по 5 категориям */}
        <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-150 active:scale-[0.97] ${
              selectedCategory === 'all'
                ? 'border-[var(--accent-gold)] bg-[var(--accent-gold-bg)] text-[var(--accent-gold)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Все кейсы ({AUDIT_CASES.length})
          </button>

          {(Object.keys(AUDIT_CATEGORIES) as AuditCategory[]).map((catKey) => {
            const count = AUDIT_CASES.filter((c) => c.category === catKey).length;
            const active = selectedCategory === catKey;
            return (
              <button
                key={catKey}
                type="button"
                onClick={() => setSelectedCategory(catKey)}
                className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-150 active:scale-[0.97] ${
                  active
                    ? 'border-[var(--accent-gold)] bg-[var(--accent-gold-bg)] text-[var(--accent-gold)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {AUDIT_CATEGORIES[catKey].shortLabel} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs text-[var(--text-muted)]">
          <span>
            Показано кейсов: <strong className="text-[var(--text-primary)]">{filteredCases.length}</strong> из{' '}
            {AUDIT_CASES.length}
          </span>
          {viewMode === 'cards' && (
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={expandAll}
                className="cursor-pointer font-semibold text-[var(--accent-gold)] hover:underline"
              >
                Раскрыть все
              </button>
              <button
                type="button"
                onClick={collapseAll}
                className="cursor-pointer font-medium text-[var(--text-secondary)] hover:underline"
              >
                Свернуть все
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Основной контент: карточки + липкое быстрое оглавление на широких экранах */}
      {filteredCases.length === 0 ? (
        <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-10 text-center">
          <p className="text-base font-semibold">Ничего не найдено по запросу «{query}»</p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Попробуй поискать по номеру поста (например, 1720 или 1189) или сбрось фильтр категории.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCategory('all');
            }}
            className="mt-4 cursor-pointer rounded-full bg-[var(--accent-gold)] px-4 py-2 text-xs font-semibold text-[#111318] active:scale-[0.97]"
          >
            Сбросить фильтры
          </button>
        </div>
      ) : viewMode === 'table' ? (
        <div
          tabIndex={0}
          role="region"
          aria-label="Сводная таблица аудита канала habibi_ummah"
          className="responsive-table-wrap"
        >
          <table className="responsive-table">
            <thead>
              <tr>
                <th scope="col">№</th>
                <th scope="col">Кейс и категория</th>
                <th scope="col">Посты канала</th>
                <th scope="col">Суть противоречия</th>
                <th scope="col">100% Первоисточники</th>
              </tr>
            </thead>
            <tbody>
              {filteredCases.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-[var(--bg-subtle)]/60">
                  <th scope="row" className="font-bold text-[var(--accent-gold)]">
                    #{item.id}
                  </th>
                  <td data-label="Кейс">
                    <div className="font-semibold text-[var(--text-primary)]">{item.title}</div>
                    <span className="mt-1 inline-block rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] text-[var(--text-secondary)]">
                      {AUDIT_CATEGORIES[item.category].shortLabel}
                    </span>
                  </td>
                  <td data-label="Посты">
                    <div className="flex flex-wrap gap-1.5">
                      {item.posts.map((p) => (
                        <a
                          key={p.id}
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-opacity hover:opacity-80 ${
                            p.role === 'contradiction'
                              ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                              : 'border-sky-500/35 bg-sky-500/10 text-sky-700 dark:text-sky-400'
                          }`}
                        >
                          <span>#{p.id}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                    </div>
                  </td>
                  <td data-label="Суть" className="text-[var(--text-secondary)]">
                    {item.shortSummary}
                  </td>
                  <td data-label="Источники">
                    <div className="flex flex-col gap-1.5">
                      {item.sources.map((src, idx) =>
                        src.url ? (
                          <a
                            key={idx}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-gold)] hover:underline"
                          >
                            <span>{src.title}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        ) : (
                          <span key={idx} className="text-xs text-[var(--text-secondary)]">
                            {src.title}
                          </span>
                        ),
                      )}
                      <button
                        type="button"
                        onClick={() => jumpToCase(item.id)}
                        className="mt-1 w-fit cursor-pointer text-xs font-semibold text-[var(--accent-blue)] hover:underline"
                      >
                        Открыть арабский оригинал →
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_270px]">
          {/* Колонка карточек кейсов */}
          <div className="space-y-4">
            {filteredCases.map((item) => {
              const isExpanded = Boolean(expandedIds[item.id]);
              const sev = SEVERITY_STYLES[item.severity];
              const isCopied = copiedKey === `case-${item.id}`;
              const isHighlighted = highlightedId === item.id;

              return (
                <article
                  key={item.id}
                  id={`case-${item.id}`}
                  className={`scroll-mt-24 overflow-hidden rounded-[28px] border border-[var(--border-hairline)] bg-[var(--bg-card)] transition-all hover:border-[var(--border-gold)] ${
                    isHighlighted ? 'case-highlight' : ''
                  }`}
                >
                  {/* Шапка карточки */}
                  <div className="p-5 sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-[var(--accent-gold-bg)] px-2.5 text-xs font-bold text-[var(--accent-gold)]">
                          #{item.id}
                        </span>
                        <span className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
                          {AUDIT_CATEGORIES[item.category].shortLabel}
                        </span>
                        <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${sev.badgeClass}`}>
                          {sev.label}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => void copyCase(item)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-all duration-150 hover:border-[var(--border-gold)] active:scale-[0.96]"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#34C759]" />
                            <span className="text-[#34C759]">Скопировано</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                            <span>Копировать аргумент</span>
                          </>
                        )}
                      </button>
                    </div>

                    <h2 className="mt-3.5 text-lg font-bold leading-snug tracking-tight text-[var(--text-primary)] sm:text-[1.3rem]">
                      {item.title}
                    </h2>

                    <p className="reader-prose mt-2.5 max-w-[70ch] text-[var(--text-secondary)]">
                      {item.shortSummary}
                    </p>

                    {/* Кликабельные ссылки на посты в Telegram */}
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      {item.posts.map((post) => (
                        <a
                          key={post.id}
                          href={post.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-all duration-150 hover:opacity-85 active:scale-[0.97] ${
                            post.role === 'contradiction'
                              ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                              : 'border-sky-500/35 bg-sky-500/10 text-sky-700 dark:text-sky-400'
                          }`}
                        >
                          <span>{post.label}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleExpand(item.id)}
                      aria-expanded={isExpanded}
                      className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-gold)] bg-[var(--accent-gold-bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-gold)] transition-all hover:opacity-85 active:scale-[0.97]"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="h-4 w-4" />
                          <span>Свернуть разбор</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-4 w-4" />
                          <span>
                            Читать разбор и арабский оригинал ({item.sources.length}{' '}
                            {item.sources.length === 1 ? 'источник' : 'источника'})
                          </span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Раскрываемая часть: наглядное сравнение + премиальные блоки первоисточников */}
                  {isExpanded && (
                    <div className="space-y-5 border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)]/55 p-5 sm:p-7">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-2xl border border-[var(--border-hairline)] border-l-[3px] border-l-red-500/75 bg-[var(--bg-card)] p-4 sm:p-5">
                          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-red-700 dark:text-red-400">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            <span>Что заявляет канал</span>
                          </div>
                          <p className="reader-prose text-[var(--text-secondary)]">
                            {item.channelClaim}
                          </p>
                        </div>

                        <div className="rounded-2xl border border-[var(--border-hairline)] border-l-[3px] border-l-emerald-500/75 bg-[var(--bg-card)] p-4 sm:p-5">
                          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                            <Scale className="h-3.5 w-3.5" />
                            <span>Двойной стандарт и фактчек</span>
                          </div>
                          <p className="reader-prose text-[var(--text-primary)]">
                            {item.analysis}
                          </p>
                        </div>
                      </div>

                      {/* Первоисточники */}
                      <div className="space-y-3.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--accent-gold)]">
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>Оригинальный первоисточник и точный перевод</span>
                        </div>

                        {item.sources.map((src, idx) => {
                          const badge = src.badge ? SOURCE_BADGES[src.badge] : null;
                          const srcCopied = copiedKey === `src-${item.id}-${idx}`;
                          return (
                            <div
                              key={idx}
                              className="rounded-3xl border border-[var(--border-gold)] bg-[var(--bg-arabic)] p-5 sm:p-6"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-gold)] pb-3">
                                <div className="space-y-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="text-sm font-bold text-[var(--accent-gold)] sm:text-base">
                                      {src.title}
                                    </h3>
                                    {badge && (
                                      <span
                                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.className}`}
                                      >
                                        {src.badge === 'sahih' && <ShieldCheck className="h-3 w-3" />}
                                        <span>{badge.label}</span>
                                      </span>
                                    )}
                                  </div>
                                  {src.note && (
                                    <p className="text-xs text-[var(--text-muted)]">{src.note}</p>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => void copySource(item.id, idx, src)}
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] transition-all hover:border-[var(--border-gold)] active:scale-[0.96]"
                                  >
                                    {srcCopied ? (
                                      <>
                                        <Check className="h-3 w-3 text-[#34C759]" />
                                        <span className="text-[#34C759]">Скопировано</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="h-3 w-3 text-[var(--accent-gold)]" />
                                        <span>Цитата</span>
                                      </>
                                    )}
                                  </button>

                                  {src.url && (
                                    <a
                                      href={src.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-gold)] bg-[var(--accent-gold-bg)] px-3 py-1 text-xs font-semibold text-[var(--accent-gold)] transition-all duration-150 hover:opacity-85 active:scale-[0.97]"
                                    >
                                      <span>Открыть оригинал</span>
                                      <ExternalLink className="h-3 w-3" />
                                    </a>
                                  )}
                                </div>
                              </div>

                              <p className="arabic-text mt-4 text-[var(--text-primary)]">
                                {src.arabic}
                              </p>

                              <p className="reader-prose mt-4 border-t border-[var(--border-hairline)] pt-3.5 text-[var(--text-secondary)]">
                                <strong className="text-[var(--text-primary)]">Точный перевод: </strong>
                                {src.translation}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {/* Липкое быстрое оглавление всех 18 кейсов (для десктопа xl) */}
          <aside
            aria-label="Быстрое оглавление кейсов"
            className="sticky top-22 hidden max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-[26px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4 xl:block"
          >
            <div className="mb-3 flex items-center gap-2 border-b border-[var(--border-hairline)] pb-2.5 text-xs font-bold uppercase tracking-wide text-[var(--accent-gold)]">
              <ListTree className="h-4 w-4" />
              <span>Навигация (18 кейсов)</span>
            </div>
            <ol className="space-y-1">
              {AUDIT_CASES.map((c) => {
                const isOpen = Boolean(expandedIds[c.id]);
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => jumpToCase(c.id)}
                      className={`flex w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs transition-all hover:bg-[var(--bg-subtle)] ${
                        isOpen
                          ? 'font-semibold text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      <span className="w-6 shrink-0 font-mono text-[11px] font-bold text-[var(--accent-gold)]">
                        #{c.id}
                      </span>
                      <span className="truncate">{c.shortNavTitle}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </aside>
        </div>
      )}

      {/* Блок объективности: где у канала реальный хиляф мазхабов, а не подлог */}
      <section className="rounded-[28px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
            <Scale className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold tracking-tight">
              Честное примечание: где у канала НЕ подлог, а реальный спор мазхабов
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Для 100% объективности мы отделяем доказанные подлоги от вопросов фикха, где среди суннитских учёных исторически существовали разные мнения.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
          {KHILAF_NOTES.map((note) => (
            <div
              key={note.title}
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">{note.title}</h3>
                <a
                  href={note.postUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
                >
                  <span>{note.postLabel}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">{note.summary}</p>
              <a
                href={note.sahihUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-gold)] hover:underline"
              >
                <span>Сверить (100% Сахих): {note.sahihRef}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
