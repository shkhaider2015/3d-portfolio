import type { Job } from "./types";

export const experienceIntro =
  "With nearly 5 years in software development, I've worked across frontend, mobile, and full-stack domains, starting as an intern at Sky Electric and advancing to roles at Abtach and BCDApps, and now working as a Front-end Developer at KamelPay, while freelancing as a Fullstack Developer since 2020. My career showcases adaptability, teamwork, and a commitment to high-quality solutions. Passionate about coding and problem-solving, I continuously learn and grow as a versatile developer.";

export const jobs: Job[] = [
  {
    id: "kamelpay",
    company: "KamelPay",
    role: "Front-end Developer",
    period: "Nov 2026 – Present",
    location: "Onsite, Karachi",
    highlights: [],
    current: true,
  },
  {
    id: "bcdapps",
    company: "BCDApps",
    role: "Software Engineer",
    period: "Jan 2023 – Apr 2026",
    location: "Remote, Islamabad",
    summary:
      "Leading full-stack development, overseeing a team to create user-friendly interfaces, and ensuring high-quality code standards.",
    highlights: [
      "Led end-to-end development of 50+ web and mobile features, from technical planning and implementation to deployment, while ensuring alignment with business requirements.",
      "Mentored 2 junior developers through code reviews, technical guidance, and best-practice adoption, improving consistency and maintainability across the codebase.",
      "Reduced development time by 60% by leveraging AI-assisted tools such as Claude, Codex, and Gemini for code generation, refactoring, debugging, and automated test development.",
    ],
  },
  {
    id: "abtach",
    company: "Abtach",
    role: "Junior Mobile Developer",
    period: "Dec 2021 – Dec 2022",
    location: "Onsite, Karachi",
    summary:
      "Contributed to frontend development projects, collaborating with cross-functional teams to build scalable mobile applications.",
    highlights: [
      "Built and launched 10+ responsive mobile application features in close collaboration with UI/UX designers, elevating user engagement and interface usability by 20%.",
      "Integrated 15+ RESTful APIs with backend microservices, optimizing data fetching routines and reducing app load times by 30%.",
      "Identified and resolved 50+ critical bugs and memory leaks, decreasing application crash rates by 40% and significantly improving system stability.",
    ],
  },
  {
    id: "sky-electric",
    company: "Sky Electric",
    role: "Software Engineer Intern",
    period: "Nov 2020 – Feb 2021",
    location: "Remote, Islamabad",
    summary:
      "Gained hands-on experience in software development, working on real-world projects and learning industry best practices.",
    highlights: [
      "Resolved 10+ software defect tickets across core application modules, achieving a 15% reduction in pre-release bugs by collaborating with senior engineers on debugging and testing protocols.",
      "Delivered 8+ user stories on time with a 100% sprint completion rate by engaging in bi-weekly Agile workflows, technical communications, and core SDLC practices.",
    ],
  },
];

export const freelance = {
  role: "Fullstack Developer (freelance)",
  period: "2020 – Present",
};
