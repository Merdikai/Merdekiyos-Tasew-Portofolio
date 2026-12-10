import type { ProjectDetail } from "../components/ProjectModal";

export interface Certificate {
  title: string;
  issuer: string;
  date: string;
  verificationUrl?: string;
  image: string;
  badgeLabel?: string;
  description?: string;
}

export interface Experience {
  role: string;
  company: string;
  logo?: string;
  period: string;
  location: string;
  description: string;
  technologies: string[];
  achievements: string[];
  github?: string;
  demo?: string;
}

export interface EducationItem {
  degree: string;
  school: string;
  period: string;
  location: string;
  note: string;
}

export interface Skill {
  category: string;
  percentage: number;
  color: string;
  tools: string[];
}

export interface ServiceItem {
  num: string;
  title: string;
  desc: string;
  iconKey: "web" | "saas" | "security" | "mobile";
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  organization: string;
  avatar: string;
  verifiedProject: string;
  platform: string;
  rating: number;
  content: string;
  date: string;
  location?: string;
  highlightTags: string[];
  isVerified: boolean;
}

export interface ContactChannel {
  type: string;
  title: string;
  value: string;
  subtitle: string;
  action: string;
  actionLabel: string;
  secondaryAction?: string;
  secondaryLabel?: string;
  color: string;
  tag: string;
}

