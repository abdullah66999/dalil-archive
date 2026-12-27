import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Sparkles, X } from 'lucide-react';
import { QUICK_REBUTTALS } from '../data/auditData';

interface QuickRebuttalDialogProps {
  open: boolean;
  onClose: () => void;
}

// Нативный модальный диалог со шпаргалкой из 5 главных аргументов (Modern Web Guidance: <dialog> + showModal)
export function QuickRebuttalDialog({ open, onClose }: QuickRebuttalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Синхронизируем открытие и закрытие нативного <dialog> через showModal()
  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  // Fallback для Safari (где closedby="any" пока не поддерживается): закрытие по клику вне границ
  useEffect(() => {
    const el = dialogRef.current;
    if (!el || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        el.close();
      }
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerup', onUp);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointerup', onUp);
    };
  }, []);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
    } catch {
      // Резервный способ, если Clipboard API недоступен
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
    }
  };

  const handleCopyAll = () => {
    const combined = QUICK_REBUTTALS.map((r) => `${r.title}\n${r.copyText}`).join('\n\n');
    void handleCopy('all', combined);
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="rebuttal-dialog-title"
      onClose={onClose}
      className="ios-dialog overflow-hidden"
    >
      {open && (
        <div className="flex max-h-[88dvh] flex-col overflow-hidden">
        {/* Шапка диалога с кнопкой закрытия */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[var(--accent-gold-bg)] text-[var(--accent-gold)]">
              <Sparkles className="h-4.5 w-4.5" />
            </span>
            <div>
              <h1 id="rebuttal-dialog-title" className="text-lg font-semibold tracking-tight">
                Шпаргалка: Топ-5 аргументов со ссылками
              </h1>
              <p className="text-xs text-[var(--text-secondary)]">
                Готовые выжимки с прямыми ссылками на посты канала для быстрой отправки
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть шпаргалку"
            autoFocus
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition-all duration-150 hover:text-[var(--text-primary)] active:scale-[0.95]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Список из 5 готовых аргументов */}
        <div className="space-y-3 overflow-y-auto p-5 sm:p-6">
          {QUICK_REBUTTALS.map((item) => {
            const isCopied = copiedId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4"
              >
                <div className="mb-2 flex items-start justify-between gap-3">
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">{item.title}</h2>
                  <button
                    type="button"
                    onClick={() => void handleCopy(item.id, item.copyText)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] transition-all duration-150 hover:border-[var(--border-gold)] active:scale-[0.96]"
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
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{item.copyText}</p>
              </div>
            );
          })}
        </div>

        {/* Нижняя панель с копированием всех 5 пунктов разом */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-5 py-3.5 sm:px-6">
          <span className="text-xs text-[var(--text-muted)]">
            Все ссылки ведут напрямую на оригинальные посты канала habibi_ummah
          </span>
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--accent-gold)] px-4 py-2 text-xs font-semibold text-[#111318] transition-all duration-150 hover:opacity-90 active:scale-[0.97]"
          >
            {copiedId === 'all' ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Вся шпаргалка скопирована!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Скопировать все 5 пунктов</span>
              </>
            )}
          </button>
        </div>
      </div>
      )}
    </dialog>
  );
}
