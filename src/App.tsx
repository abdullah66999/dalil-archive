import { ShieldCheck } from 'lucide-react';
import { AuditSection } from './components/AuditSection';

// Чистая страница аудита с адаптацией 100% под телефон и удобной навигацией на всех экранах
export default function App() {
  return (
    <div className="hero-glow min-h-dvh overflow-x-clip pb-[calc(5.25rem+env(safe-area-inset-bottom))] xl:pb-16">
      <main className="mx-auto w-full max-w-[700px] px-3 pt-[calc(1.25rem+env(safe-area-inset-top))] sm:px-5 sm:pt-10 xl:max-w-[1040px]">
        <header className="mb-5 max-w-[700px] sm:mb-7">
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
    </div>
  );
}
