import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  LayoutGrid,
  ScrollText,
  Search,
  ShieldCheck,
  Table2,
  Users,
  X,
} from 'lucide-react';
import { HADITH_CATALOG, QURAN_CATALOG, SCHOLARS_CATALOG } from '../data/sourcesCatalog';

type CatalogTab = 'hadith' | 'quran' | 'scholars';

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

export function CatalogSection() {
  const [activeTab, setActiveTab] = useState<CatalogTab>('hadith');
  const [query, setQuery] = useState('');
  const [hadithCollection, setHadithCollection] = useState<'all' | 'both' | 'bukhari' | 'muslim'>('all');
  const [hadithView, setHadithView] = useState<'cards' | 'table'>('cards');
  const [scholarFilter, setScholarFilter] = useState<'all' | 'salaf' | 'ashari'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const q = query.trim().toLowerCase();

  const filteredQuran = useMemo(
    () =>
      QURAN_CATALOG.filter(
        (item) =>
          !q ||
          `${item.ref} ${item.suraName} ${item.quote} ${item.purpose} ${item.arabic}`
            .toLowerCase()
            .includes(q),
      ),
    [q],
  );

  const filteredHadiths = useMemo(
    () =>
      HADITH_CATALOG.filter((item) => {
        if (hadithCollection !== 'all' && item.collectionType !== hadithCollection) return false;
        if (!q) return true;
        return `${item.title} ${item.translation} ${item.arabic} ${item.collection} ${item.videoRef}`
          .toLowerCase()
          .includes(q);
      }),
    [q, hadithCollection],
  );

  const filteredScholars = useMemo(
    () =>
      SCHOLARS_CATALOG.filter((item) => {
        if (scholarFilter !== 'all' && item.group !== scholarFilter) return false;
        if (!q) return true;
        return `${item.name} ${item.book} ${item.summary} ${item.statusLabel}`
          .toLowerCase()
          .includes(q);
      }),
    [q, scholarFilter],
  );

  const handleCopy = async (id: string, text: string) => {
    await copyTextSafe(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Баннер строгого фильтра достоверности */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-emerald-500/25 bg-emerald-500/8 px-5 py-3.5 text-sm">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <p className="text-[var(--text-primary)]">
            <strong className="text-emerald-700 dark:text-emerald-400">Строгий отбор 100% Сахих:</strong> в каталоге хадисов собраны исключительно достоверные тексты из «Сахиха аль-Бухари» и «Сахиха Муслима». Слабые и спорные хадисы полностью исключены.
          </p>
        </div>
      </div>

      {/* Панель вкладок каталога и живого поиска */}
      <section className="space-y-4 rounded-[26px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Разделы каталога первоисточников"
            className="no-scrollbar flex flex-nowrap items-center gap-1 overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1"
          >
            <button
              type="button"
              role="tab"
              id="tab-hadith"
              aria-selected={activeTab === 'hadith'}
              onClick={() => setActiveTab('hadith')}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                activeTab === 'hadith'
                  ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <ScrollText className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
              <span>100% Сахих хадисы ({HADITH_CATALOG.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              id="tab-quran"
              aria-selected={activeTab === 'quran'}
              onClick={() => setActiveTab('quran')}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                activeTab === 'quran'
                  ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
              <span>Коран ({QURAN_CATALOG.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              id="tab-scholars"
              aria-selected={activeTab === 'scholars'}
              onClick={() => setActiveTab('scholars')}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                activeTab === 'scholars'
                  ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Users className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
              <span>Учёные и книги ({SCHOLARS_CATALOG.length})</span>
            </button>
          </div>

          <div className="relative lg:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Найти аят, номер Бухари, имя имама..."
              aria-label="Поиск в каталоге источников"
              className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-2 pr-9 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-gold)] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Очистить поиск"
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[var(--text-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Фильтры для вкладки Хадисы: только Бухари и Муслим */}
        {activeTab === 'hadith' && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['all', `Все 100% Сахих (${HADITH_CATALOG.length})`],
                  ['both', 'Бухари и Муслим (Муттафакун аляйхи)'],
                  ['bukhari', 'Сахих аль-Бухари'],
                  ['muslim', 'Сахих Муслим'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setHadithCollection(key)}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                    hadithCollection === key
                      ? 'border-[var(--accent-gold)] bg-[var(--accent-gold-bg)] text-[var(--accent-gold)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1">
              <button
                type="button"
                onClick={() => setHadithView('cards')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-medium ${
                  hadithView === 'cards'
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Карточки</span>
              </button>
              <button
                type="button"
                onClick={() => setHadithView('table')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-medium ${
                  hadithView === 'table'
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                <span>Таблица</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'scholars' && (
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['all', 'Все учёные'],
                ['salaf', 'Саляфы и имамы Ахль аль-Хадис'],
                ['ashari', 'Школа ашаритов и каляма'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setScholarFilter(key)}
                className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                  scholarFilter === key
                    ? 'border-[var(--accent-gold)] bg-[var(--accent-gold-bg)] text-[var(--accent-gold)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Вкладка 1: 100% Сахих Хадисы */}
      {activeTab === 'hadith' &&
        (hadithView === 'cards' ? (
          <div role="tabpanel" aria-labelledby="tab-hadith" className="grid gap-4 md:grid-cols-2">
            {filteredHadiths.map((h) => {
              const isCopied = copiedId === `hadith-${h.id}`;
              return (
                <article
                  key={h.id}
                  className="flex flex-col justify-between rounded-[26px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 transition-colors hover:border-[var(--border-gold)] sm:p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                        <ShieldCheck className="h-3 w-3" />
                        <span>{h.gradeLabel}</span>
                      </span>
                      <span className="text-[11px] font-medium text-[var(--text-muted)]">{h.videoRef}</span>
                    </div>

                    <h3 className="mt-3 text-base font-bold text-[var(--text-primary)]">{h.title}</h3>
                    <p className="mt-0.5 text-xs font-semibold text-[var(--accent-gold)]">{h.collection}</p>

                    <p className="arabic-text mt-3.5 rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-arabic)] px-4 py-3 text-[var(--text-primary)]">
                      {h.arabic}
                    </p>

                    <p className="reader-prose mt-3.5 text-[var(--text-secondary)]">{h.translation}</p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
                    <a
                      href={h.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-gold)] hover:underline"
                    >
                      <span>Открыть на Sunnah.com</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>

                    <button
                      type="button"
                      onClick={() =>
                        void handleCopy(
                          `hadith-${h.id}`,
                          `${h.collection} (${h.url})\n\n${h.arabic}\n\n${h.translation}`,
                        )
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-gold)] active:scale-[0.96]"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3 w-3 text-[#34C759]" />
                          <span className="text-[#34C759]">Скопировано</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3 text-[var(--accent-gold)]" />
                          <span>Копировать</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div
            role="tabpanel"
            aria-labelledby="tab-hadith"
            tabIndex={0}
            className="responsive-table-wrap"
          >
            <table className="responsive-table">
              <thead>
                <tr>
                  <th scope="col">Сборник и номер</th>
                  <th scope="col">Перевод хадиса</th>
                  <th scope="col">Достоверность</th>
                  <th scope="col">Где разобран</th>
                </tr>
              </thead>
              <tbody>
                {filteredHadiths.map((h) => (
                  <tr key={h.id}>
                    <th scope="row">
                      <a
                        href={h.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-gold)] hover:underline"
                      >
                        <span>{h.collection}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    </th>
                    <td data-label="Перевод" className="text-[var(--text-primary)]">
                      {h.translation}
                    </td>
                    <td data-label="Степень">
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        <ShieldCheck className="h-3 w-3" />
                        {h.gradeLabel}
                      </span>
                    </td>
                    <td data-label="Раздел" className="text-xs text-[var(--text-muted)]">
                      {h.videoRef}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

      {/* Вкладка 2: Аяты Корана */}
      {activeTab === 'quran' && (
        <div role="tabpanel" aria-labelledby="tab-quran" className="grid gap-4 md:grid-cols-2">
          {filteredQuran.map((ayat) => {
            const isCopied = copiedId === `quran-${ayat.ref}`;
            return (
              <article
                key={ayat.ref}
                className="flex flex-col justify-between rounded-[26px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 transition-colors hover:border-[var(--border-gold)] sm:p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[var(--accent-gold-bg)] px-3 py-1 text-xs font-bold text-[var(--accent-gold)]">
                      Сура {ayat.ref} ({ayat.suraName})
                    </span>
                    <span className="text-[11px] font-medium text-[var(--text-muted)]">{ayat.videoRef}</span>
                  </div>

                  <p className="arabic-text mt-3.5 rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-arabic)] px-4 py-3 text-[var(--text-primary)]">
                    {ayat.arabic}
                  </p>

                  <p className="reader-prose mt-3.5 font-medium text-[var(--text-primary)]">{ayat.quote}</p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">{ayat.purpose}</p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
                  <a
                    href={ayat.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-gold)] hover:underline"
                  >
                    <span>Читать на Quran.com</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>

                  <button
                    type="button"
                    onClick={() =>
                      void handleCopy(
                        `quran-${ayat.ref}`,
                        `Коран ${ayat.ref} (${ayat.suraName}) ${ayat.url}\n\n${ayat.arabic}\n\n${ayat.quote}`,
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-gold)] active:scale-[0.96]"
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3 w-3 text-[#34C759]" />
                        <span className="text-[#34C759]">Скопировано</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3 text-[var(--accent-gold)]" />
                        <span>Копировать</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Вкладка 3: Учёные и классические книги */}
      {activeTab === 'scholars' && (
        <div role="tabpanel" aria-labelledby="tab-scholars" className="grid gap-4 md:grid-cols-2">
          {filteredScholars.map((sc) => (
            <article
              key={sc.name}
              className="rounded-[26px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    sc.group === 'salaf'
                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                      : 'border-sky-500/35 bg-sky-500/10 text-sky-700 dark:text-sky-400'
                  }`}
                >
                  {sc.group === 'salaf' ? 'Саляфы / Асариты' : 'Школа ашаритов'}
                </span>
                <span className="text-xs text-[var(--text-muted)]">ум. {sc.deathYear}</span>
              </div>

              <h3 className="mt-2.5 text-base font-bold text-[var(--text-primary)]">{sc.name}</h3>
              <p className="mt-1 text-xs font-semibold text-[var(--accent-gold)]">{sc.book}</p>
              <p className="reader-prose mt-2.5 text-[var(--text-secondary)]">{sc.summary}</p>

              <div className="mt-3.5 flex items-center justify-between border-t border-[var(--border-hairline)] pt-2.5 text-xs">
                <span className="font-semibold text-[var(--text-primary)]">{sc.statusLabel}</span>
                <span className="text-[var(--text-muted)]">{sc.videoRef}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
