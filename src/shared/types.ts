export type ThemeMode = 'dark' | 'light';

export type ProjectCategory =
  | 'All Projects'
  | 'Business Websites'
  | 'E-commerce Websites'
  | 'Restaurant Websites'
  | 'React Applications'
  | 'Automation Projects';

export type PreviewTemplate =
  | 'ecommerce'
  | 'corporate'
  | 'restaurant'
  | 'dental'
  | 'realestate'
  | 'salon'
  | 'automation'
  | 'custom';

export interface Project {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'All Projects'>;
  secondaryCategory?: Exclude<ProjectCategory, 'All Projects'>;
  description: string;
  challenge: string;
  solution: string;
  impactMetric: string;
  techStack: string[];
  imageUrl: string;
  previewTemplate: PreviewTemplate;
  demoUrl: string;
  featured: boolean;
  createdAt: string;
}

export type SkillCategory = 'Frontend & UI' | 'Backend & API' | 'Automation & AI';

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  proficiency: number;
  yearsLabel: string;
}

export interface Service {
  id: string;
  number: string;
  title: string;
  icon: string;
  description: string;
  deliverables: string[];
  timeline: string;
}

export type ExperienceType = 'Experience' | 'Internship' | 'Education' | 'Certification' | 'Achievement';

export interface ExperienceItem {
  id: string;
  type: ExperienceType;
  title: string;
  organization: string;
  period: string;
  location: string;
  summary: string;
  highlights: string[];
}

export interface Testimonial {
  id: string;
  name: string;
  designation: string;
  company: string;
  rating: number;
  review: string;
  avatarUrl: string;
  projectType: string;
}

export type ContactStatus = 'New' | 'Reviewed' | 'Replied' | 'Archived';

export interface ContactMessage {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  budget: string;
  message: string;
  status: ContactStatus;
  createdAt: string;
}

export interface SiteSettings {
  name: string;
  roleTitle: string;
  tagline: string;
  heroIntro: string;
  aboutHeadline: string;
  aboutBody: string;
  aboutSecondary: string;
  heroImageUrl: string;
  aboutImageUrl: string;
  email: string;
  whatsappNumber: string;
  locationLabel: string;
  availabilityLabel: string;
  linkedinUrl: string;
  githubUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  metricsProjects: string;
  metricsAutomations: string;
  metricsExperience: string;
  metricsSatisfaction: string;
}

export interface GoogleSheetsIntegrationPublic {
  enabled: boolean;
  appsScriptUrl: string;
  spreadsheetId: string;
  hasAdminSecret: boolean;
  lastSyncedAt: string | null;
}

export interface PortfolioData {
  settings: SiteSettings;
  skills: Skill[];
  services: Service[];
  projects: Project[];
  testimonials: Testimonial[];
  experience: ExperienceItem[];
  integration: GoogleSheetsIntegrationPublic;
}

export interface AdminStats {
  totalProjects: number;
  totalMessages: number;
  unreadMessages: number;
  totalTestimonials: number;
  totalServices: number;
  totalSkills: number;
  sheetsConnected: boolean;
}

export interface AuthStatus {
  authenticated: boolean;
  needsSetup: boolean;
  usingEnvPassword: boolean;
}
