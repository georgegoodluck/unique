export const siteConfig = {
  name: "Unique Okewoye",
  shortName: "Unique",
  tagline: "Impact builder. Nurse. Communicator.",
  email: "okewoyeuniqueadeola@gmail.com",
  hi4yUrl: "https://hi4y.org", // TODO: confirm the real HI4Y URL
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
  { label: "LinkedIn", href: "#" },
  { label: "Instagram", href: "#" },
  { label: "X", href: "#" },
  { label: "YouTube", href: "#" },
];
