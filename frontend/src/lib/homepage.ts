import type { BlogPost, Case, FAQ, Review, SiteSettings } from './api';

export interface ImageData { image: string; image_alt: string; image_position: string; image_mobile?: string }
export interface HomeAction { label: string; action: '' | 'lead' | 'quiz' | 'chat' | 'phone' | 'max' | 'email' | 'link'; href: string }
export interface HomeItem extends ImageData { title: string; text: string; details: string; icon: string; duration_label: string }
export interface HomeSection extends ImageData {
  key: string; kind: string; title: string; subtitle: string; body: string; footnote: string;
  side_title: string; side_text: string; cta: HomeAction; secondary: HomeAction; items: HomeItem[];
  records?: (BlogPost | Case | FAQ | Review)[];
}
export interface TeamMember extends ImageData {
  id: number; name: string; role: string; description: string; experience_text: string; education: string;
  specialization_one: string; specialization_two: string; is_demo: boolean; button_label: string;
}
export interface QuizQuestion { key: string; title: string; hint: string; multiple: boolean; options: { code: string; label: string; exclusive: boolean }[] }
export type QuizAnswers = Record<string, string | string[]>;
export interface QuizResult { code: string; title: string; text: string; note: string; version: number | 'draft';
  summary: { key: string; question: string; answer: string }[]; answers: QuizAnswers;
  pricing?: { amount_rub: number | null; minimum: boolean } | null }
export interface HomeData {
  version: number | 'draft'; sections: HomeSection[]; team: TeamMember[]; questions: QuizQuestion[];
  texts: Record<string, string>; navigation: { group: string; label: string; href: string }[];
  settings: Partial<SiteSettings>;
}
