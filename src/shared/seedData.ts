import type {
  ExperienceItem,
  Project,
  Service,
  SiteSettings,
  Skill,
  Testimonial,
} from './types.ts';

export const INITIAL_SETTINGS: SiteSettings = {
  name: 'Nadeem',
  roleTitle: 'Full-Stack Web Developer & Automation Specialist',
  tagline: 'Building Modern Websites, Smart Business Solutions & AI-Powered Applications.',
  heroIntro:
    'I architect responsive React web applications, custom admin consoles, and automated Google Workspace pipelines that replace manual spreadsheet busywork with fast, reliable software.',
  aboutHeadline: 'Engineering full-stack products paired with pragmatic business automation.',
  aboutBody:
    'With over five years building production web systems, I specialize in bridging sleek React.js interfaces with reliable backend automation. Whether launching a high-converting storefront or connecting live operations to Google Sheets and REST APIs, every system is engineered for speed, clarity, and maintainability.',
  aboutSecondary:
    'From pixel-accurate HTML5/CSS3 layouts and TypeScript application architecture to Google Apps Script engines and Gemini-assisted workflows, my focus is measurable operational impact—saving teams dozens of hours each week while elevating brand trust.',
  heroImageUrl: '/src/assets/images/nadeem_hero_portrait_1797243749457.jpg',
  aboutImageUrl: '/src/assets/images/nadeem_about_workspace_1797243750867.jpg',
  email: 'contact@nadeem.dev',
  whatsappNumber: '+15550194827',
  locationLabel: 'Remote · Serving Clients Worldwide',
  availabilityLabel: 'Available for select client projects',
  linkedinUrl: 'https://linkedin.com/in/nadeem-fullstack',
  githubUrl: 'https://github.com/nadeem-dev',
  instagramUrl: 'https://instagram.com/nadeem.codes',
  facebookUrl: 'https://facebook.com/nadeem.webdev',
  metricsProjects: '45+',
  metricsAutomations: '30+',
  metricsExperience: '5+ Yrs',
  metricsSatisfaction: '98%',
};

export const INITIAL_SKILLS: Skill[] = [
  { id: 'skill-1', name: 'HTML5', category: 'Frontend & UI', proficiency: 96, yearsLabel: '5+ yrs' },
  { id: 'skill-2', name: 'CSS3', category: 'Frontend & UI', proficiency: 94, yearsLabel: '5+ yrs' },
  { id: 'skill-3', name: 'JavaScript', category: 'Frontend & UI', proficiency: 93, yearsLabel: '5+ yrs' },
  { id: 'skill-4', name: 'React.js', category: 'Frontend & UI', proficiency: 92, yearsLabel: '4+ yrs' },
  { id: 'skill-5', name: 'Responsive Web Design', category: 'Frontend & UI', proficiency: 95, yearsLabel: '5+ yrs' },
  { id: 'skill-6', name: 'Google Apps Script', category: 'Automation & AI', proficiency: 95, yearsLabel: '4+ yrs' },
  { id: 'skill-7', name: 'Google Sheets', category: 'Automation & AI', proficiency: 96, yearsLabel: '5+ yrs' },
  { id: 'skill-8', name: 'REST API', category: 'Backend & API', proficiency: 91, yearsLabel: '4+ yrs' },
  { id: 'skill-9', name: 'Database Management', category: 'Backend & API', proficiency: 89, yearsLabel: '4+ yrs' },
  { id: 'skill-10', name: 'AI Integration', category: 'Automation & AI', proficiency: 90, yearsLabel: '2+ yrs' },
];

