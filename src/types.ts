// Общие типы данных для всего сайта «Далиль Архив»

export type AuditCategory =
  | 'sahih-conflict'      // Прямое противоречие Корану и Сахихам
  | 'translation-twist'   // Искажение переводов аятов и хадисов
  | 'double-standard'     // Внутренние двойные стандарты канала
  | 'quote-manipulation'  // Подлоги оценок мухаддисов и цитат
  | 'reference-errors';   // Грубые ошибки ссылок, имён и арабского текста

export interface TelegramPostRef {
  id: number;
  label: string;
  url: string;
  role?: 'claim' | 'contradiction';
}

export interface PrimarySourceQuote {
  title: string;
  url?: string;
  arabic: string;
  translation: string;
  badge?: 'quran' | 'sahih' | 'classical';
  note?: string;
}

export interface AuditCase {
  id: number;
  shortNavTitle: string;  // Короткое название для быстрого оглавления
  category: AuditCategory;
  severity: 'critical' | 'high' | 'medium';
  title: string;
  shortSummary: string;
  posts: TelegramPostRef[];
  channelClaim: string;
  analysis: string;
  sources: PrimarySourceQuote[];
  tags: string[];
}

export interface KhilafNote {
  title: string;
  postUrl: string;
  postLabel: string;
  summary: string;
  sahihRef: string;
  sahihUrl: string;
}

export interface DisputeDebate {
  id: number;
  title: string;
  videoLabel: string;
  timestamp: string;
  youtubeUrl: string;
  salafiView: string;
  hostChallenge: string;
  ashariReply: string;
  verdict: string;
}

export interface FactcheckRow {
  source: string;
  citedBy: string;
  verdictType: 'confirmed' | 'nuance' | 'context' | 'disputed' | 'weak';
  verdictLabel: string;
  explanation: string;
}

export interface GlossaryItem {
  term: string;
  arabic: string;
  definition: string;
}

export interface VideoTimelineItem {
  videoPart: 1 | 2;
  timestamp: string;
  youtubeUrl: string;
  topic: string;
  summary: string;
}

export interface QuranCatalogItem {
  ref: string;
  suraName: string;
  quote: string;
  arabic: string;
  videoRef: string;
  purpose: string;
  url: string;
}

// В каталоге хадисов допускаются ИСКЛЮЧИТЕЛЬНО 100% Сахих хадисы из Бухари и Муслима
export interface HadithCatalogItem {
  id: number;
  title: string;
  collection: string;
  collectionType: 'both' | 'bukhari' | 'muslim';
  arabic: string;
  translation: string;
  url: string;
  videoRef: string;
  gradeLabel: string;
}

export interface ScholarCatalogItem {
  name: string;
  deathYear: string;
  group: 'salaf' | 'ashari';
  book: string;
  summary: string;
  videoRef: string;
  status: 'confirmed' | 'nuance' | 'disputed';
  statusLabel: string;
}
