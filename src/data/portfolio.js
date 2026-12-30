export const PROFILE = {
  name: "Jason Wu",
  firstName: "Jason",
  handle: "jw7914",
  greeting: "Hello, I'm Jason.",
  role: "Software Engineer @ Google",
  tagline: "Software Engineer @ Google · San Francisco Bay Area",
  location: "San Francisco Bay Area",
  school: "NYU Tandon School of Engineering",
  degree: "B.S. in Computer Science · Minor in Cybersecurity",
  bio: "Software Engineer at Google based in the San Francisco Bay Area, focused on backend systems, full-stack web applications, and cybersecurity. B.S. in Computer Science with a minor in Cybersecurity from NYU Tandon School of Engineering.",
  focusAreas: ["Backend Systems", "Full-Stack", "Cybersecurity"],
  githubUrl: "https://github.com/jw7914",
  linkedinUrl: "https://www.linkedin.com/in/jason-wu-jw7914/",
  portfolioUrl: "https://jw7914.com",
  logoPath: "/logo.svg",
};

export const HIGHLIGHTS = [
  {
    id: "backend-distributed",
    title: "Backend & Distributed Systems",
    metric: "~1M Artists",
    category: "Google YouTube Music",
    summary:
      "Designed and validated event-driven Pub/Sub ETL notification pipelines connecting music artists and fan communities.",
  },
  {
    id: "full-stack-engineering",
    title: "Full-Stack Engineering",
    metric: "React · FastAPI · Flask",
    category: "Web & APIs",
    summary:
      "Built responsive web applications and REST backends with React, FastAPI, Flask, Node.js, Firebase, and SQL databases.",
  },
  {
    id: "databases-teaching",
    title: "Databases & Teaching",
    metric: "50+ Students",
    category: "NYU Tandon CA",
    summary:
      "Course Assistant mentoring students on MySQL schema design, SQL querying, and shared-database Flask/Node.js integration.",
  },
  {
    id: "robotics-autonomy",
    title: "Robotics & Autonomy",
    metric: "ROS · RealSense",
    category: "NYU Robotics VIP",
    summary:
      "Engineered wireless ROS locomotion controls and real-time NumPy occupancy grid mapping for autonomous obstacle navigation.",
  },
];

export const EXPERIENCES = [
  {
    id: "google-swe",
    date: "June 2026 - Present",
    role: "Software Engineer",
    company: "Google",
    location: "San Francisco Bay Area",
    tags: ["Software Engineering", "Backend Systems"],
    bullets: [
      "Building and scaling production software systems as a Software Engineer at Google in the San Francisco Bay Area.",
    ],
  },
  {
    id: "google-yt-music",
    date: "May 2025 - Aug 2025",
    role: "Software Engineer Intern",
    company: "Google — YouTube Music Infra and Experiences Team",
    location: "",
    tags: ["ETL Pipeline", "Pub/Sub", "Unit Testing", "Design Docs"],
    bullets: [
      "Authored design docs for a new YouTube notification connecting music artists and fans to enhance fan interaction and engagement for approximately 1 million music artists and their respective fan communities.",
      "Developed and validated the end-to-end flow of notification delivery, leveraging an ETL pipeline to listen to publisher-subscriber messages in real-time to ingest relevant data sources, enabling event-based notifications.",
      "Integrated cross-functional team feedback from Notifications, Playlists, Shorts, and internal teams to adhere to system specifications along with supporting ongoing migrations with appropriate unit tests.",
      "Secured approval from UX and Product Management to launch and ramp up the new YouTube notification, ensuring alignment with product strategy and user experience best practices.",
    ],
  },
  {
    id: "nyu-databases-ca",
    date: "Jan 2024 - Present",
    role: "Introduction to Databases Course Assistant",
    company: "New York University Tandon CSE Department",
    location: "",
    tags: ["MySQL", "Flask", "Node.js", "Relational Databases"],
    bullets: [
      "Facilitated technical support during weekly office hours for a class of 50+ students, guiding them through MySQL database setup and coding assignments, equipping students to build and query relational databases.",
      "Provided guidance to students to connect front-end user interfaces with a back-end web framework with Flask or Node.js, enabling multi-user interactions on a shared database through web hosting and port forwarding.",
    ],
  },
  {
    id: "nyu-robotics-vip",
    date: "Sep 2023 - May 2025",
    role: "Software Engineer",
    company: "Robotics Design Team Vertically Integrated Projects",
    location: "",
    tags: ["ROS", "Intel RealSense", "NumPy", "Autonomous Navigation"],
    bullets: [
      "Implemented manual control using an Xbox controller over a wireless connection using the Robotic Operating System (ROS) framework for more fine grained locomotion over previous implementations in competition.",
      "Utilized an Intel RealSense camera and NumPy arrays to create a real-time occupancy grid map for obstacle detection and autonomously navigate craters and barriers within the competition arena.",
    ],
  },
  {
    id: "google-gsweep",
    date: "Sep 2024 – Jan 2025",
    role: "Mentee",
    company: "Google Software Engineering Program (G-SWEP) via Basta",
    location: "",
    tags: ["Pair Programming", "Algorithms", "LeetCode", "Mock Interviews"],
    bullets: [
      "Selected to pair program with a Google Software Engineer for 10 weeks to receive mentorship to prepare for technical and behavioral interviews through mock interviews and solving assigned LeetCode problems.",
    ],
  },
];

