// Типы данных для аудита канала habibi_ummah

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
  shortNavTitle: string;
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