export const projectsData: ProjectDetail[] = [
  {
    id: "clinic-management-system",
    title: "Clinic Management System",
    category: "Full-Stack & SaaS",
    description:
      "Enterprise healthcare management platform architected with Clean Architecture, ASP.NET Core, and Entity Framework Core, featuring clinical appointments, patient medical histories, and doctor schedules.",
    longDescription:
      "A comprehensive healthcare administration ecosystem engineered with Clean Architecture principles and ASP.NET Core. Features modular separation of Domain, Application, Infrastructure, and API layers, automated appointment scheduling, patient records encryption, and prescription management.",
    technologies: ["C#", "ASP.NET Core", "Clean Architecture", "EF Core", "PostgreSQL", "REST APIs", "JWT", "Swagger", "Angular"],
    githubUrl: "https://github.com/Merdikai/ClinicManagementSystem",
    liveUrl: "https://clinic-management-lake-eight.vercel.app/",
    featured: true,
    highlights: [
      "Designed modular Clean Architecture separating Domain, Application, and Infrastructure concerns",
      "Implemented robust Entity Framework Core data models with LINQ queries and audit trails",
      "Engineered role-based access control protecting confidential patient medical histories",
      "Built secure RESTful API endpoints with Swagger documentation and comprehensive validations",
    ],
    images: [
      "/images/projects/clinic-management-system/screenshot-1.png",
      "/images/projects/clinic-management-system/screenshot-2.png",
      "/images/projects/clinic-management-system/screenshot-3.png",
      "/images/projects/clinic-management-system/screenshot-4.png",
    ],
  },
  {
    id: "church-management-system",
    title: "Church Management System",
    category: "Full-Stack",
    description:
      "Enterprise-grade church management platform featuring role-based dashboards, bilingual English/Amharic UI, prayer requests, event timelines, and a dynamic public portal.",
    longDescription:
      "A complete digital management ecosystem designed and implemented for modern faith organizations. Features multi-role dashboards (Admin, Team Leader, Member), bilingual Amharic/English internationalization, prayer request workflows, and dynamic CMS controls for public site content.",
    technologies: ["React", "TypeScript", "Supabase", "Vite", "i18next", "CSS3", "Vercel"],
    githubUrl: "https://github.com/Merdikai/church-management",
    liveUrl: "https://church-management-wqyb.vercel.app",
    featured: true,
    highlights: [
      "Architected 25+ responsive pages serving 3 distinct user roles with Supabase Row Level Security (RLS)",
      "Implemented persistent English & Amharic internationalization with 100+ translation keys",
      "Engineered dynamic CMS module allowing non-technical leaders to manage announcements, events, and sermon archives",
      "Integrated secure cloud storage and real-time database subscription hooks",
    ],
    images: [
      "/images/projects/church-management-system/screenshot-1.png",
      "/images/projects/church-management-system/screenshot-2.png",
      "/images/projects/church-management-system/screenshot-3.png",
      "/images/projects/church-management-system/screenshot-4.png",
    ],
  },
  {
    id: "nail-booking-app",
    title: "Nail Booking App",
    category: "Full-Stack & SaaS",
    description:
      "Multi-tenant SaaS booking platform engineered for beauty salons with real-time scheduling, client management, and automated loyalty program workflows.",
    longDescription:
      "A commercial-grade multi-tenant salon management software. Allows individual beauty salons to operate under isolated tenant IDs with custom service menus, real-time booking slots, customer loyalty point calculations, and employee shift tracking.",
    technologies: ["React", "TypeScript", "Supabase", "Vite", "Bootstrap", "Vercel"],
    githubUrl: "https://github.com/Merdikai/nail-booking-app",
    liveUrl: "https://nail-booking-app-alpha.vercel.app/",
    featured: true,
    highlights: [
      "Built multi-tenant isolation ensuring customer and appointment data confidentiality across salons",
      "Real-time booking calendar preventing double bookings with instant status synchronization",
      "Developed tiered loyalty reward system calculating customer lifetime value and redemption perks",
      "Designed mobile-first glassmorphism interface optimized for high touch-screen velocity",
    ],
    images: [
      "/images/projects/nail-booking-app/screenshot-1.png",
      "/images/projects/nail-booking-app/screenshot-2.png",
      "/images/projects/nail-booking-app/screenshot-3.png",
      "/images/projects/nail-booking-app/screenshot-4.png",
    ],
  },
  {
    id: "training-management-system",
    title: "Training Management System (TMS)",
    category: "Full-Stack & SaaS",
    description:
      "Full-stack enterprise education and training management platform featuring an ASP.NET Core Web API backend with Clean Architecture and an Angular TypeScript client.",
    longDescription:
      "An enterprise-scale training and institutional curriculum management platform. Architected with an ASP.NET Core Web API backend and an Angular TypeScript frontend, enabling organizations to manage courses, track student performance, coordinate instructor schedules, and automate certification workflows.",
    technologies: ["C#", "ASP.NET Core", "Angular", "TypeScript", "PostgreSQL", "REST APIs"],
    githubUrl: "https://github.com/Merdikai/TmsApi",
    featured: true,
    highlights: [
      "Architected decoupled full-stack architecture with ASP.NET Core Web API and Angular client",
      "Developed interactive Angular dashboard with reactive forms, RxJS observables, and modular routing",
      "Engineered trainee enrollment, assessment grading, and automated completion certification pipelines",
      "Implemented secure JWT authentication and granular permissions for Admins, Instructors, and Students",
    ],
    images: [
      "/images/projects/training-management-system/screenshot-1.png",
      "/images/projects/training-management-system/screenshot-2.png",
      "/images/projects/training-management-system/screenshot-3.png",
      "/images/projects/training-management-system/screenshot-4.png",
    ],
  },
  {
    id: "civic-ai",
    title: "CivicAI — Intelligent Civic Intelligence Platform",
    category: "Full-Stack",
    description:
      "Enterprise civic technology and community engagement ecosystem leveraging LLM agents, automated natural language grievance routing, and real-time municipal analytics.",
    longDescription:
      "An advanced civic technology platform engineered to bridge communication between citizens and public institutions through artificial intelligence. Features an intelligent conversational assistant for municipal service navigation, semantic grievance classification, multilingual public policy interpretation, and executive analytics dashboards for city administrators.",
    technologies: ["React", "TypeScript", "Vite", "OpenAI / LLMs", "Tailwind CSS", "Vercel"],
    githubUrl: "https://github.com/Merdikai/CivicAI",
    liveUrl: "https://civic-ai-ethiopia.vercel.app/",
    featured: true,
    highlights: [
      "Engineered conversational AI assistant navigating complex municipal regulations and public service forms",
      "Implemented automated semantic classification pipeline routing citizen tickets to appropriate departments",
      "Architected interactive administrative dashboard with real-time community metrics and resolution tracking",
      "Designed accessible, mobile-first interface supporting multilingual input and voice-assisted civic reporting",
    ],
    images: [
      "/images/projects/civic-ai/screenshot-1.png",
      "/images/projects/civic-ai/screenshot-2.png",
      "/images/projects/civic-ai/screenshot-3.png",
      "/images/projects/civic-ai/screenshot-4.png",
    ],
  },
  {
    id: "hids",
    title: "HIDS — Hospital Information Dissemination System",
    category: "Backend & APIs",
    description:
      "Secure multi-role healthcare communication platform connecting Admins, Medical Directors, Doctors, and Patients with rigorous data protection protocols.",
    longDescription:
      "Developed to streamline urgent healthcare communications and clinical dispatch in high-volume environments. Connects medical staff with prioritized alert feeds, secure lab result dissemination, and auditable doctor-to-patient advisories.",
    technologies: ["PHP", "MySQL", "Security", "REST APIs", "XAMPP"],
    githubUrl: "https://github.com/Merdikai/HIDS",
    featured: false,
    highlights: [
      "Engineered role-based access control (RBAC) preventing unauthorized clinical records viewing",
      "Optimized relational MySQL schema with parameterized queries preventing SQL injection vulnerabilities",
      "Built tamper-evident audit logging for patient records access compliance",
      "Created responsive doctor dashboard with emergency notification priority alerts",
    ],
    images: [
      "/images/projects/hids/screenshot-1.jpg",
      "/images/projects/hids/screenshot-2.jpg",
      "/images/projects/hids/screenshot-3.jpg",
      "/images/projects/hids/screenshot-4.jpg",
    ],
  },
];

