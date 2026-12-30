export const site = {
  name: "Dhruv Mevada",
  role: "Flutter & Unity Developer",
  greeting: "Hey",
  heroHeadline: "Building Amazing Flutter Experiences!",
  heroSubtitle: "I build Flutter apps and Unity games",
  titleHighlight: "Developer",
  tagline:
    "App Developer with 1.5+ years of hands-on experience in Flutter and Unity technologies. Experienced in collaborating on projects from concept to deployment. Adept at learning new technologies quickly, solving problems and contributing to creative and technical solutions.",
  aboutHeading: "About me",
  aboutDescription:
    "I'm an App Developer with 1.5+ years of hands-on experience building cross-platform mobile apps in Flutter and interactive games in Unity. I've taken projects from concept through to publishing on the Play Store and App Store, and I enjoy picking up new technologies quickly to solve problems in creative ways.",
  location: "Ranip, Ahmedabad",
  email: "dhruvmevada.dev@gmail.com",
  phone: "+91 9722562950",
  github: "https://github.com/dhruvmevada-dev",
  linkedin: "https://www.linkedin.com/in/dhruvmevadadev",
  // Update this to your real production domain before deploying.
  siteUrl: "https://dhruvmevada.dev",
};

export const socials = [
  { platform: "email", url: `mailto:${site.email}`, label: site.email },
  { platform: "phone", url: "tel:+919722562950", label: site.phone },
  { platform: "github", url: site.github, label: "GitHub" },
  { platform: "linkedin", url: site.linkedin, label: "LinkedIn" },
];

export const skillCategories = [
  {
    category: "Technical",
    items: [
      "Flutter & Dart Programming",
      "API Integration",
      "Firebase & Google Services",
      "State Management",
      "Adaptive UI",
      "Unity & C# Programming",
      "2D/3D Game Design",
      "Game Physics & UI",
      "Particles & Animations",
      "Scene Management",
    ],
  },
  {
    category: "Soft Skills",
    items: ["Time Management", "Leadership", "Creativity & Adaptability"],
  },
];

export type ProjectCategory = "Unity" | "Flutter";

export type Project = {
  /** Used in the URL: /projects/<slug>. Do not change it once the site is live. */
  slug: string;
  title: string;
  description: string;
  category: ProjectCategory;
  githubUrl: string;
  link: string;
  techStack: string[];
  /** Optional. Paths under public/, best one first, e.g. "/projects/smart-bunny/shot-1.png". */
  screenshots?: string[];
  /** Optional. What you did on it, e.g. "Solo developer". */
  myRole?: string;
  /** Optional. Two or three things you built. */
  highlights?: string[];
};

export const projects: Project[] = [
  {
    slug: "battleground-car",
    title: "BattleGround Car",
    description:
      "Adventurous open-world game with different cars and maps, featuring a full player controller and minimap.",
    category: "Unity",
    githubUrl: "",
    link: "",
    techStack: ["Unity", "C#"],
  },
  {
    slug: "smart-bunny",
    title: "Smart Bunny",
    description:
      "Kids learning game app with interactive UI and animations, packed with mini games that teach numbers and alphabets.",
    category: "Unity",
    githubUrl: "",
    link: "",
    techStack: ["Unity", "C#"],
  },
  {
    slug: "pre-built-games-suite",
    title: "Pre-built Games Suite",
    description:
      "Managed and shipped pre-built games including Cannon Colors, RotoMath, ColorTile Jump, and Puck Fight.",
    category: "Unity",
    githubUrl: "",
    link: "",
    techStack: ["Unity", "C#"],
  },
  {
    slug: "relaxiz",
    title: "RelaXiZ",
    description: "An app that says it's ok to be you — a calm space for mental wellness.",
    category: "Flutter",
    githubUrl: "",
    link: "",
    techStack: ["Flutter", "Dart"],
  },
  {
    slug: "my-system",
    title: "My System",
    description: "A system for tracking daily quests and habits.",
    category: "Flutter",
    githubUrl: "",
    link: "",
    techStack: ["Flutter", "Dart"],
  },
  {
    slug: "my-diary-your-voice",
    title: "My Diary & Your Voice",
    description: "A personal app for expressing yourself through writing and voice.",
    category: "Flutter",
    githubUrl: "",
    link: "",
    techStack: ["Flutter", "Dart"],
  },
  {
    slug: "knotly-portfolio-app",
    title: "Knotly & Portfolio App",
    description: "An app for building marriage biodata and resumes/portfolios.",
    category: "Flutter",
    githubUrl: "",
    link: "",
    techStack: ["Flutter", "Dart"],
  },
  {
    slug: "strangers-stories",
    title: "Strangers Stories",
    description: "Read or post unheard stories from strangers.",
    category: "Flutter",
    githubUrl: "",
    link: "",
    techStack: ["Flutter", "Dart"],
  },
  {
    slug: "unsent-messages",
    title: "Unsent Messages",
    description: "A personal space to say what's inside — messages you never sent.",
    category: "Flutter",
    githubUrl: "",
    link: "",
    techStack: ["Flutter", "Dart"],
  },
  {
    slug: "woman-space",
    title: "Woman Space",
    description: "A place to learn about the menstrual phase and women's wellness.",
    category: "Flutter",
    githubUrl: "",
    link: "",
    techStack: ["Flutter", "Dart"],
  },
];

