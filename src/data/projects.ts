import type { Project } from "./types";

export const projects: Project[] = [
  {
    id: "runofshow",
    number: "01",
    title: "The RunOfShow",
    role: "Frontend Lead",
    type: "Web application (event management)",
    description:
      "The RunOfShow is a web application that helps event organizers manage their events efficiently. It provides a platform to create, manage, and share event schedules, enabling users to organize and execute events seamlessly. As the Frontend Lead Developer, I led the development of the application, creating user-friendly interfaces and ensuring a smooth user experience.",
    resumeDescription:
      "Created a dynamic event workflow platform designed to centralize and manage complex production tasks. The application helps event teams organize workflows, coordinate activities, and manage production-related information from a centralized platform.",
    tech: ["React.js", "Redux.js", "Ant Design", "AWS Cognito"],
    links: {
      web: "https://www.runofshowapp.com/",
      playStore: "https://play.google.com/store/apps/details?id=com.runofshow&hl=en",
      appStore: "https://apps.apple.com/us/app/run-of-show/id1602822977",
    },
    image: { src: "/images/projects/runofshow.png", width: 985, height: 495, alt: "Screens of The RunOfShow web and mobile app" },
  },
  {
    id: "hello-aya",
    number: "02",
    title: "Hello Aya",
    role: "Full Stack Developer",
    type: "Web application (room/apartment booking)",
    description:
      "Hello Aya is a web application that lets users reserve and book a room or apartment for their stay. It allows users to search for available rooms, view details, and make reservations. As a Full Stack Developer, I contributed to the development of the application, focusing on creating responsive and intuitive user interfaces and robust backend functionality.",
    resumeDescription:
      "Developed a flexible apartment rental platform that facilitates furnished living accommodations. Users can discover available apartments, explore property details, and find suitable rental options based on their accommodation needs.",
    tech: ["React.js", "Redux.js", "Material UI", "MySQL", "WordPress", "Node.js", "Express.js"],
    links: { web: "https://helloaya.com/" },
    image: { src: "/images/projects/hello-aya.png", width: 863, height: 459, alt: "Screens of the Hello Aya booking website" },
  },
  {
    id: "hey-planner",
    number: "03",
    title: "Hey Planner",
    role: "Full Stack Developer",
    type: "Web application (event/task planning)",
    description:
      "Hey Planner is a web application that helps users plan and organize events. It provides a platform to create, manage, and share event details, enabling users to coordinate and execute events seamlessly. As a Full Stack Developer, I contributed to the development of the application, focusing on creating responsive and intuitive user interfaces and robust backend functionality.",
    resumeDescription:
      "Built a comprehensive task and planning application designed to organize and streamline user schedules. Users can create, manage, and track tasks and activities, helping them stay organized and efficiently plan their daily routines.",
    tech: ["Node.js", "Express.js", "MongoDB", "AWS", "Angular.js"],
    links: { web: "https://www.heyplanner.com/" },
    image: { src: "/images/projects/hey-planner.png", width: 863, height: 459, alt: "Screens of the Hey Planner web app" },
  },
  {
    id: "stunt-listing",
    number: "04",
    title: "Stunt Listing",
    role: "Frontend Developer",
    type: "Web application (talent marketplace)",
    description:
      "Stunt Listing is a web application that connects stunt performers with event organizers. It allows performers to create profiles, showcase their skills, and apply for gigs, while organizers can post events, view performer profiles, and hire talent. As a Frontend Developer, I contributed to the development of the application, focusing on creating responsive and intuitive user interfaces.",
    resumeDescription:
      "Delivered a specialized networking platform connecting professional stunt performers with industry production teams. Users can create professional profiles, discover relevant opportunities, and connect with production teams for potential projects and collaborations.",
    tech: ["Next.js", "React.js", "Redux.js", "Material UI"],
    links: { web: "https://stuntlisting.com/about_us" },
    image: { src: "/images/projects/stunt-listing.png", width: 1190, height: 517, alt: "Screens of the Stunt Listing website" },
  },
  {
    id: "minglee",
    number: "05",
    title: "Minglee",
    role: "Full Stack Developer",
    type: "Mobile social networking app",
    description:
      "Minglee is a social networking application that connects users based on shared interests. It allows users to create profiles, connect with others, and share content, fostering a community of like-minded individuals. As a Full Stack Developer, I contributed to the development of the application, focusing on creating a seamless user experience and robust backend architecture.",
    resumeDescription:
      "Developed a social networking platform, enabling users to connect and discover people. Users can create and share posts, interact with content through reactions, and engage with others based on their common interests.",
    tech: ["React Native", "Redux Toolkit", "Nest.js", "CometChat"],
    links: {},
    image: { src: "/images/projects/minglee.png", width: 749, height: 454, alt: "Screens of the Minglee mobile app" },
  },
  {
    id: "runofshow-app",
    number: "06",
    title: "Runofshow App",
    role: "Mobile Developer",
    type: "Mobile application (event management)",
    description:
      "RunOfShowApp is a mobile application that helps event organizers manage their events efficiently. It provides a platform to create, manage, and share event schedules, enabling users to organize and execute events seamlessly. As a Mobile Developer, I contributed to the development of the application, focusing on creating a seamless user experience and intuitive interface.",
    tech: ["React Native", "Redux.js", "AWS Cognito"],
    links: {
      web: "https://www.runofshowapp.com/",
      playStore: "https://play.google.com/store/apps/details?id=com.runofshow&hl=en",
      appStore: "https://apps.apple.com/us/app/run-of-show/id1602822977",
    },
    image: { src: "/images/projects/runofshow-app.png", width: 735, height: 454, alt: "Screens of the RunOfShow mobile app" },
  },
  {
    id: "sky-electric",
    number: "07",
    title: "Sky Electric",
    role: "Mobile Developer",
    type: "Mobile application (solar energy monitoring)",
    description:
      "SkyElectric is a mobile application that allows users to monitor and control their solar energy systems. It provides real-time data on energy production, consumption, and savings, enabling users to optimize their energy usage. As a Mobile Developer, I contributed to the development of the application, focusing on creating a user-friendly interface and seamless user experience.",
    tech: ["React Native", "Redux.js"],
    links: {
      web: "https://www.skyelectric.com/",
      playStore: "https://play.google.com/store/apps/details?id=com.skyelectric.smartapp&hl=en",
      appStore: "https://apps.apple.com/pk/app/skyelectric/id1407222778",
    },
    image: { src: "/images/projects/sky-electric.png", width: 823, height: 454, alt: "Screens of the SkyElectric mobile app" },
  },
  {
    id: "bandit-booking",
    number: "08",
    title: "Bandit Booking",
    type: "Artist booking platform",
    description:
      "Developed an artist booking platform that enables users to discover and book singers and artists for events. Users can explore artist profiles, review available information, and connect with suitable performers based on their event requirements.",
    tech: [],
    links: {},
  },
  {
    id: "gigoshift",
    number: "09",
    title: "GigoShift",
    type: "Freelance task marketplace",
    description:
      "Developed a freelance task marketplace where clients can post tasks and freelancers can discover, apply for, and manage opportunities based on their skills. The platform streamlines the process of connecting clients with suitable freelancers and managing task-related opportunities.",
    tech: [],
    links: {},
  },
];

export function getProject(id: string | null | undefined): Project | undefined {
  return projects.find((p) => p.id === id);
}