export const PROJECTS = [
  {
    id: "open-quantum-safe",
    title: "Open Quantum Safe for Securing Retail and E-Commerce",
    shortTitle: "Open Quantum Safe",
    category: "security",
    categoryLabel: "Cryptography & Security",
    summary:
      "Post-quantum cryptography application implementing the SPHINCS+ signature algorithm to secure and verify retail and e-commerce transactions.",
    description:
      "Cryptography application to secure and verify retail and e-commerce transactions using an open quantum safe library to implement SPHINCS+ signature algorithm.",
    tags: ["Liboqs", "Cryptography", "Python"],
    link: "https://github.com/jw7914/comp_sec-assignment3",
    linkLabel: "View on GitHub",
    linkType: "github",
    accent: "from-violet-500/20 via-indigo-500/10 to-cyan-500/20",
  },
  {
    id: "chowpal",
    title: "ChowPal",
    shortTitle: "ChowPal",
    category: "web",
    categoryLabel: "Web Application",
    summary:
      "Social dining web app allowing diners to socially connect with people interested in the same restaurants.",
    description:
      "Web-app to allow diners to socially connect with people who are interested in the same restaurants.",
    tags: ["FastAPI", "React", "Firebase", "Google Places API"],
    link: "https://github.com/jw7914/ChowPal",
    linkLabel: "View on GitHub",
    linkType: "github",
    accent: "from-cyan-500/20 via-sky-500/10 to-indigo-500/20",
  },
  {
    id: "game-search",
    title: "Game Search",
    shortTitle: "Game Search",
    category: "web",
    categoryLabel: "Web Application",
    summary:
      "Interactive web application enabling users to search for and explore their favorite games.",
    description:
      "A web-app allowing users to search for their favorite games.",
    tags: ["React", "Flask", "Material-UI", "Bootstrap", "Firebase"],
    link: "https://gamesearching.vercel.app",
    linkLabel: "Visit Live App",
    linkType: "live",
    accent: "from-indigo-500/20 via-purple-500/10 to-blue-500/20",
  },
  {
    id: "justice-records",
    title: "Integrated Justice Records System",
    shortTitle: "Justice Records",
    category: "security",
    categoryLabel: "Database System",
    summary:
      "Relational database system supporting structured querying of justice records.",
    description:
      "A relational database web system built for structured querying of justice records.",
    tags: ["MySQL", "Flask", "HTML", "CSS", "JavaScript"],
    link: "https://github.com/jw7914/jaildb",
    linkLabel: "View on GitHub",
    linkType: "github",
    accent: "from-emerald-500/20 via-cyan-500/10 to-indigo-500/20",
  },
];

