export type Outcome = { label: string; value: string };

export type Project = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  year: number | null;
  cover_url: string | null;
  body: string;
  outcomes: Outcome[];
  featured: boolean;
  published: boolean;
  sort_order: number;
  created_at: string;
};

export type GalleryItem = {
  id: string;
  image_url: string;
  caption: string | null;
  category: string;
  published: boolean;
  sort_order: number;
  created_at: string;
};

export type Speaking = {
  id: string;
  title: string;
  event_name: string;
  location: string | null;
  event_date: string | null;
  link: string | null;
  image_url: string | null;
  published: boolean;
};

export type SiteEvent = {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  event_date: string;
  link: string | null;
  image_url: string | null;
  published: boolean;
};

export type Review = {
  id: string;
  quote: string;
  author: string;
  role: string | null;
  published: boolean;
  sort_order: number;
};

export type Stat = {
  id: string;
  label: string;
  value: string;
  published: boolean;
  sort_order: number;
};

export type Recognition = {
  id: string;
  title: string;
  source: string;
  kind: "award" | "press" | "publication";
  link: string | null;
  year: number | null;
  published: boolean;
};

export type SiteDocument = {
  id: string;
  title: string;
  description: string | null;
  file_url: string;
  published: boolean;
  sort_order: number;
};
