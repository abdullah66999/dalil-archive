import { useEffect, useState } from 'react';
import { ArrowUp, ExternalLink, ShieldCheck } from 'lucide-react';
import { AuditSection } from './components/AuditSection';
import { QuickRebuttalDialog } from './components/QuickRebuttalDialog';

// Минималистичная одностраничная структура: только аудит канала habibi_ummah
export default function App() {
  const [rebuttalsOpen, setRebuttalsOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Показываем кнопку быстрого возврата наверх при прокрутке страницы
  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 480);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="hero-glow min-h-dvh pb-16">
      <main className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-12">
        <div className="mb-7 sm:mb-9">
          {/* Верхние бейджи достоверности и прямая ссылка на проверяемый канал */}
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Только 100% достоверные источники: Коран, Бухари и Муслим</span>
            </span>

            <a
              href="https://t.me/habibi_ummah"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border-gold)] bg-[var(--accent-gold-bg)] px-3 py-1 text-xs font-semibold text-[var(--accent-gold)] transition-opacity hover:opacity-85"
            >
              <span>Канал @habibi_ummah</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Аудит канала habibi_ummah
          </h1>
          <p className="reader-prose mt-2.5 max-w-[72ch] text-[var(--text-secondary)]">
            18 документально подтверждённых случаев двойных стандартов, искажённых переводов, подлогов ссылок и прямых противоречий Корану, «Сахиху аль-Бухари» и «Сахиху Муслима». Каждый пункт содержит кликабельные посты канала, арабский оригинал и точный перевод.
          </p>
        </div>

        <AuditSection onOpenRebuttals={() => setRebuttalsOpen(true)} />
      </main>

      {/* Плавающая стеклянная кнопка «Наверх» */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Вернуться наверх"
          className="ios-glass fixed right-4 bottom-6 z-30 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border text-[var(--accent-gold)] shadow-lg transition-all duration-150 hover:scale-105 active:scale-[0.94] sm:right-6"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}

      {/* Нативный диалог шпаргалки Топ-5 */}
      <QuickRebuttalDialog open={rebuttalsOpen} onClose={() => setRebuttalsOpen(false)} />
    </div>
  );
}
