export const siteConfig = {
  name: "Unique Okewoye",
  shortName: "Unique",
  tagline: "Impact builder. Nurse. Communicator.",
  email: "okewoyeuniqueadeola@gmail.com",
  hi4yUrl: "https://www.linkedin.com/company/health-impact-for-youth/",
} as const;

export type NavLink = { label: string; href: string };

export const navLinks: NavLink[] = [
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Speaking", href: "/speaking" },
  { label: "Events", href: "/events" },
  { label: "Gallery", href: "/gallery" },
  { label: "Reviews", href: "/reviews" },
];

// TODO: replace "#" with her real profile URLs
export const socialLinks: NavLink[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/okewoye-unique" },
  { label: "Instagram", href: "https://www.instagram.com/okewoyeunique?" },
  { label: "X", href: "https://x.com/Unique_Okewoye" },
  {
    label: "YouTube",
    href: "https://youtube.com/@okewoyeunique?si=krcV4PmHf94_D7To",
  },
];

export const footerLinks: NavLink[] = [
  ...navLinks,
  { label: "Newsletter", href: "/newsletter" },
];

export const newsletterConfig = {
  name: "The Impact Letter", // TODO: confirm the newsletter name with Unique
  promise:
    "Notes from where health, young people and social change meet. What I'm building, who I'm learning from, and what the evidence says.",
} as const;
