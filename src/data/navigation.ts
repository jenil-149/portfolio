export type NavAccent = "yellow" | "orange" | "purple" | "green";

export interface NavItem {
  label: string;
  href: string;
  index: string;
  description: string;
  keywords: string[];
  tag: string;
  accent: NavAccent;
  accentHex: string;
}

export const navigationItems: NavItem[] = [
  {
    label: "Home",
    href: "/",
    index: "01",
    description: "Editorial overview",
    keywords: [
      "Welcome",
      "About Me",
      "My Work",
      "Tech & Code",
      "Photography",
    ],
    tag: "INTRO",
    accent: "yellow",
    accentHex: "#E8C547",
  },
  {
    label: "Tech",
    href: "/tech",
    index: "02",
    description: "Projects & code",
    keywords: [
      "Projects",
      "Web Apps",
      "Code & Tools",
      "Machine Learning",
    ],
    tag: "SYSTEMS",
    accent: "purple",
    accentHex: "#9B72CF",
  },
  {
    label: "Photography",
    href: "/photography",
    index: "03",
    description: "Concerts, street & birding",
    keywords: [
      "Concerts",
      "Street",
      "Wildlife & Birds",
      "Nature",
      "Photo Gallery",
    ],
    tag: "ARCHIVE",
    accent: "orange",
    accentHex: "#F28C28",
  },
  {
    label: "Connect",
    href: "#contact",
    index: "04",
    description: "Get in touch & collaborate",
    keywords: [
      "Send an Email",
      "Social Links",
      "Work Together",
      "Ask a Question",
      "Say Hello",
    ],
    tag: "CONTACT",
    accent: "green",
    accentHex: "#83A96B",
  },
];
