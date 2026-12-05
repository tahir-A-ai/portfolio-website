/** Static site content. Blog posts and projects come from the Django API instead. */

export const site = {
  name: "Tahir Ali",
  role: "Python & AI Developer",
  employer: "Samaritan Technologies",
  location: "Lahore, Pakistan",
  tagline: "I build AI agents, LLM pipelines and the backend that runs them.",
  email: "tahirbacha506@gmail.com",
  github: "https://github.com/tahir-A-ai",
  linkedin: "https://www.linkedin.com/in/tahir-ali-73319621a/",
  resumeUrl: "/resume/Tahir-Ali-Resume.pdf",
  academicCvUrl: "/resume/Tahir-Ali-Academic-CV.pdf",
  timezone: "PKT (UTC+5)",
  /** Shown as a pill in About. Keep it short: what you're open to right now. */
  availability: "Open to freelance projects and MS/PhD opportunities",
};

export const navLinks = [
  { label: "Work", href: "/#work" },
  { label: "Experience", href: "/#experience" },
  { label: "Hire", href: "/hire" },
  { label: "Research", href: "/research" },
  { label: "Writing", href: "/blog" },
  { label: "About", href: "/#about" },
];

export type Role = {
  period: string;
  title: string;
  organisation: string;
  description: string;
  current?: boolean;
};

export const roles: Role[] = [
  {
    period: "Sep 2025 — Present",
    title: "Python & AI Developer",
    organisation: "Samaritan Technologies · Lahore",
    description:
      "Production REST APIs with Django REST Framework and FastAPI, plus the company's AI products: agent benchmarks, local-LLM pipelines, LLM classification and expert annotation.",
    current: true,
  },
  {
    period: "Mar — Jun 2025",
    title: "AI Engineer Intern",
    organisation: "DevelopersHub Corporation",
    description:
      "ML models for financial news sentiment (FinBERT + LSTM), credit risk, emotion recognition and stock anomaly detection.",
  },
];

export const education = {
  period: "Oct 2021 — Aug 2025",
  degree: "BS Software Engineering",
  school: "Abasyn University Peshawar",
  coursework: ["Data Structures & Algorithms", "Object-Oriented Programming", "Software Engineering", "Data Science", "Database Management Systems"],
  stats: [
    { value: "3.59", label: "CGPA" },
    { value: "Dean's List", label: "of Honor" },
  ],
};

export const certifications = [
  { name: "Agents Course", issuer: "Hugging Face" },
  { name: "AI For Everyone", issuer: "DeepLearning.AI" },
];

export const about = {
  statement: "Software engineer from Pakistan, working where backend meets applied AI.",
  interests:
    "My interests are efficient LLM inference on resource-constrained hardware, multi-agent systems and the evaluation of autonomous agents.",
};
