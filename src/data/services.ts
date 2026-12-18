import type { Service } from "./types";

export const services: Service[] = [
  {
    id: "web",
    number: "01",
    title: "Web Development",
    icon: { src: "/images/services/web.png", width: 512, height: 512, alt: "" },
  },
  {
    id: "mobile",
    number: "02",
    title: "Mobile Development",
    icon: { src: "/images/services/mobile.png", width: 512, height: 512, alt: "" },
  },
  {
    id: "devops",
    number: "03",
    title: "DevOps",
    icon: { src: "/images/services/devops.png", width: 512, height: 512, alt: "" },
  },
  {
    id: "bugfix",
    number: "04",
    title: "Bug Fixing",
    icon: { src: "/images/services/bugfix.png", width: 512, height: 512, alt: "" },
  },
];