export const INITIAL_SERVICES: Service[] = [
  {
    id: 'svc-1',
    number: '01',
    title: 'Business Website Development',
    icon: 'Building2',
    description:
      'High-credibility corporate and local service websites engineered for fast page loads, clear conversion paths, and strong search visibility.',
    deliverables: ['Custom responsive architecture', 'SEO schema & metadata setup', 'Lead capture & CRM routing'],
    timeline: '2–3 weeks',
  },
  {
    id: 'svc-2',
    number: '02',
    title: 'E-commerce Website Development',
    icon: 'ShoppingBag',
    description:
      'Modern online storefronts featuring curated product discovery, instant filtering, frictionless cart checkout, and real-time inventory sync.',
    deliverables: ['Catalog & variant filtering', 'Checkout & order tracking', 'Google Sheets / DB inventory sync'],
    timeline: '3–5 weeks',
  },
  {
    id: 'svc-3',
    number: '03',
    title: 'Portfolio Website Development',
    icon: 'Briefcase',
    description:
      'Editorial personal websites for founders, executives, and creators designed to communicate authority and convert inbound opportunities.',
    deliverables: ['Bespoke typography & dark/light theme', 'Interactive case study gallery', 'Self-managed admin panel'],
    timeline: '1–2 weeks',
  },
  {
    id: 'svc-4',
    number: '04',
    title: 'React Web Applications',
    icon: 'Code2',
    description:
      'Modular single-page React.js applications with clean state architecture, responsive data views, and smooth client-side transitions.',
    deliverables: ['Component-driven React codebase', 'Type-safe API integration', 'Mobile-first responsive UI'],
    timeline: '3–6 weeks',
  },
  {
    id: 'svc-5',
    number: '05',
    title: 'Google Sheets Automation',
    icon: 'FileSpreadsheet',
    description:
      'Transform sprawling spreadsheets into structured operational databases with automated invoicing, lead routing, and scheduled reporting.',
    deliverables: ['Multi-tab relational sheet schemas', 'Automated email & PDF triggers', 'Zero-maintenance data validation'],
    timeline: '1–2 weeks',
  },
  {
    id: 'svc-6',
    number: '06',
    title: 'Google Apps Script Development',
    icon: 'Workflow',
    description:
      'Custom Apps Script Web Apps and Workspace add-ons bridging Gmail, Drive, Calendar, and Sheets into unified internal tools.',
    deliverables: ['RESTful doGet / doPost endpoints', 'Role-guarded token security', 'Scheduled time-driven triggers'],
    timeline: '1–3 weeks',
  },
  {
    id: 'svc-7',
    number: '07',
    title: 'Custom Admin Dashboards',
    icon: 'LayoutDashboard',
    description:
      'Role-protected control centers for managing orders, content, bookings, and team metrics without needing technical intervention.',
    deliverables: ['Server-authenticated login', 'Searchable CRUD tables & CSV export', 'Real-time KPI summary cards'],
    timeline: '2–4 weeks',
  },
  {
    id: 'svc-8',
    number: '08',
    title: 'API Integration',
    icon: 'PlugZap',
    description:
      'Reliable two-way integrations connecting payment gateways, WhatsApp/email webhooks, CRMs, and third-party REST APIs.',
    deliverables: ['Webhook & OAuth handling', 'Retry & error-recovery logging', 'Rate-limit & payload validation'],
    timeline: '1–2 weeks',
  },
  {
    id: 'svc-9',
    number: '09',
    title: 'AI-Powered Web Applications',
    icon: 'Cpu',
    description:
      'Practical AI workflows embedded into business apps—automated lead triage, smart document summarization, and structured assistant tools.',
    deliverables: ['Server-side LLM proxy integration', 'Structured JSON output pipelines', 'Prompt guardrails & cost controls'],
    timeline: '2–4 weeks',
  },
  {
    id: 'svc-10',
    number: '10',
    title: 'Website Maintenance',
    icon: 'ShieldCheck',
    description:
      'Ongoing performance tuning, uptime audits, security patching, backup verification, and rapid content or feature updates.',
    deliverables: ['Monthly Core Web Vitals checks', 'Dependency & security updates', 'Priority bug resolution'],
    timeline: 'Monthly retainer',
  },
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    title: 'E-commerce Shopping Website',
    category: 'E-commerce Websites',
    description:
      'A high-conversion luxury menswear and accessories storefront with instant category filtering, slide-out cart drawer, and automated order logging to Google Sheets.',
    challenge:
      'The client needed fast catalog browsing and instant order notifications without paying recurring enterprise platform fees.',
    solution:
      'Built a responsive React storefront backed by a structured inventory API and Google Apps Script order webhook that updates stock levels automatically.',
    impactMetric: '+42% checkout completion rate within 60 days',
    techStack: ['React.js', 'Tailwind CSS', 'REST API', 'Google Sheets'],
    imageUrl: '/src/assets/images/project_ecommerce_showcase_1797243750889.jpg',
    previewTemplate: 'ecommerce',
    demoUrl: '#preview-ecommerce',
    featured: true,
    createdAt: '2026-08-12',
  },
  {
    id: 'proj-2',
    title: 'Corporate Business Website',
    category: 'Business Websites',
    description:
      'An executive advisory and B2B consulting platform featuring service calculators, case study archives, and multi-step consultation booking.',
    challenge:
      'Legacy static pages failed to capture qualified enterprise leads and lacked mobile readability for executive visitors.',
    solution:
      'Designed an editorial dark/light web experience with instant service scoping forms wired directly to the sales team’s CRM sheet.',
    impactMetric: '3.1x increase in qualified consultation requests',
    techStack: ['HTML5', 'CSS3', 'React.js', 'Apps Script'],
    imageUrl: '',
    previewTemplate: 'corporate',
    demoUrl: '#preview-corporate',
    featured: true,
    createdAt: '2026-07-04',
  },
  {
    id: 'proj-3',
    title: 'Restaurant Website',
    category: 'Restaurant Websites',
    description:
      'An interactive dining website with filterable chef tasting menus, real-time table reservation slots, and automated SMS/email booking confirmations.',
    challenge:
      'Double bookings during weekend peak hours created host-stand friction and missed covers.',
    solution:
      'Implemented a real-time table capacity checker synced with Google Calendar & Sheets so managers can adjust floor availability instantly.',
    impactMetric: 'Zero double-bookings across 1,400+ monthly covers',
    techStack: ['JavaScript', 'React.js', 'Google Apps Script', 'Calendar API'],
    imageUrl: '',
    previewTemplate: 'restaurant',
    demoUrl: '#preview-restaurant',
    featured: false,
    createdAt: '2026-05-21',
  },
  {
    id: 'proj-4',
    title: 'Smart Dental Care Website',
    category: 'Business Websites',
    description:
      'A patient-friendly dental clinic portal with treatment guides, specialist profiles, and instant online appointment triage.',
    challenge:
      'Front-desk staff spent over two hours daily confirming routine checkups and insurance intake forms by phone.',
    solution:
      'Created an accessible appointment booking flow that pre-screens visit type and logs patient requests into an organized clinic schedule.',
    impactMetric: '12+ hours saved weekly for clinic reception',
    techStack: ['React.js', 'CSS3', 'REST API', 'Form Automation'],
    imageUrl: '',
    previewTemplate: 'dental',
    demoUrl: '#preview-dental',
    featured: false,
    createdAt: '2026-04-10',
  },
  {
    id: 'proj-5',
    title: 'Real Estate Website',
    category: 'Business Websites',
    description:
      'A commercial and residential property portal featuring multi-criteria price/neighborhood filters, mortgage estimators, and agent tour scheduling.',
    challenge:
      'Property agents struggled to keep listing statuses synchronized across spreadsheets and their public website.',
    solution:
      'Connected the React property directory directly to a master Google Sheet so updating a listing row reflects live on the web within seconds.',
    impactMetric: '180+ active listings updated in real time',
    techStack: ['React.js', 'Google Sheets API', 'JavaScript', 'Responsive UI'],
    imageUrl: '',
    previewTemplate: 'realestate',
    demoUrl: '#preview-realestate',
    featured: false,
    createdAt: '2026-03-18',
  },
  {
    id: 'proj-6',
    title: 'Salon Business Website',
    category: 'Business Websites',
    description:
      'A modern men’s grooming studio and barbershop web platform with service tier menus, master barber schedules, and loyalty booking.',
    challenge:
      'Walk-in uncertainty and manual WhatsApp back-and-forth caused gaps in daily chair utilization.',
    solution:
      'Built a mobile-first booking flow allowing clients to pick a haircut package, select an open time slot, and receive instant calendar confirmation.',
    impactMetric: '+35% repeat bookings from mobile visitors',
    techStack: ['HTML5', 'CSS3', 'React.js', 'Apps Script'],
    imageUrl: '',
    previewTemplate: 'salon',
    demoUrl: '#preview-salon',
    featured: false,
    createdAt: '2026-02-09',
  },
  {
    id: 'proj-7',
    title: 'Google Sheets Automation Dashboard',
    category: 'Automation Projects',
    secondaryCategory: 'React Applications',
    description:
      'A full-stack operations command center transforming multi-tab Google Sheets into a fast React dashboard with role-based CRUD, automated PDF invoicing, and live KPI metrics.',
    challenge:
      'Finance and operations teams had 14 disconnected spreadsheets with frequent formula breakage and zero audit trail.',
    solution:
      'Engineered a Google Apps Script REST API layer paired with a clean React console enforcing schema validation, bearer auth, and one-click CSV exports.',
    impactMetric: '18 hours/week saved across 4 operations teams',
    techStack: ['React.js', 'Google Apps Script', 'Google Sheets', 'REST API'],
    imageUrl: '/src/assets/images/nadeem_about_workspace_1797243750867.jpg',
    previewTemplate: 'automation',
    demoUrl: '#preview-automation',
    featured: true,
    createdAt: '2026-09-28',
  },
];