export const SKILL_GROUPS = [
  {
    id: "languages",
    category: "Languages",
    color: "#38BDF8",
    summary: "Comfortable across frontend, backend, scripting, and data work.",
    skills: [
      {
        name: "JavaScript",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg",
        core: false,
      },
      {
        name: "Python",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg",
        core: false,
      },
      {
        name: "Java",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg",
        core: false,
      },
      {
        name: "C++",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg",
        core: false,
      },
      {
        name: "HTML",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg",
        core: false,
      },
      {
        name: "CSS",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg",
        core: false,
      },
      {
        name: "Bash",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/bash/bash-original.svg",
        core: false,
        brightenOnDark: true,
      },
      {
        name: "SQL",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/azuresqldatabase/azuresqldatabase-original.svg",
        core: false,
      },
    ],
  },
  {
    id: "frameworks",
    category: "Frameworks",
    color: "#A78BFA",
    summary:
      "Tools I use to build fast, maintainable web and API experiences.",
    skills: [
      {
        name: "React",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg",
        core: true,
      },
      {
        name: "Flask",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/flask/flask-original.svg",
        core: false,
        invertOnDark: true,
      },
      {
        name: "Node.js",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg",
        core: true,
      },
      {
        name: "FastAPI",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/fastapi/fastapi-original.svg",
        core: false,
      },
    ],
  },
  {
    id: "databases",
    category: "Databases",
    color: "#34D399",
    summary: "Relational and cloud-backed data storage, querying, and persistence.",
    skills: [
      {
        name: "MySQL",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg",
        core: false,
      },
      {
        name: "PostgreSQL",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg",
        core: true,
      },
      {
        name: "Supabase",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/supabase/supabase-original.svg",
        core: false,
      },
      {
        name: "Firebase",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg",
        core: false,
      },
    ],
  },
  {
    id: "tools",
    category: "Tools",
    color: "#FBBF24",
    summary: "Version control, operating systems, and modern build tooling.",
    skills: [
      {
        name: "Git",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg",
        core: true,
      },
      {
        name: "Linux",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linux/linux-original.svg",
        core: false,
      },
      {
        name: "Vite",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vitejs/vitejs-original.svg",
        core: false,
      },
    ],
  },
];

export const ALL_SKILLS = SKILL_GROUPS.flatMap((group) =>
  group.skills.map((skill) => ({
    ...skill,
    groupId: group.id,
    category: group.category,
    color: group.color,
  }))
);

export const CORE_SKILLS = ALL_SKILLS.filter((skill) => skill.core);

export const CONTACT_INFO = {
  location: "San Francisco Bay Area",
  headline: "Connect & Collaborate",
  note: "Feel free to reach out to me with any inquiries or just to say hello!",
  channels: [
    {
      id: "github",
      label: "GitHub",
      handle: "github.com/jw7914",
      value: "https://github.com/jw7914",
      href: "https://github.com/jw7914",
      description: "Source repositories, backend systems, and security coursework.",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      handle: "linkedin.com/in/jason-wu-jw7914",
      value: "https://www.linkedin.com/in/jason-wu-jw7914/",
      href: "https://www.linkedin.com/in/jason-wu-jw7914/",
      description: "Engineering experience, background, and direct messages.",
    },
    {
      id: "portfolio",
      label: "Web Portfolio",
      handle: "jw7914.com",
      value: "https://jw7914.com",
      href: "https://jw7914.com",
      description: "Primary web portfolio and interactive showcase.",
    },
  ],
};

export const PORTFOLIO_DATA = {
  PROFILE,
  HIGHLIGHTS,
  EXPERIENCES,
  PROJECTS,
  SKILL_GROUPS,
  ALL_SKILLS,
  CORE_SKILLS,
  CONTACT_INFO,
};
