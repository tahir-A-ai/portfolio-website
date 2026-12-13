export type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type PostSummary = {
  slug: string;
  title: string;
  excerpt: string;
  is_research_note: boolean;
  cover_image: string | null;
  cover_alt: string;
  published_at: string;
  reading_time: number;
};

export type PostDetail = PostSummary & {
  body: string;
  updated_at: string;
  previous: { slug: string; title: string } | null;
  next: { slug: string; title: string } | null;
};

export type ProjectIllustration = "grid" | "graph" | "route" | "radar" | "wave" | "frames" | "code" | "board";

export type Project = {
  slug: string;
  title: string;
  category: string;
  context: string;
  card_summary: string;
  summary: string;
  highlights: string[];
  metrics: { value: string; label: string }[];
  tech_stack: string[];
  repo_url: string;
  /** Screen recording on Cloudinary (or local media in development); null when the project has none. */
  demo_video: string | null;
  is_internal: boolean;
  illustration: ProjectIllustration;
  is_featured: boolean;
};

export type ContactTopic = "project" | "research" | "other";

export type ContactPayload = {
  topic: ContactTopic;
  name: string;
  email: string;
  message: string;
  website: string; // honeypot, always empty for people
};

export type FieldErrors = Partial<Record<"name" | "email" | "message" | "non_field_errors" | "detail", string[] | string>>;
