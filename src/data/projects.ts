export interface ProjectItem {
  id: string;
  number: string;
  category: string;
  title: string;
  summary: string;
  details: string;
  highlights: string[];
  technologies: string[];
  accent: "orange" | "purple" | "green" | "yellow";
  featured: boolean;
  year: string;
  githubUrl?: string;
  liveUrl?: string;
  isFork?: boolean;
}

export interface SkillGroup {
  label: string;
  accent: string;
  items: string[];
}

export const skillGroups: SkillGroup[] = [
  {
    label: "Languages",
    accent: "#F28C28",
    items: ["Python", "TypeScript", "JavaScript", "C++", "SQL", "HTML & CSS"],
  },
  {
    label: "Frontend",
    accent: "#9B72CF",
    items: ["Next.js", "React", "Tailwind CSS"],
  },
  {
    label: "Backend & Data",
    accent: "#83A96B",
    items: ["FastAPI", "PostgreSQL", "Supabase"],
  },
  {
    label: "Tools",
    accent: "#E8C547",
    items: ["Docker", "Git & GitHub", "Linux"],
  },
];

export const projects: ProjectItem[] = [
  {
    id: "trackwise",
    number: "01",
    category: "Full-Stack · AI",
    title: "Trackwise",
    summary:
      "A coding practice tracker that turns your problem history and notes into daily focused workouts.",
    details:
      "Combines a web app, backend API, database, and browser extension to review submitted solutions, track weak topics, and suggest helpful hints for daily practice.",
    highlights: [
      "Reviews submitted code alongside problem history and notes",
      "Tracks topic progress to adapt daily practice sets",
      "Shows hints across both the web app and browser extension",
    ],
    technologies: ["Next.js", "FastAPI", "Python", "TypeScript", "PostgreSQL", "Docker"],
    accent: "purple",
    featured: true,
    year: "2026",
    githubUrl: "https://github.com/jenil-149/Trackwise",
    liveUrl: "https://trackwise-jenil14.vercel.app",
  },
  {
    id: "pattern-plus-plus",
    number: "02",
    category: "Full-Stack",
    title: "Pattern++",
    summary:
      "A LeetCode study tracker that creates simple 'Daily 3' review workouts using spaced repetition.",
    details:
      "Syncs accepted LeetCode submissions, supports Google sign-in, and schedules future problem reviews so you practice what you need most.",
    highlights: [
      "Google sign-in with saved progress",
      "Automatic sync of accepted LeetCode submissions",
      "Daily 3-problem review plan powered by spaced repetition",
    ],
    technologies: ["Next.js", "TypeScript", "Supabase", "CSS"],
    accent: "orange",
    featured: true,
    year: "2026",
    githubUrl: "https://github.com/jenil-149/pattern_plus_plus",
    liveUrl: "https://patternplusplus.vercel.app",
  },
  {
    id: "stream-db",
    number: "03",
    category: "Database",
    title: "StreamDB",
    summary:
      "A relational PostgreSQL database designed for a music streaming platform.",
    details:
      "Includes tables for users, songs, playlists, plans, and payments, complete with clean relationships and sample seed data.",
    highlights: [
      "21 organized tables and 1 summary view for active user plans",
      "Covers subscriptions, payments, and music catalog data",
      "Ships with sample seed data for easy testing",
    ],
    technologies: ["PostgreSQL", "SQL"],
    accent: "green",
    featured: false,
    year: "2026",
    githubUrl: "https://github.com/jenil-149/Stream_DB",
  },
  {
    id: "next-beat",
    number: "04",
    category: "Full-Stack",
    title: "Next Beat",
    summary:
      "A music streaming web app for uploading songs, building playlists, and listening in the browser.",
    details:
      "Supports user accounts, song and cover uploads, liked tracks, playlists, and a custom audio player with seek, volume, and mute controls.",
    highlights: [
      "User accounts plus audio and cover image uploads",
      "Custom browser audio player with seek and volume controls",
      "Liked songs and playlist management",
    ],
    technologies: ["Next.js", "TypeScript", "Supabase", "CSS"],
    accent: "yellow",
    featured: false,
    year: "2026",
    githubUrl: "https://github.com/jenil-149/next_beat",
  },
  {
    id: "leetcommit",
    number: "05",
    category: "Extension",
    title: "LeetCommit",
    summary:
      "A browser extension that saves accepted LeetCode solutions to GitHub in one click.",
    details:
      "Reads your active LeetCode problem page, grabs the solution code and title, and pushes it straight to your GitHub repo.",
    highlights: [
      "Works on Chrome and Edge",
      "Automatically grabs solution code and problem details",
      "One-click push directly to GitHub",
    ],
    technologies: ["JavaScript", "HTML & CSS", "GitHub API"],
    accent: "orange",
    featured: false,
    year: "2026",
    githubUrl: "https://github.com/jenil-149/Leetcommit",
  },
  {
    id: "chef-ai",
    number: "06",
    category: "Frontend · AI",
    title: "Chef AI",
    summary:
      "A recipe generator that turns whatever ingredients you have into a simple recipe.",
    details:
      "Takes your ingredient list, preferred difficulty, and available time, then returns a formatted recipe using Gemini.",
    highlights: [
      "Generates recipes from your available ingredients",
      "Adjusts output for difficulty and cooking time",
    ],
    technologies: ["React", "JavaScript", "CSS"],
    accent: "green",
    featured: false,
    year: "2026",
    githubUrl: "https://github.com/jenil-149/Chef_AI",
  },
];