export const INITIAL_TESTIMONIALS: Testimonial[] = [
  {
    id: 'test-1',
    name: 'Daniel Sterling',
    designation: 'Chief Executive Officer',
    company: 'Northbridge Logistics',
    rating: 5,
    review:
      'Nadeem replaced four fragile manual spreadsheets with a clean React dashboard wired directly to Google Apps Script. Our dispatch team cut weekly reporting time from six hours to under ten minutes.',
    avatarUrl: '/src/assets/images/testimonial_male_client_one_1797243752019.jpg',
    projectType: 'Google Sheets Automation Dashboard',
  },
  {
    id: 'test-2',
    name: 'Richard Bennett',
    designation: 'Operations Director',
    company: 'Veridian Commerce Group',
    rating: 5,
    review:
      'Working with Nadeem felt like having a senior product engineer in-house. Our new e-commerce storefront loads instantaneously on mobile and increased completed orders by 42% in two months.',
    avatarUrl: '/src/assets/images/testimonial_male_client_two_1797243751057.jpg',
    projectType: 'E-commerce Website Development',
  },
  {
    id: 'test-3',
    name: 'Tariq Al-Mansoor',
    designation: 'Managing Founder',
    company: 'Apex Advisory Partners',
    rating: 5,
    review:
      'From initial wireframes to REST API lead routing and admin controls, Nadeem delivered on schedule with zero fluff. Every button, form, and mobile breakpoint worked flawlessly on launch day.',
    avatarUrl: '/src/assets/images/testimonial_male_client_three_1797243752655.jpg',
    projectType: 'Corporate Business Website',
  },
];