export const certificates: Certificate[] = [
  {
    title: "Programming Fundamentals Nanodegree",
    issuer: "Udacity",
    date: "March 13, 2026",
    verificationUrl: "https://www.udacity.com/certificate/e/e4923d28-1e3f-11f1-9565-cfb6fd9b9a45",
    image: "/images/certificates/cert-udacity-prog.png",
    description:
      "Verified nanodegree covering structured algorithms, procedural & object-oriented fundamentals, debugging discipline, and web foundations.",
  },
  {
    title: "Fundamentals of DevOps On AWS",
    issuer: "Simplilearn · AWS",
    date: "July 14, 2026",
    verificationUrl: "https://simpli-web.app.link/e/2AGyGEzu74b",
    image: "/images/certificates/cert-aws-devops.jpg",
    description:
      "Covers continuous integration, cloud deployment automation, infrastructure versioning, and AWS delivery workflows.",
  },
  {
    title: "Full-Stack Software Development Bootcamp (EASE-QIYAS)",
    issuer: "Addis Ababa University · World Bank · EDI",
    date: "May — Oct 2026",
    image: "/images/certificates/cert-ease-qiyas.jpg",
    description:
      "Intensive software engineering cohort spanning backend APIs, relational data modeling, modern UI frameworks, and production delivery.",
  },
  {
    title: "Global Chapters — Ethiopia — Data Fundamentals",
    issuer: "Udacity",
    date: "March 20, 2026",
    verificationUrl: "https://confirm.udacity.com/lp/2ccb661e-544e-41ee-a9d1-4aff6e8ef986",
    image: "/images/certificates/cert-udacity-data.png",
    description:
      "Focused training in structured data analysis, database querying, metric formulation, and evidence-based engineering decisions.",
  },
  {
    title: "Advanced Digital Skills Hackathon",
    issuer: "Addis Ababa University Qiyas",
    date: "October 5, 2026",
    image: "/images/certificates/cert-aau-hackathon.jpg",
    description:
      "Recognizes applied rapid architecture, problem-solving, and collaborative prototyping delivered during AAU Qiyas Hackathon.",
  },
];

export const additionalCodingCertificates: Certificate[] = [];

export const externalNonCodingCertificates: Certificate[] = [
  {
    title: "Certificate of Appreciation",
    issuer: "Mulu Feker Development & Charity Organization",
    date: "February 20, 2026",
    image: "/images/certificates/cert-mulufiker.jpg",
    description: "Recognizes community engagement and humanitarian volunteer coordination.",
  },
  {
    title: "10th Batch Certificate of Completion",
    issuer: "Kingdom Sound Worship Ministry",
    date: "Sept 2025 — Aug 2026",
    image: "/images/certificates/cert-kingdom-sound.jpg",
    description: "Marks full completion of annual choral, service, and leadership training.",
  },
];

