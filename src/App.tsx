import { useEffect, useState } from 'react';
import {
  ArrowUp,
  BookOpen,
  ExternalLink,
  Moon,
  Scale,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import { AuditSection } from './components/AuditSection';
import { CatalogSection } from './components/CatalogSection';
import { DisputeSection } from './components/DisputeSection';
import { QuickRebuttalDialog } from './components/QuickRebuttalDialog';

type MainPage = 'audit' | 'disputes' | 'catalog';
type FontScale = 'normal' | 'large' | 'xl';

const FONT_ORDER: FontScale[] = ['normal', 'large', 'xl'];

// Главный компонент веб-архива в стиле Apple Books / iOS HIG
export default function App() {
  const [activePage, setActivePage] = useState<MainPage>('audit');
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem('dalil-color-scheme');
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [fontScale, setFontScale] = useState<FontScale>(() => {
    try {
      const saved = localStorage.getItem('dalil-font-scale');
      return saved === 'large' || saved === 'xl' ? saved : 'normal';
    } catch {
      return 'normal';
    }
  });
  const [rebuttalsOpen, setRebuttalsOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Синхронизация темы
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (meta) meta.content = theme;
    try {
      localStorage.setItem('dalil-color-scheme', theme);
    } catch {
      // Игнорируем ограничения хранилища
    }
  }, [theme]);

  // Синхронизация размера шрифта чтения (как в Apple Books)
  useEffect(() => {
    document.documentElement.dataset.fontSize = fontScale;
    try {
      localStorage.setItem('dalil-font-scale', fontScale);
    } catch {
      // Игнорируем ограничения хранилища
    }
  }, [fontScale]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'dalil-color-scheme' && (e.newValue === 'light' || e.newValue === 'dark')) {
        setTheme(e.newValue);
      }
    };
    const onScroll = () => setShowScrollTop(window.scrollY > 480);
    window.addEventListener('storage', onStorage);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const stepFontScale = (delta: -1 | 1) => {
    setFontScale((curr) => {
      const nextIdx = Math.min(FONT_ORDER.length - 1, Math.max(0, FONT_ORDER.indexOf(curr) + delta));
      return FONT_ORDER[nextIdx];
    });
  };

  const handleNavChange = (page: MainPage) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="hero-glow min-h-dvh pb-24 md:pb-16">
      {/* Закреплённый стеклянный хедер в стиле iOS */}
      <header className="ios-glass sticky top-0 z-30 border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Логотип */}
          <button
            type="button"
            onClick={() => handleNavChange('audit')}
            className="flex shrink-0 cursor-pointer items-center gap-2.5 text-left transition-opacity hover:opacity-85"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl border border-[var(--border-gold)] bg-[var(--accent-gold-bg)] text-[var(--accent-gold)]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <div className="text-sm font-bold tracking-tight sm:text-base">Далиль Архив</div>
              <div className="text-[11px] text-[var(--text-muted)]">Только 100% Сахих</div>
            </div>
          </button>

          {/* Сегментный переключатель разделов (Desktop) */}
          <nav
            aria-label="Основная навигация"
            className="hidden items-center gap-1 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1 md:flex"
          >
            {(
              [
                ['audit', 'Аудит канала', ShieldCheck],
                ['disputes', 'Диспуты (5 ч)', Scale],
                ['catalog', 'Каталог (100% Сахих)', BookOpen],
              ] as const
            ).map(([key, label, Icon]) => {
              const active = activePage === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleNavChange(key)}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 active:scale-[0.97] ${
                    active
                      ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-[var(--accent-gold)]' : ''}`} />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Правый блок: размер шрифта (A- / A+), Топ-5 и тема */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Контрол комфортного размера текста */}
            <div
              className="inline-flex items-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5"
              role="group"
              aria-label="Размер шрифта"
            >
              <button
                type="button"
                onClick={() => stepFontScale(-1)}
                disabled={fontScale === 'normal'}
                aria-label="Уменьшить шрифт"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-xs font-bold text-[var(--text-primary)] transition-opacity hover:bg-[var(--bg-card)] disabled:cursor-default disabled:opacity-35"
              >
                A-
              </button>
              <button
                type="button"
                onClick={() => stepFontScale(1)}
                disabled={fontScale === 'xl'}
                aria-label="Увеличить шрифт"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-xs font-bold text-[var(--text-primary)] transition-opacity hover:bg-[var(--bg-card)] disabled:cursor-default disabled:opacity-35"
              >
                A+
              </button>
            </div>

            <button
              type="button"
              onClick={() => setRebuttalsOpen(true)}
              className="hidden cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-gold)] bg-[var(--accent-gold-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-gold)] transition-all duration-150 hover:opacity-85 active:scale-[0.96] sm:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Топ-5</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Переключить на светлую тему' : 'Переключить на тёмную тему'}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] transition-all duration-150 hover:border-[var(--border-gold)] active:scale-[0.95]"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-[var(--accent-gold)]" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--text-primary)]" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Основной контейнер с Apple Large Title шапкой */}
      <main className="mx-auto max-w-6xl px-4 pt-7 sm:px-6 sm:pt-10">
        <div className="mb-7 sm:mb-9">
          {/* Общая плашка гарантии достоверности источников */}
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Только 100% достоверные источники: Коран, Бухари и Муслим</span>
            </span>

            {activePage === 'audit' && (
              <a
                href="https://t.me/habibi_ummah"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border-gold)] bg-[var(--accent-gold-bg)] px-3 py-1 text-xs font-semibold text-[var(--accent-gold)] transition-opacity hover:opacity-85"
              >
                <span>Канал @habibi_ummah</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>

          {activePage === 'audit' && (
            <>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Аудит канала habibi_ummah
              </h1>
              <p className="reader-prose mt-2.5 max-w-[72ch] text-[var(--text-secondary)]">
                18 документально подтверждённых случаев двойных стандартов, искажённых переводов, подлогов ссылок и прямых противоречий Корану, «Сахиху аль-Бухари» и «Сахиху Муслима». Каждый пункт содержит кликабельные посты канала, арабский оригинал и точный перевод.
              </p>
            </>
          )}

          {activePage === 'disputes' && (
            <>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Саляфия и Ашариты: разбор 8 споров
              </h1>
              <p className="reader-prose mt-2.5 max-w-[72ch] text-[var(--text-secondary)]">
                Хронологическая карта обоих роликов с прямыми таймкодами YouTube, честный трёхсторонний разбор каждого спора, проверка 10 ключевых цитат и словарь терминов.
              </p>
            </>
          )}

          {activePage === 'catalog' && (
            <>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Каталог 100% достоверных источников
              </h1>
              <p className="reader-prose mt-2.5 max-w-[72ch] text-[var(--text-secondary)]">
                Отобранная база аятов Корана и 20 стопроцентно достоверных хадисов из «Сахиха аль-Бухари» и «Сахиха Муслима» с арабскими оригиналами, переводами и прямыми ссылками на Quran.com и Sunnah.com.
              </p>
            </>
          )}
        </div>

        {/* Содержимое активного раздела */}
        {activePage === 'audit' && <AuditSection onOpenRebuttals={() => setRebuttalsOpen(true)} />}
        {activePage === 'disputes' && <DisputeSection />}
        {activePage === 'catalog' && <CatalogSection />}
      </main>

      {/* Плавающая стеклянная кнопка «Наверх» */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Вернуться наверх"
          className="ios-glass fixed right-4 bottom-20 z-30 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border text-[var(--accent-gold)] shadow-lg transition-all duration-150 hover:scale-105 active:scale-[0.94] md:right-6 md:bottom-6"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}

      {/* Нижняя мобильная панель навигации в стиле iOS Tab Bar */}
      <nav
        aria-label="Мобильная навигация"
        className="ios-glass fixed right-0 bottom-0 left-0 z-30 border-t px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-3 gap-1">
          {(
            [
              ['audit', 'Аудит', ShieldCheck],
              ['disputes', 'Диспуты', Scale],
              ['catalog', '100% Сахих', BookOpen],
            ] as const
          ).map(([key, label, Icon]) => {
            const active = activePage === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleNavChange(key)}
                aria-current={active ? 'page' : undefined}
                className={`flex cursor-pointer flex-col items-center gap-1 rounded-2xl py-1.5 text-[11px] font-semibold transition-all active:scale-[0.95] ${
                  active ? 'text-[var(--accent-gold)]' : 'text-[var(--text-muted)]'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Нативный диалог шпаргалки Топ-5 */}
      <QuickRebuttalDialog open={rebuttalsOpen} onClose={() => setRebuttalsOpen(false)} />
    </div>
  );
}
