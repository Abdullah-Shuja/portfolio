import { FaReact, FaJs, FaHtml5, FaJava, FaRobot, FaHome } from "react-icons/fa";
import { SiTailwindcss, SiReactrouter, SiMysql } from "react-icons/si";

// Skills shown on the About page. `tint` is the colour of the icon.
export const skillGroups = [
  {
    group: "Front-end",
    items: [
      { name: "React", Icon: FaReact, tint: "#61dafb" },
      { name: "JavaScript", Icon: FaJs, tint: "#f0db4f" },
      { name: "HTML and CSS", Icon: FaHtml5, tint: "#e8683a" },
      { name: "Tailwind CSS", Icon: SiTailwindcss, tint: "#38bdf8" },
      { name: "React Router", Icon: SiReactrouter, tint: "#f44250" },
    ],
  },
  {
    group: "Also worked with",
    items: [
      { name: "Java", Icon: FaJava, tint: "#e8943a" },
      { name: "MySQL", Icon: SiMysql, tint: "#4fa8d8" },
    ],
  },
  {
    group: "Hardware",
    items: [
      { name: "Robotics", Icon: FaRobot, tint: "#c4b5fd" },
      { name: "Home automation", Icon: FaHome, tint: "#e0b85c" },
    ],
  },
];