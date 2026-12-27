import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUp,
  BookOpen,
  Check,
  ChevronRight,
  Copy,
  ExternalLink,
  ListTree,
  Scale,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  AUDIT_CASES,
  AUDIT_CATEGORIES,
  KHILAF_NOTES,
} from '../data/auditData';
import type { AuditCase, PrimarySourceQuote } from '../types';

// Стилизация бейджей критичности с высоким контрастом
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

// Безопасное копирование текста в буфер обмена (работает на iOS и Android)
async function copyTextSafe(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    document.body.removeChild(area);
  }
}

export function AuditSection() {
  const [activeCaseId, setActiveCaseId] = useState<number>(1);
  const [highlightedId, setHighlightedId] = useState<number | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const sheetRef = useRef<HTMLDialogElement>(null);

  // Отслеживаем прокрутку для кнопки «Наверх» и подсветки текущего кейса в навигации
  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const idNum = Number(visible[0].target.id.replace('case-', ''));
          if (!Number.isNaN(idNum)) setActiveCaseId(idNum);
        }
      },
      { rootMargin: '-12% 0px -68% 0px', threshold: 0.01 },
    );

    AUDIT_CASES.forEach((c) => {
      const el = document.getElementById(`case-${c.id}`);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  // Синхронизируем состояние шторки с нативным HTML dialog
  useEffect(() => {
    const dialog = sheetRef.current;
    if (!dialog) return;
    if (isMobileNavOpen) {
      if (!dialog.open) dialog.showModal();
      document.body.style.overflow = 'hidden';
    } else {
      if (dialog.open) dialog.close();
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileNavOpen]);

  // Плавный переход к выбранному кейсу с подсветкой карточки
  const jumpToCase = (id: number) => {
    setIsMobileNavOpen(false);
    setActiveCaseId(id);
    setHighlightedId(id);
    requestAnimationFrame(() => {
      document.getElementById(`case-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    setTimeout(() => {
      setHighlightedId((curr) => (curr === id ? null : curr));
    }, 1600);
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

  const activeCase = AUDIT_CASES.find((c) => c.id === activeCaseId) ?? AUDIT_CASES[0];

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Видимая с первого экрана карточка навигации для телефона и планшета */}
      <button
        type="button"
        onClick={() => setIsMobileNavOpen(true)}
        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-[20px] border border-[var(--border-gold)] bg-[var(--bg-card)] px-4 py-3 text-left transition-all duration-150 hover:bg-[var(--bg-subtle)] active:scale-[0.98] xl:hidden"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-gold-bg)] text-[var(--accent-gold)]">
            <ListTree className="h-4.5 w-4.5" />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-bold uppercase tracking-wide text-[var(--accent-gold)]">
              Навигация ({AUDIT_CASES.length} кейсов)
            </div>
            <div className="truncate text-xs text-[var(--text-secondary)]">
              Сейчас: #{activeCase.id} {activeCase.shortNavTitle}
            </div>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]">
          <span>Открыть</span>
          <ChevronRight className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
        </span>
      </button>

      {/* Сетка: на телефоне 100% одна колонка, на широком ПК справа липкая навигация */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,700px)_280px] xl:justify-between">
        <div className="space-y-4 sm:space-y-5">
          {AUDIT_CASES.map((item) => {
            const sev = SEVERITY_STYLES[item.severity];
            const isCopied = copiedKey === `case-${item.id}`;
            const isHighlighted = highlightedId === item.id;

            return (
              <article
                key={item.id}
                id={`case-${item.id}`}
                className={`scroll-mt-4 overflow-hidden rounded-[22px] border border-[var(--border-hairline)] bg-[var(--bg-card)] transition-all hover:border-[var(--border-gold)] sm:scroll-mt-6 sm:rounded-[26px] ${
                  isHighlighted ? 'case-highlight' : ''
                }`}
              >
                {/* Шапка карточки: компактный ряд статусов, заголовок и кнопки постов под палец */}
                <div className="p-3.5 sm:p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex h-6.5 min-w-6.5 items-center justify-center rounded-full bg-[var(--accent-gold-bg)] px-2 text-xs font-bold text-[var(--accent-gold)]">
                        #{item.id}
                      </span>
                      <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${sev.badgeClass}`}>
                        {sev.label}
                      </span>
                      <span className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                        {AUDIT_CATEGORIES[item.category].shortLabel}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => void copyCase(item)}
                      className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-all duration-150 hover:border-[var(--border-gold)] active:scale-[0.96]"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#34C759]" />
                          <span className="text-[#34C759]">Скопировано</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                          <span>Копировать</span>
                        </>
                      )}
                    </button>
                  </div>

                  <h2 className="mt-3 text-[1.08rem] font-bold leading-[1.34] tracking-tight text-[var(--text-primary)] sm:text-[1.24rem]">
                    {item.title}
                  </h2>

                  {/* Прямые кликабельные ссылки на посты Telegram с удобной высотой под палец */}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {item.posts.map((post) => (
                      <a
                        key={post.id}
                        href={post.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 hover:opacity-85 active:scale-[0.97] ${
                          post.role === 'contradiction'
                            ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                            : 'border-sky-500/35 bg-sky-500/10 text-sky-700 dark:text-sky-400'
                        }`}
                      >
                        <span>{post.label}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>

                {/* Основное содержание кейса: вертикальный стек для комфортного чтения на телефоне */}
                <div className="space-y-3 border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)]/55 p-3 sm:space-y-4 sm:p-5">
                  <div className="space-y-3">
                    <div className="rounded-2xl border border-[var(--border-hairline)] border-l-[3px] border-l-red-500/75 bg-[var(--bg-card)] p-3.5 sm:p-4">
                      <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-red-700 dark:text-red-400 sm:text-xs">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        <span>Что заявляет канал</span>
                      </div>
                      <p className="reader-prose break-words text-[var(--text-secondary)]">
                        {item.channelClaim}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[var(--border-hairline)] border-l-[3px] border-l-emerald-500/75 bg-[var(--bg-card)] p-3.5 sm:p-4">
                      <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400 sm:text-xs">
                        <Scale className="h-3.5 w-3.5 shrink-0" />
                        <span>Двойной стандарт и фактчек</span>
                      </div>
                      <p className="reader-prose break-words text-[var(--text-primary)]">
                        {item.analysis}
                      </p>
                    </div>
                  </div>

                  {/* Блок оригинальных первоисточников */}
                  <div className="space-y-2.5 pt-0.5 sm:space-y-3">
                    <div className="flex items-center gap-1.5 px-0.5 text-[11px] font-bold uppercase tracking-wide text-[var(--accent-gold)] sm:text-xs">
                      <BookOpen className="h-3.5 w-3.5 shrink-0" />
                      <span>Оригинальный первоисточник и точный перевод</span>
                    </div>

                    {item.sources.map((src, idx) => {
                      const badge = src.badge ? SOURCE_BADGES[src.badge] : null;
                      const srcCopied = copiedKey === `src-${item.id}-${idx}`;
                      return (
                        <div
                          key={idx}
                          className="rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-arabic)] p-3.5 sm:rounded-3xl sm:p-5"
                        >
                          <div className="space-y-2.5 border-b border-[var(--border-gold)] pb-3">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-[0.94rem] font-bold leading-snug text-[var(--accent-gold)] sm:text-base">
                                  {src.title}
                                </h3>
                                {badge && (
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.className}`}
                                  >
                                    {src.badge === 'sahih' && <ShieldCheck className="h-3 w-3 shrink-0" />}
                                    <span>{badge.label}</span>
                                  </span>
                                )}
                              </div>
                              {src.note && (
                                <p className="text-xs leading-relaxed text-[var(--text-muted)]">{src.note}</p>
                              )}
                            </div>

                            {/* Кнопки действий под палец на мобильном экране */}
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => void copySource(item.id, idx, src)}
                                className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-all hover:border-[var(--border-gold)] active:scale-[0.97] sm:flex-none"
                              >
                                {srcCopied ? (
                                  <>
                                    <Check className="h-3.5 w-3.5 text-[#34C759]" />
                                    <span className="text-[#34C759]">Скопировано</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                                    <span>Цитата</span>
                                  </>
                                )}
                              </button>

                              {src.url && (
                                <a
                                  href={src.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--border-gold)] bg-[var(--accent-gold-bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-gold)] transition-all duration-150 hover:opacity-85 active:scale-[0.97] sm:flex-none"
                                >
                                  <span>Открыть оригинал</span>
                                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                                </a>
                              )}
                            </div>
                          </div>

                          <p className="arabic-text mt-3.5 break-words text-[var(--text-primary)]">
                            {src.arabic}
                          </p>

                          <p className="reader-prose mt-3 break-words border-t border-[var(--border-hairline)] pt-3 text-[var(--text-secondary)]">
                            <strong className="text-[var(--text-primary)]">Точный перевод: </strong>
                            {src.translation}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </article>
            );
          })}

          {/* Блок объективности: где у канала реальный спор мазхабов */}
          <section className="rounded-[22px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-3.5 sm:rounded-[26px] sm:p-5">
            <div className="flex items-start gap-2.5 sm:gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
                <Scale className="h-4.5 w-4.5" />
              </span>
              <div>
                <h2 className="text-[1rem] font-bold leading-snug tracking-tight sm:text-lg">
                  Честное примечание: где у канала НЕ подлог, а реальный спор мазхабов
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                  Для 100% объективности мы отделяем доказанные подлоги от вопросов фикха, где среди суннитских учёных исторически существовали разные мнения.
                </p>
              </div>
            </div>

            <div className="mt-3.5 grid grid-cols-1 gap-3 sm:mt-4 sm:grid-cols-2">
              {KHILAF_NOTES.map((note) => (
                <div
                  key={note.title}
                  className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">{note.title}</h3>
                    <a
                      href={note.postUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-sky-500/10 px-2.5 text-xs font-semibold text-sky-700 active:scale-[0.97] dark:text-sky-400"
                    >
                      <span>{note.postLabel}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">{note.summary}</p>
                  <a
                    href={note.sahihUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2.5 inline-flex min-h-[34px] items-center gap-1 text-xs font-semibold text-[var(--accent-gold)] hover:underline"
                  >
                    <span>Сверить (100% Сахих): {note.sahihRef}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Липкая боковая навигация по 18 кейсам на ПК */}
        <aside
          aria-label="Навигация по кейсам"
          className="sticky top-6 hidden max-h-[calc(100dvh-3rem)] overflow-y-auto rounded-[26px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4 xl:block"
        >
          <div className="mb-3 flex items-center gap-2 border-b border-[var(--border-hairline)] pb-2.5 text-xs font-bold uppercase tracking-wide text-[var(--accent-gold)]">
            <ListTree className="h-4 w-4 shrink-0" />
            <span>Навигация ({AUDIT_CASES.length} кейсов)</span>
          </div>
          <ol className="space-y-1">
            {AUDIT_CASES.map((c) => {
              const isCurrent = activeCaseId === c.id;
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => jumpToCase(c.id)}
                    className={`flex w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs transition-all ${
                      isCurrent
                        ? 'bg-[var(--accent-gold-bg)] font-semibold text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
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

      {/* Нижняя стеклянная плавающая панель для телефона: быстрая навигация и возврат наверх */}
      <div className="pointer-events-none fixed inset-x-0 bottom-[max(0.85rem,env(safe-area-inset-bottom))] z-30 flex items-center justify-center gap-2 px-3 xl:hidden">
        <button
          type="button"
          onClick={() => setIsMobileNavOpen(true)}
          className="ios-glass pointer-events-auto inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[var(--border-gold)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] shadow-lg transition-all duration-150 active:scale-[0.96]"
        >
          <ListTree className="h-4 w-4 text-[var(--accent-gold)]" />
          <span>Навигация</span>
          <span className="rounded-full bg-[var(--accent-gold-bg)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--accent-gold)]">
            #{activeCaseId}/{AUDIT_CASES.length}
          </span>
        </button>

        {showScrollTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Вернуться наверх"
            className="ios-glass pointer-events-auto flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border text-[var(--accent-gold)] shadow-lg transition-all duration-150 active:scale-[0.94]"
          >
            <ArrowUp className="h-4.5 w-4.5" />
          </button>
        )}
      </div>

      {/* Кнопка «Наверх» для ПК */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Вернуться наверх"
          className="ios-glass fixed right-6 bottom-6 z-30 hidden h-11 w-11 cursor-pointer items-center justify-center rounded-full border text-[var(--accent-gold)] shadow-lg transition-all duration-150 hover:scale-105 active:scale-[0.94] xl:flex"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}

      {/* Нативная выезжающая iOS шторка со списком всех 18 кейсов для телефона */}
      <dialog
        ref={sheetRef}
        aria-label="Навигация по 18 кейсам"
        onCancel={(e) => {
          e.preventDefault();
          setIsMobileNavOpen(false);
        }}
        onClick={(e) => {
          if (e.target === sheetRef.current) setIsMobileNavOpen(false);
        }}
        className="nav-sheet"
      >
        <div className="nav-sheet-panel mx-auto flex max-h-[82dvh] w-full max-w-[700px] flex-col rounded-t-[28px] border-t border-x border-[var(--border-hairline)] bg-[var(--bg-card)] pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl">
          {/* Верхний iOS хэндл шторки */}
          <div className="flex justify-center pt-2.5 pb-1">
            <span className="h-1 w-10 rounded-full bg-[var(--text-muted)]/35" />
          </div>

          <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-4 py-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--accent-gold)]">
              <ListTree className="h-4.5 w-4.5 shrink-0" />
              <span>Навигация ({AUDIT_CASES.length} кейсов)</span>
            </div>
            <button
              type="button"
              onClick={() => setIsMobileNavOpen(false)}
              aria-label="Закрыть навигацию"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition-all active:scale-[0.94]"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          <ol className="flex-1 space-y-1 overflow-y-auto overscroll-contain px-3 py-3">
            {AUDIT_CASES.map((c) => {
              const isCurrent = activeCaseId === c.id;
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => jumpToCase(c.id)}
                    className={`flex min-h-[44px] w-full cursor-pointer items-center gap-2.5 rounded-2xl px-3 py-2 text-left text-sm transition-all active:scale-[0.98] ${
                      isCurrent
                        ? 'border border-[var(--border-gold)] bg-[var(--accent-gold-bg)] font-semibold text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="inline-flex h-6.5 min-w-7 shrink-0 items-center justify-center rounded-full bg-[var(--bg-subtle)] px-2 font-mono text-xs font-bold text-[var(--accent-gold)]">
                      #{c.id}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{c.shortNavTitle}</span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </dialog>
    </div>
  );
}
