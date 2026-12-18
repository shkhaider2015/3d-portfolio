import type { ImageAsset, Stat } from "./types";

export const profile = {
  name: "Shakeel Haider",
  heroTitle: "SHAKEEL HAIDER",
  heroRole: "Software Engineer",
  jobTitle: "Front-end Developer",
  employer: "KamelPay",
  tagline: "Full-Stack & React Native Developer",
  experience: "Nearly 5 years",
  location: "Karachi, Pakistan",
  address: "S.I.T.E Area, Karachi West, Karachi, Pakistan",
  availability: "Part-time, full-time, contract and freelance roles",
  bio: "Full-stack and React Native developer with nearly 5 years of experience building web and mobile applications. Available for freelance and full-time roles.",
  homeDescription:
    "I'm a passionate software engineer with nearly 5 years of experience in frontend, backend, and database development. Skilled in creating user-friendly interfaces, scalable applications, and efficient data solutions, I thrive on solving complex problems and delivering high-quality software.",
  cta: "Let's build innovative solutions together!",
  aboutIntro:
    "I am a passionate and dedicated software developer with nearly 5 years of hands-on experience in frontend, backend, and database development. My journey in the tech industry has been driven by a deep curiosity for problem-solving and a commitment to delivering high-quality, scalable solutions. I thrive in dynamic environments where I can leverage my technical expertise to create innovative applications that make a real impact.",
  aboutExperience: [
    "My career began with an internship at Sky Electric, where I gained foundational knowledge in software development and honed my problem-solving skills. From there, I joined Abtach as a Junior Mobile Developer, where I contributed to mobile app development, and later BCDApps as a Software Engineer, where I led end-to-end development of web and mobile features and mentored junior developers. Since November 2026, I have been working as a Front-end Developer at KamelPay in Karachi.",
    "In addition to my full-time roles, I have been freelancing as a Fullstack Developer since 2020, taking on diverse projects that have allowed me to refine my skills in both frontend and backend development. My ability to adapt to new technologies, collaborate effectively with cross-functional teams, and deliver robust solutions has been a cornerstone of my professional growth.",
    "I am passionate about coding, problem-solving, and continuous learning, which fuels my drive to stay updated with the latest industry trends and technologies. Whether it's building scalable backend systems, crafting intuitive user interfaces, or optimizing database performance, I am committed to delivering excellence in every project I undertake.",
  ],
  aboutEducation:
    "My educational journey began with SSC from Al Nasir School Pvt., sparking my interest in problem-solving. I pursued FSc Pre-Engineering at Pakistan Shipowner's College, strengthening my analytical skills. Later, I earned a BS in Software Engineering from Indus University Pvt. Ltd., gaining expertise in programming and software design. This academic foundation has shaped my technical skills and growth mindset, preparing me for a successful career in software development.",
  aboutSkills:
    "I specialize in frontend, backend, and database development, with expertise in building user-friendly interfaces, scalable server-side applications, and efficient database management systems. My skills span across creating seamless user experiences, robust APIs, and optimized data storage solutions, ensuring end-to-end development of high-performing and reliable software applications.",
  summary:
    "Full Stack Developer with nearly 5 years of experience building scalable web and mobile applications using modern frontend and backend technologies. Adept at leveraging AI-powered tools (Claude, Gemini, Codex, GitHub Copilot) to accelerate development, enhance code quality, and optimize workflows. Strong communicator and collaborator with a proven track record of mentoring teams, leading end-to-end feature deployment, and aligning technical solutions with client needs.",
  knowsAbout: [
    "React",
    "React Native",
    "NestJS",
    "TypeScript",
    "JavaScript",
    "Python",
    "Next.js",
    "Remix",
    "AWS",
    "Docker",
    "MongoDB",
    "PostgreSQL",
  ],
  photo: {
    src: "/images/profile.jpg",
    width: 618,
    height: 618,
    alt: "Portrait of Shakeel Haider",
  } satisfies ImageAsset,
  resumeUrl: "/shakeel-haider-resume.pdf",
} as const;

export const stats: Stat[] = [
  { value: "~5 yrs", label: "Experience" },
  { value: "50+", label: "Features delivered at BCDApps" },
  { value: "60%", label: "Less dev time with AI tools" },
  { value: "15+", label: "REST APIs integrated" },
  { value: "2", label: "Junior developers mentored" },
  { value: "8", label: "Certifications" },
];

export const contact = {
  title: "Contacts",
  subtitle: "Let's Work Together",
  description:
    "I am available for Part-Time, Full-Time and Contract based jobs. Connect with me through the links below or email me directly.",
  email: "shkhaider2015@gmail.com",
  phone: "+92 346 0027852",
  phoneHref: "tel:+923460027852",
  whatsapp: "https://wa.me/923460027852",
  address: "S.I.T.E Area, Karachi West, Karachi, Pakistan",
  socials: [
    { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/shakeel-haider-818233176/" },
    { id: "github", label: "GitHub", href: "https://github.com/shkhaider2015" },
    { id: "stackoverflow", label: "Stack Overflow", href: "https://stackoverflow.com/users/8307195/shakeel-haider" },
  ],
  twitterHandle: "@shakeelhaider",
} as const;
