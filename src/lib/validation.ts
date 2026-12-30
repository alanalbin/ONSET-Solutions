import { z } from "zod";

export const enquirySchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(120),
  companyName: z.string().trim().max(150).optional().default(""),
  email: z.string().trim().email("Please enter a valid email address").max(180),
  phone: z.string().trim().min(7, "Please enter a valid phone number").max(40),
  industry: z.string().trim().min(2, "Please select an industry").max(80),
  solutionType: z.string().trim().min(2, "Please select a solution type").max(100),
  description: z.string().trim().min(10, "Please tell us a bit more about your project").max(3000),
  budget: z.string().trim().min(1, "Please select an estimated budget").max(80),
  preferredContact: z.enum(["Email", "Phone", "WhatsApp"]),
});

export const enquiryUpdateSchema = z.object({
  status: z.enum(["New", "Contacted", "In Progress", "Completed"]).optional(),
  notes: z.string().max(2000).optional(),
});

export const projectSchema = z.object({
  title: z.string().trim().min(2).max(160),
  client: z.string().trim().max(140).optional().default(""),
  industry: z.string().trim().min(2).max(80),
  category: z.string().trim().min(2).max(80),
  shortDescription: z.string().trim().min(10).max(500),
  challenge: z.string().trim().max(1500).optional().default(""),
  solution: z.string().trim().max(1500).optional().default(""),
  outcomes: z.array(z.string().trim().min(1).max(300)).max(8).optional().default([]),
  technologies: z.array(z.string().trim().min(1).max(60)).max(15).optional().default([]),
  imageUrl: z.string().trim().min(1).max(500),
  liveUrl: z.string().trim().max(500).optional().default(""),
  featured: z.boolean().optional().default(true),
  year: z.string().trim().max(10).optional().default("2026"),
  order: z.number().int().min(0).max(999).optional(),
});

export const serviceSchema = z.object({
  number: z.string().trim().min(1).max(10),
  title: z.string().trim().min(2).max(120),
  shortDescription: z.string().trim().min(5).max(400),
  fullDescription: z.string().trim().min(5).max(1500),
  icon: z.string().trim().min(1).max(40).default("globe"),
  accent: z.enum(["blue", "emerald", "cyan", "indigo", "violet", "teal"]).default("blue"),
  deliverables: z.array(z.string().trim().min(1).max(120)).min(1).max(12),
  timeline: z.string().trim().min(1).max(60).default("2–5 weeks"),
  order: z.number().int().min(0).max(999).optional(),
});

export const industrySchema = z.object({
  name: z.string().trim().min(2).max(100),
  tagline: z.string().trim().min(2).max(200),
  description: z.string().trim().min(5).max(800),
  icon: z.string().trim().min(1).max(40).default("building2"),
  accent: z.enum(["blue", "emerald", "cyan", "indigo", "amber", "teal"]).default("emerald"),
  capabilities: z.array(z.string().trim().min(1).max(120)).min(1).max(12),
  metricLabel: z.string().trim().max(80).optional().default(""),
  metricValue: z.string().trim().max(40).optional().default(""),
  order: z.number().int().min(0).max(999).optional(),
});

export const contentUpdateSchema = z.object({
  brandName: z.string().trim().min(2).max(80).optional(),
  brandTagline: z.string().trim().max(120).optional(),
  heroBadge: z.string().trim().max(80).optional(),
  heroHeadline: z.string().trim().min(5).max(200).optional(),
  heroSubheading: z.string().trim().min(10).max(500).optional(),
  primaryCtaLabel: z.string().trim().min(2).max(60).optional(),
  secondaryCtaLabel: z.string().trim().min(2).max(60).optional(),
  industriesHeadline: z.string().trim().max(160).optional(),
  industriesSubheading: z.string().trim().max(400).optional(),
  projectsHeadline: z.string().trim().max(160).optional(),
  projectsSubheading: z.string().trim().max(400).optional(),
  processHeadline: z.string().trim().max(160).optional(),
  processSubheading: z.string().trim().max(400).optional(),
  contactHeadline: z.string().trim().max(160).optional(),
  contactSubheading: z.string().trim().max(400).optional(),
  email: z.string().trim().email().max(180).optional(),
  phone: z.string().trim().max(40).optional(),
  whatsappNumber: z.string().trim().max(30).optional(),
  whatsappDefaultMessage: z.string().trim().max(300).optional(),
  address: z.string().trim().max(300).optional(),
  officeHours: z.string().trim().max(120).optional(),
  mapEmbedUrl: z.string().trim().max(600).optional(),
  footerDescription: z.string().trim().max(400).optional(),
  stats: z
    .array(
      z.object({
        id: z.string().min(1).max(60),
        value: z.number().min(0).max(1000000),
        suffix: z.string().max(10),
        label: z.string().min(1).max(80),
      })
    )
    .max(6)
    .optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});