export const INITIAL_EXPERIENCE: ExperienceItem[] = [
  {
    id: 'exp-1',
    type: 'Experience',
    title: 'Senior Full-Stack & Automation Developer',
    organization: 'Independent Consultancy (Nadeem Studio)',
    period: '2023 – Present',
    location: 'Remote · Global Clients',
    summary:
      'Architecting React.js web platforms, custom admin consoles, and Google Apps Script automation backends for e-commerce brands, clinics, and B2B operations.',
    highlights: [
      'Delivered 30+ custom Google Sheets & Apps Script API workflows eliminating manual data entry.',
      'Built high-speed React storefronts and corporate sites maintaining 95+ Lighthouse performance.',
    ],
  },
  {
    id: 'exp-2',
    type: 'Experience',
    title: 'Full-Stack Web Developer',
    organization: 'Digital Systems Lab',
    period: '2021 – 2023',
    location: 'Hybrid',
    summary:
      'Developed client-facing web applications, RESTful API integrations, and internal analytics dashboards using JavaScript ES6+, React, and Node.js.',
    highlights: [
      'Engineered reusable UI component libraries reducing new project delivery timelines by 35%.',
      'Integrated Stripe, calendar scheduling, and automated email/CRM notification pipelines.',
    ],
  },
  {
    id: 'exp-3',
    type: 'Internship',
    title: 'Web Engineering & Workspace Automation Intern',
    organization: 'CloudBridge Solutions',
    period: '2020 – 2021',
    location: 'On-site',
    summary:
      'Assisted senior engineers in building responsive HTML5/CSS3 templates, JavaScript utilities, and automated Google Workspace reporting scripts.',
    highlights: [
      'Automated weekly client KPI PDF generation using Google Apps Script triggers.',
      'Contributed responsive accessibility fixes across 12+ client marketing sites.',
    ],
  },
  {
    id: 'exp-4',
    type: 'Education',
    title: 'Bachelor of Science in Computer Science',
    organization: 'Institute of Engineering & Technology',
    period: '2017 – 2021',
    location: 'Honors Graduate',
    summary:
      'Focused on software architecture, database management systems, web technologies, and algorithmic problem solving.',
    highlights: [
      'Capstone Project: Real-time Automated Inventory & Scheduling Engine for SMBs.',
      'Led the University Web Engineering Study Circle.',
    ],
  },
  {
    id: 'exp-5',
    type: 'Certification',
    title: 'Meta Front-End & React Professional Certificate',
    organization: 'Meta / Coursera',
    period: '2023',
    location: 'Verified Credential',
    summary:
      'Comprehensive training in modern React.js patterns, accessible semantic HTML5, responsive CSS architecture, and front-end performance.',
    highlights: ['Component composition & state architecture', 'WCAG AA accessibility standards'],
  },
  {
    id: 'exp-6',
    type: 'Certification',
    title: 'Google Workspace & Apps Script Automation Specialist',
    organization: 'Cloud & Workspace Developer Track',
    period: '2022',
    location: 'Verified Credential',
    summary:
      'Deep expertise in Apps Script Web Apps, SpreadsheetApp batch optimization, REST API webhooks, and Workspace security scopes.',
    highlights: ['High-throughput batch sheet operations', 'Automated trigger & webhook orchestration'],
  },
  {
    id: 'exp-7',
    type: 'Achievement',
    title: '1,200+ Manual Hours Saved Annually Across Client Teams',
    organization: 'Automation Engineering Milestone',
    period: '2025',
    location: 'Production Impact',
    summary:
      'Replaced repetitive copy-paste spreadsheet workflows across 15+ small businesses with deterministic Apps Script + React portals.',
    highlights: ['99.9% uptime across deployed Web App endpoints', 'Zero recurring SaaS licensing overhead'],
  },
  {
    id: 'exp-8',
    type: 'Achievement',
    title: 'Top-Rated Delivery Across 45+ Production Launches',
    organization: 'International Client Portfolio',
    period: '2021 – 2026',
    location: 'Verified Client Outcomes',
    summary:
      'Maintained a 98% client satisfaction benchmark across corporate websites, e-commerce builds, and AI-enhanced business tools.',
    highlights: ['Sub-2s first contentful paint on mobile', 'End-to-end documentation & training'],
  },
];
