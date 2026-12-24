/**
 * API Client for Правовой Пилигрим backend.
 * Browser hits Django directly on localhost:8001 (CORS enabled).
 */

import type { SEOFields } from "@/lib/seo";

const API_BASE =
  typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:8001/api/v1"
    : "/api/v1";

/**
 * Base URL for Django-served media files (uploaded images).
 * Mirrors API_BASE host but without the /api/v1 suffix.
 */
const MEDIA_BASE =
  typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:8001"
    : "";

/**
 * Convert a backend image path/URL into a usable absolute URL.
 * Returns null for empty values so callers can fall back to a placeholder.
 *
 * On production we return an absolute URL based on the current origin so
 * next/image treats it as a remote image (matched by remotePatterns) and the
 * optimizer fetches it via nginx → Django.
 */
export function mediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;

  // DRF returns absolute URLs built from the request host. For SSR the request
  // host is the internal `backend:8000`, which the browser can't reach. Reduce
  // any absolute URL that points at /media/ (or /static/) to a root-relative
  // path so the browser resolves it against the public origin via nginx.
  if (path.startsWith("http://") || path.startsWith("https://")) {
    const mediaIdx = path.indexOf("/media/");
    if (mediaIdx !== -1) {
      const rel = path.slice(mediaIdx);
      return MEDIA_BASE ? `${MEDIA_BASE}${rel}` : rel;
    }
    // Some other absolute URL (e.g. external) — leave as-is
    return path;
  }

  const normalized = path.startsWith("/") ? path : `/${path}`;

  if (MEDIA_BASE && (normalized.startsWith('/media/') || normalized.startsWith('/static/'))) {
    // Local dev: http://localhost:8001/media/...
    return `${MEDIA_BASE}${normalized}`;
  }

  // Production: root-relative path. The browser resolves it against the
  // current origin, and nginx routes /media/ to the backend.
  return normalized;
}

// ─── Types ───────────────────────────────────────────────────────────────────

export interface SiteSettings {
  new_year_decor?: boolean;
  site_name: string;
  phone: string;
  email: string;
  address: string;
  working_hours: string;
  company_details: string;
  subtitle: string;
  logo: string | null;
  max_url: string;
  map_constructor_id: string;
  route_url: string;
  yandex_reviews_url: string;
  twogis_reviews_url: string;
  telegram: string;
  whatsapp: string;
  yandex_metrika_id: string;
  google_analytics_id: string;
}

export interface CatalogItem {
  id: number;
  kind: 'card' | 'line' | 'note';
  title: string;
  description: string;
  image: string | null;
  default_image: string;
}

export interface Service extends SEOFields {
  keep_catalog?: boolean;
  catalog_items?: CatalogItem[];
  id: number;
  title: string;
  slug: string;
  h1: string;
  short_description: string;
  content: string;
  icon: string | null;
  cover_image: string | null;
  is_featured: boolean;
  seo_title: string;
  seo_description: string;
  canonical_url: string;
  og_title: string;
  og_description: string;
  og_image: string | null;
  schema_type: string;
}

export interface BlogPost extends SEOFields {
  id: number;
  title: string;
  slug: string;
  h1: string;
  excerpt: string;
  content: string;
  category: number | null;
  category_data: { id: number; name: string; slug: string } | null;
  tags: string;
  author: string;
  cover_image: string | null;
  is_news: boolean;
  is_expert_article: boolean;
  is_featured: boolean;
  reading_time: number;
  published_at: string;
  seo_title: string;
  seo_description: string;
}

export interface BlogCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
}

export interface Case extends SEOFields {
  id: number;
  title: string;
  slug: string;
  debt_amount: string;
  case_duration: string;
  card_title?: string;
  card_summary?: string;
  card_result?: string;
  client_problem: string;
  what_was_done: string;
  result: string;
  lawyer_comment: string;
  disclaimer: string;
  cover_image: string | null;
  seo_title: string;
  seo_description: string;
}

export interface Review {
  id: number;
  author_name: string;
  rating: number;
  text: string;
  source: string;
  source_url: string;
  is_published: boolean;
  created_at: string;
}

export interface FAQ {
  id: number;
  question: string;
  answer: string;
  category: string;
  sort_order: number;
}

export interface Page extends SEOFields {
  id: number;
  title: string;
  slug: string;
  h1: string;
  content: string;
  seo_title: string;
  seo_description: string;
}

export interface LeadData {
  name?: string;
  phone: string;
  email?: string;
  message?: string;
  debt_amount?: string;
  contact_method?: 'phone' | 'max';
  max_contact?: string;
  preferred_lawyer?: number;
  quiz_answers?: Record<string, string | string[]>;
  quiz_rules_version?: number;
  request_id?: string;
  source_page?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  consent_accepted: boolean;
  website?: string; // honeypot
  _ts?: number; // timestamp trap
  _hid?: string; // behavioral trap
}

export interface ChatResponse {
  reply: string;
  disclaimer: string;
  is_fallback: boolean;
}

// ─── Fetch Utility ───────────────────────────────────────────────────────────

class APIError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

let csrfToken: string | null = null;