export const experiences: Experience[] = [
  {
    role: "Software Engineering Intern",
    company: "PEDS — Professional Electronic Data Systems PLC",
    logo: "/images/logos/peds-logo-retina.png",
    period: "06/2025 — 01/2026",
    location: "Addis Ababa, Ethiopia",
    description:
      "Supported enterprise software delivery, database tuning, and API integration initiatives for client systems.",
    technologies: ["Java", "MySQL", "REST APIs"],
    achievements: [
      "Assisted enterprise business process modernization and relational data migration.",
      "Contributed to software implementation, integration testing, and client system debugging.",
    ],
    github: "https://github.com/Merdikai",
  },
  {
    role: "Full Stack Developer",
    company: "Bethel Anfo EECMY Church",
    logo: "/images/logos/bethel-church.png",
    period: "2026",
    location: "Addis Ababa, Ethiopia",
    description:
      "Developed a bilingual church administration web application with role-based dashboards and member workflows.",
    technologies: ["React", "TypeScript", "Supabase", "i18next", "Vercel"],
    achievements: [
      "Delivered 25+ application views across 3 user roles backed by PostgreSQL RLS.",
      "Implemented persistent English and Amharic localization across 100+ UI strings.",
      "Built announcement feeds, event timelines, and prayer request workflows.",
    ],
    github: "https://github.com/Merdikai/church-management",
    demo: "https://church-management-wqyb.vercel.app",
  },
  {
    role: "Freelance Web Developer",
    company: "Independent Practice",
    logo: "/images/logos/freelance-merdi.png",
    period: "2025 — Present",
    location: "Remote",
    description:
      "Delivered custom web applications for local and remote clients across frontend interfaces and SQL backends.",
    technologies: ["React", "TypeScript", "PHP", "MySQL", "Supabase"],
    achievements: [
      "Built responsive client applications focused on reliability, speed, and accessibility.",
      "Enforced input validation, password hashing, and parameterized database queries.",
    ],
    github: "https://github.com/Merdikai",
  },
  {
    role: "Full Stack & SaaS Developer",
    company: "Ezer Nail Salon",
    logo: "/images/logos/ezer-salon.svg",
    period: "2025 — 2026",
    location: "Remote",
    description:
      "Built a multi-tenant nail salon booking SaaS platform handling schema design, tenant isolation, and production deployment.",
    technologies: ["React", "TypeScript", "Supabase", "Vite", "Vercel"],
    achievements: [
      "Engineered multi-tenant data isolation separating salon schedules, bookings, and loyalty records.",
      "Implemented role-based access control for Super Admins, Salon Owners, and Customers.",
      "Integrated Supabase real-time database updates, auth, and cloud storage.",
    ],
    github: "https://github.com/Merdikai/nail-booking-app",
    demo: "https://nail-booking-app-alpha.vercel.app",
  },
];

export const educationData: EducationItem[] = [
  {
    degree: "Bachelor of Science in Computer Science",
    school: "St. Mary's University College",
    period: "2022 — 2026",
    location: "Addis Ababa, Ethiopia",
    note: "Core algorithms, object-oriented engineering, relational database systems, and network security.",
  },
  {
    degree: "Full-Stack Engineering",
    school: "Addis Ababa University (Qiyas)",
    period: "2026",
    location: "Addis Ababa, Ethiopia",
    note: "Full-stack software engineering, clean service architecture, and production web & mobile systems.",
  },
];

export const servicesData: ServiceItem[] = [
  {
    num: "01",
    title: "Full-Stack Web Engineering",
    desc: "Fast, maintainable web applications built with React, TypeScript, Angular, and SQL/Supabase backends.",
    iconKey: "web",
  },
  {
    num: "02",
    title: "Multi-Tenant SaaS Systems",
    desc: "Structured SaaS architectures with tenant isolation, role-based access, and clean onboarding flows.",
    iconKey: "saas",
  },
  {
    num: "03",
    title: "Secure Backend & APIs",
    desc: "RESTful API design, ASP.NET Core / Node services, SQL schema modeling, and Row Level Security.",
    iconKey: "security",
  },
  {
    num: "04",
    title: "Cross-Platform Mobile Apps",
    desc: "Clean mobile interfaces for Android and iOS using Flutter, reusable widgets, and reliable state sync.",
    iconKey: "mobile",
  },
];

