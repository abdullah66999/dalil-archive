import { useEffect, useState } from 'react';
import { ArrowUp, ShieldCheck } from 'lucide-react';
import { AuditSection } from './components/AuditSection';

// Одноколоночный формат, на 100% заточенный под комфортное чтение с телефона
export default function App() {
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Показываем компактную кнопку возврата наверх после прокрутки
  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 480);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="hero-glow min-h-dvh overflow-x-clip pb-[calc(4rem+env(safe-area-inset-bottom))]">
      <main className="mx-auto w-full max-w-[700px] px-3 pt-[calc(1.25rem+env(safe-area-inset-top))] sm:px-5 sm:pt-10">
        <header className="mb-5 sm:mb-7">
          {/* Бейдж 100% достоверности первоисточников */}
          <div className="mb-3">
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold leading-snug text-emerald-700 dark:text-emerald-400 sm:text-xs">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span>Только 100% достоверные источники: Коран, Бухари и Муслим</span>
            </span>
          </div>

          <h1 className="text-[1.6rem] font-bold leading-[1.18] tracking-tight sm:text-[2.15rem]">
            Аудит канала habibi_ummah
          </h1>
          <p className="reader-prose mt-2.5 text-[var(--text-secondary)]">
            18 документально подтверждённых случаев двойных стандартов, искажённых переводов, подлогов ссылок и прямых противоречий Корану, «Сахиху аль-Бухари» и «Сахиху Муслима». Каждый пункт содержит кликабельные посты канала, арабский оригинал и точный перевод.
          </p>
        </header>

        <AuditSection />
      </main>

      {/* Компактная полупрозрачная кнопка возврата наверх с учётом безопасной зоны экрана */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Вернуться наверх"
          className="ios-glass fixed right-3 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border text-[var(--accent-gold)] opacity-85 shadow-lg transition-all duration-150 hover:opacity-100 active:scale-[0.94] sm:right-5 sm:h-11 sm:w-11"
        >
          <ArrowUp className="h-4.5 w-4.5" />
        </button>
      )}
    </div>
  );
}
