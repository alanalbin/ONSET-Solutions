export type EnquiryStatus = "New" | "Contacted" | "In Progress" | "Completed";

export interface ServiceItem {
  id: string;
  number: string;
  slug: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  icon: string;
  accent: "blue" | "emerald" | "cyan" | "indigo" | "violet" | "teal";
  deliverables: string[];
  timeline: string;
  order: number;
}

export interface IndustrySolution {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  icon: string;
  accent: "blue" | "emerald" | "cyan" | "indigo" | "amber" | "teal";
  capabilities: string[];
  metricLabel: string;
  metricValue: string;
  order: number;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  client: string;
  industry: string;
  category: string;
  shortDescription: string;
  challenge: string;
  solution: string;
  outcomes: string[];
  technologies: string[];
  imageUrl: string;
  liveUrl?: string;
  featured: boolean;
  year: string;
  order: number;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
  duration: string;
  icon: string;
}

export interface StatCounter {
  id: string;
  value: number;
  suffix: string;
  label: string;
}

export interface SiteContent {
  brandName: string;
  brandTagline: string;
  heroBadge: string;
  heroHeadline: string;
  heroSubheading: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  industriesHeadline: string;
  industriesSubheading: string;
  projectsHeadline: string;
  projectsSubheading: string;
  processHeadline: string;
  processSubheading: string;
  contactHeadline: string;
  contactSubheading: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  address: string;
  officeHours: string;
  mapEmbedUrl: string;
  footerDescription: string;
  socialLinks: {
    linkedin?: string;
    github?: string;
    instagram?: string;
    x?: string;
  };
  stats: StatCounter[];
  processSteps: ProcessStep[];
  updatedAt: string;
}

export interface EnquiryItem {
  id: string;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  industry: string;
  solutionType: string;
  description: string;
  budget: string;
  preferredContact: "Email" | "Phone" | "WhatsApp";
  status: EnquiryStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationLog {
  id: string;
  enquiryId: string;
  recipient: string;
  subject: string;
  channel: "email" | "log";
  status: "sent" | "logged" | "failed";
  createdAt: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "admin";
  passwordHash: string;
  createdAt: string;
}

export interface DatabaseSchema {
  content: SiteContent;
  services: ServiceItem[];
  industries: IndustrySolution[];
  projects: ProjectItem[];
  enquiries: EnquiryItem[];
  notifications: NotificationLog[];
  admins: AdminUser[];
}

export interface PublicSitePayload {
  content: SiteContent;
  services: ServiceItem[];
  industries: IndustrySolution[];
  projects: ProjectItem[];
}
