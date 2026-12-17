export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "date"
  | "datetime"
  | "select"
  | "checkbox"
  | "image"
  | "file"
  | "outcomes";

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  /** true when the database column accepts NULL (empty input saves as NULL) */
  nullable?: boolean;
  placeholder?: string;
  help?: string;
  options?: string[];
  rows?: number;
};

export type ResourceConfig = {
  table: string;
  title: string;
  singular: string;
  titleField: string;
  metaFields: string[];
  orderBy: { column: string; ascending: boolean };
  defaults: Record<string, unknown>;
  fields: Field[];
  slugFrom?: string;
};

export type AdminRow = Record<string, unknown> & { id: string };

export const resources: Record<string, ResourceConfig> = {
  projects: {
    table: "projects",
    title: "Projects",
    singular: "Project",
    titleField: "title",
    metaFields: ["category", "year"],
    orderBy: { column: "sort_order", ascending: true },
    slugFrom: "title",
    defaults: {
      category: "Impact",
      featured: false,
      published: true,
      outcomes: [],
      sort_order: 0,
    },
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      {
        name: "slug",
        label: "Page link",
        type: "text",
        placeholder: "Created from the title",
        help: "The end of the page address. Leave empty to create it automatically.",
      },
      {
        name: "category",
        label: "Category",
        type: "text",
        required: true,
        placeholder: "Health, Education, Community…",
      },
      { name: "year", label: "Year", type: "number", nullable: true },
      { name: "summary", label: "Short summary", type: "textarea", rows: 3, required: true },
      { name: "cover_url", label: "Cover image", type: "image", nullable: true },
      {
        name: "body",
        label: "The story",
        type: "textarea",
        rows: 12,
        help: "The problem, what was built, what changed. A blank line starts a new paragraph.",
      },
      { name: "outcomes", label: "Outcomes (numbers that prove impact)", type: "outcomes" },
      { name: "featured", label: "Show on the home page", type: "checkbox" },
      { name: "published", label: "Published", type: "checkbox" },
      {
        name: "sort_order",
        label: "Order",
        type: "number",
        help: "Lower numbers appear first.",
      },
    ],
  },

  speaking: {
    table: "speaking",
    title: "Speaking",
    singular: "Engagement",
    titleField: "title",
    metaFields: ["event_name", "event_date"],
    orderBy: { column: "event_date", ascending: false },
    defaults: { published: true },
    fields: [
      { name: "title", label: "Talk title", type: "text", required: true },
      { name: "event_name", label: "Event", type: "text", required: true },
      { name: "location", label: "Location", type: "text", nullable: true },
      { name: "event_date", label: "Date", type: "date", nullable: true },
      { name: "link", label: "Link", type: "text", nullable: true, placeholder: "https://" },
      { name: "image_url", label: "Photo", type: "image", nullable: true },
      { name: "published", label: "Published", type: "checkbox" },
    ],
  },

  events: {
    table: "events",
    title: "Events",
    singular: "Event",
    titleField: "title",
    metaFields: ["event_date", "location"],
    orderBy: { column: "event_date", ascending: false },
    defaults: { published: true },
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "event_date", label: "Date and time", type: "datetime", required: true },
      { name: "location", label: "Location", type: "text", nullable: true },
      { name: "description", label: "Description", type: "textarea", rows: 4, nullable: true },
      { name: "link", label: "Link", type: "text", nullable: true, placeholder: "https://" },
      { name: "image_url", label: "Image", type: "image", nullable: true },
      { name: "published", label: "Published", type: "checkbox" },
    ],
  },

  reviews: {
    table: "reviews",
    title: "Reviews",
    singular: "Review",
    titleField: "author",
    metaFields: ["role"],
    orderBy: { column: "sort_order", ascending: true },
    defaults: { published: true, sort_order: 0 },
    fields: [
      { name: "quote", label: "Quote", type: "textarea", rows: 4, required: true, help: "Short and powerful works best." },
      { name: "author", label: "Name", type: "text", required: true },
      { name: "role", label: "Role or organisation", type: "text", nullable: true },
      { name: "sort_order", label: "Order", type: "number", help: "Lower numbers appear first." },
      { name: "published", label: "Published", type: "checkbox" },
    ],
  },

  stats: {
    table: "stats",
    title: "Stats",
    singular: "Stat",
    titleField: "label",
    metaFields: ["value"],
    orderBy: { column: "sort_order", ascending: true },
    defaults: { published: true, sort_order: 0 },
    fields: [
      { name: "value", label: "Number", type: "text", required: true, placeholder: "e.g. 5,000+" },
      { name: "label", label: "Label", type: "text", required: true, placeholder: "e.g. Young people reached" },
      {
        name: "sort_order",
        label: "Order",
        type: "number",
        help: "The first four published stats appear on the home page.",
      },
      { name: "published", label: "Published", type: "checkbox" },
    ],
  },

  recognitions: {
    table: "recognitions",
    title: "Recognition",
    singular: "Recognition",
    titleField: "title",
    metaFields: ["kind", "source", "year"],
    orderBy: { column: "year", ascending: false },
    defaults: { kind: "award", published: true },
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "source", label: "Given by / outlet", type: "text", required: true },
      {
        name: "kind",
        label: "Type",
        type: "select",
        required: true,
        options: ["award", "press", "publication"],
      },
      { name: "year", label: "Year", type: "number", nullable: true },
      { name: "link", label: "Link", type: "text", nullable: true, placeholder: "https://" },
      { name: "published", label: "Published", type: "checkbox" },
    ],
  },

  issues: {
    table: "newsletter_issues",
    title: "Newsletter issues",
    singular: "Issue",
    titleField: "title",
    metaFields: ["issue_number", "issue_date"],
    orderBy: { column: "created_at", ascending: false },
    slugFrom: "title",
    defaults: { published: true },
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      {
        name: "slug",
        label: "Page link",
        type: "text",
        placeholder: "Created from the title",
        help: "The end of the page address. Leave empty to create it automatically.",
      },
      { name: "issue_number", label: "Issue number", type: "number", nullable: true },
      { name: "issue_date", label: "Date", type: "date", nullable: true },
      { name: "excerpt", label: "Short summary", type: "textarea", rows: 3, required: true },
      { name: "cover_url", label: "Cover image", type: "image", nullable: true },
      {
        name: "body",
        label: "The issue",
        type: "textarea",
        rows: 16,
        help: "Blank line = new paragraph. Start a line with ## for a heading, or > for a pull quote.",
      },
      { name: "published", label: "Published on the website", type: "checkbox" },
    ],
  },

  conversations: {
    table: "conversations",
    title: "Conversations",
    singular: "Conversation",
    titleField: "title",
    metaFields: ["guest", "conversation_date"],
    orderBy: { column: "conversation_date", ascending: false },
    defaults: { published: true, sort_order: 0 },
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "guest", label: "Guest", type: "text", nullable: true },
      { name: "conversation_date", label: "Date", type: "date", nullable: true },
      { name: "summary", label: "Short summary", type: "textarea", rows: 4 },
      {
        name: "link",
        label: "Link to watch or listen",
        type: "text",
        nullable: true,
        placeholder: "https://",
      },
      { name: "cover_url", label: "Cover image", type: "image", nullable: true },
      { name: "sort_order", label: "Order", type: "number", help: "Lower numbers appear first." },
      { name: "published", label: "Published", type: "checkbox" },
    ],
  },

  documents: {
    table: "documents",
    title: "Documents",
    singular: "Document",
    titleField: "title",
    metaFields: ["description"],
    orderBy: { column: "sort_order", ascending: true },
    defaults: { published: true, sort_order: 0 },
    fields: [
      { name: "title", label: "Title", type: "text", required: true, placeholder: "Curriculum Vitae" },
      { name: "description", label: "Short description", type: "text", nullable: true },
      { name: "file_url", label: "File (PDF)", type: "file", required: true },
      { name: "sort_order", label: "Order", type: "number", help: "Lower numbers appear first." },
      { name: "published", label: "Published", type: "checkbox" },
    ],
  },
};

export function isResourceKey(value: string): boolean {
  return Object.prototype.hasOwnProperty.call(resources, value);
}
