'use client';

import { PostGrid, type MaterialCard } from './PostGrid';

// Temporary design examples. No article records, slugs, SEO or routes are created.
export const materialDesignExamples: MaterialCard[] = [
  { id: -301, slug: '', title: 'Как подготовиться к первой консультации с юристом', excerpt: 'Какие вопросы стоит записать заранее и как собрать информацию о своей ситуации для первого разговора.', cover_image: '/images/faq-consultation.webp', category_data: { id: -1, name: 'Консультация', slug: '' }, published_at: '2026-10-22T12:00:00Z', reading_time: 4 },
  { id: -302, slug: '', title: 'Документы для разбора долговой ситуации: с чего начать', excerpt: 'Как упорядочить договоры, письма и сведения об обязательствах перед встречей со специалистом.', cover_image: '/images/debt-consultation.webp', category_data: { id: -2, name: 'Документы', slug: '' }, published_at: '2026-10-15T12:00:00Z', reading_time: 6 },
  { id: -303, slug: '', title: 'О чём можно спросить ИИ-юриста', excerpt: 'Как сформулировать первый вопрос помощнику и какие обстоятельства затем обсудить со специалистом.', cover_image: '/images/ai-legal-assistant.webp', category_data: { id: -3, name: 'Вопросы и ответы', slug: '' }, published_at: '2026-10-08T12:00:00Z', reading_time: 3, is_news:true },
  { id: -304, slug: '', title: 'Как оставаться на связи с юристом во время работы', excerpt: 'О чём договориться в начале сотрудничества: контакты, вопросы и удобный порядок общения.', cover_image: '/images/oleg-consultation.webp', image_position: '50% 5%', category_data: { id: -4, name: 'Работа кабинета', slug: '' }, published_at: '2026-10-01T12:00:00Z', reading_time: 5 },
];

export function PostMockGrid() { return <PostGrid records={materialDesignExamples} demo />; }