async function fetchAPI<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  // Add CSRF token for mutating requests
  if (
    options.method &&
    ["POST", "PUT", "PATCH", "DELETE"].includes(options.method)
  ) {
    if (csrfToken) {
      headers["X-CSRFToken"] = csrfToken;
    }
  }

  let res: Response;
  try {
    res = await fetch(url, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch (err) {
    // Network error (CORS, offline, etc.)
    throw new APIError(`Network error: ${err}`, 0, { detail: String(err) });
  }

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new APIError(
      `API Error: ${res.status} ${res.statusText}`,
      res.status,
      data,
    );
  }

  return res.json();
}

// ─── CSRF ────────────────────────────────────────────────────────────────────

export async function getCSRFToken(): Promise<string> {
  const data = await fetchAPI<{ csrfToken: string }>("/csrf/");
  csrfToken = data.csrfToken;
  return csrfToken;
}

// ─── Read Endpoints ──────────────────────────────────────────────────────────

export async function getSiteSettings(): Promise<SiteSettings> {
  return fetchAPI<SiteSettings>("/site-settings/");
}

export async function getServices(): Promise<Service[]> {
  return fetchAPI<Service[]>("/services/");
}

export async function getServiceBySlug(slug: string): Promise<Service> {
  return fetchAPI<Service>(`/services/${slug}/`);
}

export async function getBlogPosts(params?: string): Promise<BlogPost[]> {
  const query = params ? `?${params}` : "";
  return fetchAPI<BlogPost[]>(`/blog/posts/${query}`);
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost> {
  return fetchAPI<BlogPost>(`/blog/posts/${slug}/`);
}

export async function getBlogCategories(): Promise<BlogCategory[]> {
  return fetchAPI<BlogCategory[]>("/blog/categories/");
}

export async function getCases(): Promise<Case[]> {
  return fetchAPI<Case[]>("/cases/");
}

export async function getCaseBySlug(slug: string): Promise<Case> {
  return fetchAPI<Case>(`/cases/${slug}/`);
}

export async function getReviews(): Promise<Review[]> {
  return fetchAPI<Review[]>("/reviews/");
}

export async function getFAQ(): Promise<FAQ[]> {
  return fetchAPI<FAQ[]>("/faq/");
}

export async function getPages(): Promise<Page[]> {
  return fetchAPI<Page[]>("/pages/");
}

export async function getPageBySlug(slug: string): Promise<Page> {
  return fetchAPI<Page>(`/pages/${slug}/`);
}

// ─── Write Endpoints ─────────────────────────────────────────────────────────

export async function submitLead(data: LeadData): Promise<unknown> {
  if (!csrfToken) await getCSRFToken();
  return fetchAPI("/leads/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function submitQuizLead(data: LeadData): Promise<unknown> {
  if (!csrfToken) await getCSRFToken();
  return fetchAPI("/leads/quiz/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function submitCallback(data: LeadData): Promise<unknown> {
  if (!csrfToken) await getCSRFToken();
  return fetchAPI("/leads/callback/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function sendChatMessage(
  message: string,
  quizContext?: Record<string, string>,
): Promise<ChatResponse> {
  if (!csrfToken) await getCSRFToken();
  return fetchAPI<ChatResponse>("/chat/", {
    method: "POST",
    body: JSON.stringify({ message, quiz_context: quizContext || null }),
  });
}

/**
 * Stream chat response via SSE.
 * Calls onChunk for each text chunk, onDone when stream ends.
 */
export async function streamChatMessage(
  message: string,
  quizContext: Record<string, string> | undefined,
  onChunk: (chunk: string) => void,
  onDone: () => void,
  onError: (err: Error) => void,
): Promise<void> {
  try {
    // Ensure CSRF token is available before the streaming request
    if (!csrfToken) await getCSRFToken();

    const res = await fetch(`${API_BASE}/chat/stream/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(csrfToken ? { "X-CSRFToken": csrfToken } : {}),
      },
      credentials: "include",
      body: JSON.stringify({ message, quiz_context: quizContext || null }),
    });

    if (!res.ok || !res.body) {
      throw new Error(`Stream failed: ${res.status}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // Parse SSE events: each event is "data: ...\n\n"
      const events = buffer.split("\n\n");
      buffer = events.pop() || ""; // Keep incomplete event in buffer

      for (const event of events) {
        if (!event.startsWith("data: ")) continue;
        const data = event.slice(6); // Remove "data: " prefix
        if (data === "[DONE]") {
          onDone();
          return;
        }
        // Parse JSON-encoded chunk to handle newlines/special chars
        try {
          const chunk = JSON.parse(data);
          onChunk(chunk);
        } catch {
          // Fallback to raw data if not JSON
          onChunk(data);
        }
      }
    }
    onDone();
  } catch (err) {
    onError(err instanceof Error ? err : new Error(String(err)));
  }
}

export async function resetChat(): Promise<void> {
  if (!csrfToken) await getCSRFToken();
  await fetchAPI("/chat/reset/", { method: "POST", body: "{}" });
}

export async function getQuizResult(answers: Record<string, string | string[]>, previewToken?: string): Promise<import('./homepage').QuizResult> {
  if (!csrfToken) await getCSRFToken();
  return fetchAPI(`/homepage/quiz-result/${previewToken ? `?token=${encodeURIComponent(previewToken)}` : ''}`, { method: 'POST', body: JSON.stringify({ answers }) });
}
