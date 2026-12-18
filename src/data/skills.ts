import type { SkillGroup } from "./types";

export const skillsIntro =
  "I specialize in frontend, backend, and database development, with expertise in building user-friendly interfaces, scalable server-side applications, and efficient database management systems. My skills span across creating seamless user experiences, robust APIs, and optimized data storage solutions, ensuring end-to-end development of high-performing and reliable software applications.";

/** One group per bazaar stall, in stall order. */
export const skillGroups: SkillGroup[] = [
  { id: "languages", name: "Languages", items: ["JavaScript", "TypeScript", "Python"] },
  {
    id: "frontend",
    name: "Frontend",
    items: [
      "React",
      "React Native",
      "Next.js",
      "Remix",
      "Angular",
      "Electron",
      "Three.js",
      "Redux / Redux Toolkit",
      "HTML/CSS",
      "SCSS/Sass",
      "Tailwind",
      "Material UI",
      "Ant Design",
      "Webpack",
      "Vite",
    ],
  },
  { id: "backend", name: "Backend", items: ["Node.js", "Express.js", "NestJS", "Django", "Flask", "GraphQL"] },
  {
    id: "databases",
    name: "Databases & ORMs",
    items: ["PostgreSQL", "MySQL", "MongoDB", "TypeORM", "Sequelize", "Prisma"],
  },
  {
    id: "devops",
    name: "Tools & DevOps",
    items: ["AWS (incl. Cognito)", "Docker", "Git", "GitHub", "BitBucket", "CI/CD Pipeline", "Jira", "ClickUp", "Figma", "Adobe XD"],
  },
  {
    id: "ai",
    name: "AI / ML",
    items: ["TensorFlow", "Claude", "Gemini", "Codex", "GitHub Copilot"],
  },
];

export const otherIntegrations = ["CometChat", "WordPress"];