export const skills: Skill[] = [
  {
    category: "Frontend Engineering",
    percentage: 88,
    color: "#38bdf8",
    tools: ["React", "TypeScript", "Angular", "Next.js", "Vite", "Tailwind CSS", "HTML5"],
  },
  {
    category: "Backend & Systems",
    percentage: 80,
    color: "#818cf8",
    tools: ["Node.js", "C#", ".NET Core", "PostgreSQL", "Supabase", "PHP", "Java", "MySQL", "REST APIs"],
  },
  {
    category: "Mobile Application Development",
    percentage: 72,
    color: "#34d399",
    tools: ["Flutter", "Android Studio", "Mobile UI Design", "Offline Storage"],
  },
  {
    category: "Cloud & DevOps",
    percentage: 68,
    color: "#a78bfa",
    tools: ["Git", "GitHub Actions", "AWS", "Vercel", "Supabase Cloud"],
  },
];

export const initialTestimonials: Testimonial[] = [
  {
    id: "rev-1",
    name: "Mesfin Kifle",
    role: "Board Secretary",
    organization: "Bethel Anfo EECMY Church",
    avatar: "/images/avatars/avatar_mesfin.jpg",
    verifiedProject: "Church Management System",
    platform: "Direct Institutional Contract",
    rating: 5,
    date: "Feb 2026",
    location: "Addis Ababa, Ethiopia",
    content:
      "Merdekiyos engineered our complete church management portal from the ground up. His implementation of role-based dashboards, bilingual Amharic/English workflows, and secure member directories exceeded all our expectations. An exceptionally skilled and reliable engineer.",
    highlightTags: ["Full-Stack Architecture", "Bilingual UI", "Database Security"],
    isVerified: true,
  },
  {
    id: "rev-2",
    name: "Tsinat Begashew",
    role: "Founder & Operations Director",
    organization: "Ezer Nail Salon & Spa",
    avatar: "/images/avatars/avatar_sara.jpg",
    verifiedProject: "Ezer Nail Salon Booking",
    platform: "Direct Client Engagement",
    rating: 5,
    date: "March 2026",
    location: "Addis Ababa, Ethiopia",
    content:
      "Working with Merdekiyos transformed our daily salon operations. The custom multi-tenant booking system and automated scheduling eliminated booking conflicts completely. His attention to UX speed and mobile responsiveness was world-class.",
    highlightTags: ["SaaS Platform", "High Reliability", "Responsive Design"],
    isVerified: true,
  },
];

export const contactItems: ContactChannel[] = [
  {
    type: "Email",
    title: "Direct Email",
    value: "merdekiyostasew@gmail.com",
    subtitle: "Primary channel for project discussions, contracts, and job opportunities.",
    action: "mailto:merdekiyostasew@gmail.com?subject=Project%20Inquiry",
    actionLabel: "Send Email",
    secondaryAction: "https://mail.google.com/mail/?view=cm&fs=1&to=merdekiyostasew@gmail.com&su=Project%20Inquiry",
    secondaryLabel: "Web Gmail",
    color: "#4f46e5",
    tag: "Primary Channel",
  },
  {
    type: "Phone",
    title: "Voice & WhatsApp",
    value: "+251 953 913 418",
    subtitle: "Direct phone line and WhatsApp for real-time calls and instant mobile chat.",
    action: "tel:+251953913418",
    actionLabel: "Call Now",
    secondaryAction: "https://wa.me/251953913418",
    secondaryLabel: "WhatsApp",
    color: "#10b981",
    tag: "Mon – Sat · EAT",
  },
  {
    type: "Telegram",
    title: "Telegram Direct",
    value: "@Merdi27",
    subtitle: "Fastest response time for instant messaging, developer sync, and quick chats.",
    action: "https://t.me/Merdi27",
    actionLabel: "Open Chat",
    secondaryAction: undefined,
    secondaryLabel: undefined,
    color: "#0284c7",
    tag: "Fastest Reply",
  },
  {
    type: "Location",
    title: "Current Base",
    value: "Addis Ababa, Ethiopia",
    subtitle: "Available for on-site local roles as well as worldwide remote full-time contracts.",
    action: "https://maps.google.com/?q=Addis+Ababa,+Ethiopia",
    actionLabel: "View Location",
    secondaryAction: undefined,
    secondaryLabel: undefined,
    color: "#f59e0b",
    tag: "UTC+3 (EAT)",
  },
];
