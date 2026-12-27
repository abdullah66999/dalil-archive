import { useEffect, useState } from 'react';
import { ArrowUp, ExternalLink, ShieldCheck } from 'lucide-react';
import { AuditSection } from './components/AuditSection';

// Чистая одностраничная структура с упором на комфортное чтение с телефона и ПК
export default function App() {
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Показываем кнопку быстрого возврата наверх при прокрутке
  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="hero-glow min-h-dvh overflow-x-clip pb-[calc(3.5rem+env(safe-area-inset-bottom))]">
      <main className="mx-auto max-w-6xl px-3.5 pt-[calc(1.5rem+env(safe-area-inset-top))] sm:px-6 sm:pt-12">
        <header className="mb-6 sm:mb-9">
          {/* Верхние бейджи достоверности и прямая ссылка на проверяемый канал */}
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 sm:text-xs">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span>Только 100% достоверные источники: Коран, Бухари и Муслим</span>
            </span>

            <a
              href="https://t.me/habibi_ummah"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[30px] items-center gap-1 rounded-full border border-[var(--border-gold)] bg-[var(--accent-gold-bg)] px-3 py-1 text-[11px] font-semibold text-[var(--accent-gold)] transition-all active:scale-[0.97] sm:text-xs"
            >
              <span>Канал @habibi_ummah</span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
          </div>

          <h1 className="text-[1.75rem] font-bold leading-tight tracking-tight sm:text-4xl">
            Аудит канала habibi_ummah
          </h1>
          <p className="reader-prose mt-2.5 max-w-[72ch] text-[var(--text-secondary)]">
            18 документально подтверждённых случаев двойных стандартов, искажённых переводов, подлогов ссылок и прямых противоречий Корану, «Сахиху аль-Бухари» и «Сахиху Муслима». Каждый пункт содержит кликабельные посты канала, арабский оригинал и точный перевод.
          </p>
        </header>

        <AuditSection />
      </main>

      {/* Плавающая стеклянная кнопка «Наверх» с учётом безопасной зоны телефона */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Вернуться наверх"
          className="ios-glass fixed right-3.5 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-30 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border text-[var(--accent-gold)] shadow-lg transition-all duration-150 hover:scale-105 active:scale-[0.94] sm:right-6"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
