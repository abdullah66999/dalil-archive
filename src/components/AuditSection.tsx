import { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  Scale,
  ShieldCheck,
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
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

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
    <div className="space-y-4 sm:space-y-5">
      {/* Единая вертикальная лента всех 18 кейсов, идеально адаптированная под экран телефона */}
      <div className="space-y-4 sm:space-y-5">
        {AUDIT_CASES.map((item) => {
          const sev = SEVERITY_STYLES[item.severity];
          const isCopied = copiedKey === `case-${item.id}`;

          return (
            <article
              key={item.id}
              id={`case-${item.id}`}
              className="overflow-hidden rounded-[22px] border border-[var(--border-hairline)] bg-[var(--bg-card)] transition-colors hover:border-[var(--border-gold)] sm:rounded-[26px]"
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

                {/* Прямые кликабельные ссылки на посты Telegram с удобной высотой под большой палец */}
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

              {/* Основное содержание кейса: вертикальный стек для максимально комфортного чтения на телефоне */}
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

                          {/* Кнопки действий растягиваются под палец на мобильном экране */}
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
      </div>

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
  );
}