export const achievements = [
  {
    title: "Total App Downloads",
    description: "Combined downloads across published apps and games.",
    metric: "3,000+",
    icon: "downloads",
    isSpotlight: false,
  },
  {
    title: "Live & Maintained",
    description: "Apps published and actively maintained on the Play Store and App Store.",
    metric: "",
    icon: "stores",
    isSpotlight: false,
  },
  {
    title: "Employee of the Month",
    description: "Recognized for consistent delivery, code quality, and reliability on the team.",
    metric: "",
    icon: "award",
    isSpotlight: true,
  },
];

export const experience = [
  {
    organization: "Yogi Technolabs Private Limited",
    shortName: "Yogi Technolabs",
    role: "Flutter Developer",
    duration: "2023 - 2025",
    summary: "Cross-platform mobile apps, published on the Play Store and App Store.",
    points: [
      "Developed responsive, cross-platform mobile applications using Flutter, ensuring a seamless experience across iOS and Android devices and published them on the Play Store and App Store.",
      "Implemented state management and integrated third-party APIs to enhance app functionality.",
      "Applied object-oriented programming principles to ensure maintainable and scalable code.",
      "Built and optimized UI components for smooth performance, adhering to design guidelines and focusing on intuitive user experience.",
    ],
  },
  {
    organization: "Rumbum Software Service Private Limited",
    shortName: "Rumbum Software",
    role: "Unity Game Developer",
    duration: "2024 - 2025",
    summary: "Kids' games, from scratch to publishing and regular updates.",
    points: [
      "Implemented cost-effective applications, incorporating animations and visual effects.",
      "Designed intuitive UI/UX tailored for children, ensuring easy navigation and interaction.",
      "Created attractive kids' games like Kids Campus with lots of fun mini games.",
      "Took applications from scratch to publishing on the Google Play Store and Apple App Store, with constant updates over time.",
    ],
  },
];

export const testimonials = [
  {
    name: "Ajay Mistry",
    role: "RotoMath",
    quote:
      "A wonderful app for kids learning their Math. The sounds are amazing, the Gameplay learning is delightful.",
  },
  {
    name: "Vasant Suthar",
    role: "Smart Bunny",
    quote:
      "A genuinely great learning app for kids. It covers letters, animals, and sounds in a way that makes learning feel like play, not work.",
  },
  {
    name: "Juhi Mewada",
    role: "Parent, Candy ABCD user",
    quote:
      "Great ABCD learning app for my kid — simple, colorful, and easy for a young child to pick up on their own.",
  },
  {
    name: "Scary Diaries",
    role: "Cannon Colors",
    quote: "The game is awesome — smooth gameplay and genuinely fun to come back to.",
  },
  {
    name: "Keya Patel",
    role: "Player, Puck Fight",
    quote: "Amazing! One of those small games that's way more addictive than it has any right to be.",
  },
];

export const education = [
  {
    institute: "Vishwakarma Government Engineering College",
    shortName: "Vishwakarma GEC",
    degree: "M.Tech (8.44 CGPA)",
    duration: "2025 - Pursuing",
  },
  {
    institute: "Ahmedabad Institute of Technology",
    shortName: "Ahmedabad Inst. of Technology",
    degree: "B.Tech (7.85 CGPA)",
    duration: "2019 - 2023",
  },
];
