import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import type {
  DatabaseSchema,
  EnquiryItem,
  EnquiryStatus,
  IndustrySolution,
  NotificationLog,
  ProjectItem,
  PublicSitePayload,
  ServiceItem,
  SiteContent,
} from "@/types";
import {
  DEFAULT_ENQUIRIES,
  DEFAULT_INDUSTRIES,
  DEFAULT_NOTIFICATIONS,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
} from "@/lib/defaults";
import { hashPassword } from "@/lib/auth";
import { slugify } from "@/lib/utils";

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "onset-data")
  : path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "onset-db.json");

let writeQueue: Promise<void> = Promise.resolve();
let memoryCache: DatabaseSchema | null = null;

function buildInitialSeed(): DatabaseSchema {
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@onsetsolutions.in").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "OnSet@2026!";

  return {
    content: DEFAULT_SITE_CONTENT,
    services: DEFAULT_SERVICES,
    industries: DEFAULT_INDUSTRIES,
    projects: DEFAULT_PROJECTS,
    enquiries: DEFAULT_ENQUIRIES,
    notifications: DEFAULT_NOTIFICATIONS,
    admins: [
      {
        id: "admin-primary",
        email: adminEmail,
        name: "OnSet Administrator",
        role: "admin",
        passwordHash: hashPassword(adminPassword),
        createdAt: new Date().toISOString(),
      },
    ],
  };
}

async function ensureDbFile(): Promise<DatabaseSchema> {
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as DatabaseSchema;
    memoryCache = parsed;
    return parsed;
  } catch {
    const seed = memoryCache ?? buildInitialSeed();
    memoryCache = seed;
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      const tmpFile = `${DB_FILE}.${process.pid}.tmp`;
      await fs.writeFile(tmpFile, JSON.stringify(seed, null, 2), "utf8");
      await fs.rename(tmpFile, DB_FILE);
    } catch {
      // Read-only filesystem fallback: continue cleanly in memory
    }
    return seed;
  }
}

async function readDb(): Promise<DatabaseSchema> {
  return ensureDbFile();
}

async function mutateDb<T>(mutator: (db: DatabaseSchema) => T | Promise<T>): Promise<T> {
  let result!: T;
  const run = writeQueue.then(async () => {
    const db = await ensureDbFile();
    result = await mutator(db);
    memoryCache = db;
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      const tmpFile = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
      await fs.writeFile(tmpFile, JSON.stringify(db, null, 2), "utf8");
      await fs.rename(tmpFile, DB_FILE);
    } catch {
      // Read-only filesystem fallback: keep updated state in memory
    }
  });
  writeQueue = run.catch(() => {});
  await run;
  return result;
}

export async function getPublicSiteData(): Promise<PublicSitePayload> {
  const db = await readDb();
  return {
    content: db.content,
    services: [...db.services].sort((a, b) => a.order - b.order),
    industries: [...db.industries].sort((a, b) => a.order - b.order),
    projects: [...db.projects].sort((a, b) => a.order - b.order),
  };
}

export async function getAdminByEmail(email: string) {
  const db = await readDb();
  const normalized = email.trim().toLowerCase();
  const found = db.admins.find((a) => a.email.toLowerCase() === normalized);
  if (found) return found;

  // Keep env-configured admin usable if updated after initial seed
  const envEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  if (envEmail && normalized === envEmail && process.env.ADMIN_PASSWORD) {
    return {
      id: "admin-env",
      email: envEmail,
      name: "OnSet Administrator",
      role: "admin" as const,
      passwordHash: hashPassword(process.env.ADMIN_PASSWORD),
      createdAt: new Date().toISOString(),
    };
  }
  return null;
}

export async function getSiteContent(): Promise<SiteContent> {
  const db = await readDb();
  return db.content;
}

export async function updateSiteContent(patch: Partial<SiteContent>): Promise<SiteContent> {
  return mutateDb((db) => {
    db.content = {
      ...db.content,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    return db.content;
  });
}

// --- Services ---
export async function listServices(): Promise<ServiceItem[]> {
  const db = await readDb();
  return [...db.services].sort((a, b) => a.order - b.order);
}

export async function createService(
  input: Omit<ServiceItem, "id" | "slug" | "order"> & { order?: number }
): Promise<ServiceItem> {
  return mutateDb((db) => {
    const item: ServiceItem = {
      ...input,
      id: `srv-${crypto.randomUUID().slice(0, 8)}`,
      slug: slugify(input.title) || `service-${Date.now()}`,
      order: input.order ?? db.services.length + 1,
    };
    db.services.push(item);
    return item;
  });
}

export async function updateService(
  id: string,
  patch: Partial<Omit<ServiceItem, "id">>
): Promise<ServiceItem | null> {
  return mutateDb((db) => {
    const idx = db.services.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    const updated: ServiceItem = {
      ...db.services[idx],
      ...patch,
      slug: patch.title ? slugify(patch.title) || db.services[idx].slug : db.services[idx].slug,
    };
    db.services[idx] = updated;
    return updated;
  });
}

export async function deleteService(id: string): Promise<boolean> {
  return mutateDb((db) => {
    const before = db.services.length;
    db.services = db.services.filter((s) => s.id !== id);
    return db.services.length < before;
  });
}

// --- Industries ---
export async function listIndustries(): Promise<IndustrySolution[]> {
  const db = await readDb();
  return [...db.industries].sort((a, b) => a.order - b.order);
}

export async function createIndustry(
  input: Omit<IndustrySolution, "id" | "slug" | "order"> & { order?: number }
): Promise<IndustrySolution> {
  return mutateDb((db) => {
    const item: IndustrySolution = {
      ...input,
      id: `ind-${crypto.randomUUID().slice(0, 8)}`,
      slug: slugify(input.name) || `industry-${Date.now()}`,
      order: input.order ?? db.industries.length + 1,
    };
    db.industries.push(item);
    return item;
  });
}

export async function updateIndustry(
  id: string,
  patch: Partial<Omit<IndustrySolution, "id">>
): Promise<IndustrySolution | null> {
  return mutateDb((db) => {
    const idx = db.industries.findIndex((i) => i.id === id);
    if (idx === -1) return null;
    const updated: IndustrySolution = {
      ...db.industries[idx],
      ...patch,
      slug: patch.name ? slugify(patch.name) || db.industries[idx].slug : db.industries[idx].slug,
    };
    db.industries[idx] = updated;
    return updated;
  });
}

export async function deleteIndustry(id: string): Promise<boolean> {
  return mutateDb((db) => {
    const before = db.industries.length;
    db.industries = db.industries.filter((i) => i.id !== id);
    return db.industries.length < before;
  });
}

// --- Projects ---
export async function listProjects(): Promise<ProjectItem[]> {
  const db = await readDb();
  return [...db.projects].sort((a, b) => a.order - b.order);
}

export async function createProject(
  input: Omit<ProjectItem, "id" | "slug" | "order"> & { order?: number }
): Promise<ProjectItem> {
  return mutateDb((db) => {
    const item: ProjectItem = {
      ...input,
      id: `prj-${crypto.randomUUID().slice(0, 8)}`,
      slug: slugify(input.title) || `project-${Date.now()}`,
      order: input.order ?? db.projects.length + 1,
    };
    db.projects.unshift(item);
    return item;
  });
}

export async function updateProject(
  id: string,
  patch: Partial<Omit<ProjectItem, "id">>
): Promise<ProjectItem | null> {
  return mutateDb((db) => {
    const idx = db.projects.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    const updated: ProjectItem = {
      ...db.projects[idx],
      ...patch,
      slug: patch.title ? slugify(patch.title) || db.projects[idx].slug : db.projects[idx].slug,
    };
    db.projects[idx] = updated;
    return updated;
  });
}

export async function deleteProject(id: string): Promise<boolean> {
  return mutateDb((db) => {
    const before = db.projects.length;
    db.projects = db.projects.filter((p) => p.id !== id);
    return db.projects.length < before;
  });
}

// --- Enquiries ---
export async function listEnquiries(): Promise<EnquiryItem[]> {
  const db = await readDb();
  return [...db.enquiries].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function createEnquiry(
  input: Omit<EnquiryItem, "id" | "status" | "notes" | "createdAt" | "updatedAt">
): Promise<EnquiryItem> {
  return mutateDb((db) => {
    const now = new Date().toISOString();
    const item: EnquiryItem = {
      ...input,
      id: `enq-${crypto.randomUUID().slice(0, 8)}`,
      status: "New",
      notes: "",
      createdAt: now,
      updatedAt: now,
    };
    db.enquiries.unshift(item);
    return item;
  });
}

export async function updateEnquiry(
  id: string,
  patch: { status?: EnquiryStatus; notes?: string }
): Promise<EnquiryItem | null> {
  return mutateDb((db) => {
    const idx = db.enquiries.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    const updated: EnquiryItem = {
      ...db.enquiries[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    db.enquiries[idx] = updated;
    return updated;
  });
}

export async function deleteEnquiry(id: string): Promise<boolean> {
  return mutateDb((db) => {
    const before = db.enquiries.length;
    db.enquiries = db.enquiries.filter((e) => e.id !== id);
    return db.enquiries.length < before;
  });
}

// --- Notifications & Analytics ---
export async function logNotification(entry: Omit<NotificationLog, "id" | "createdAt">) {
  return mutateDb((db) => {
    const item: NotificationLog = {
      ...entry,
      id: `notif-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
    };
    db.notifications.unshift(item);
    if (db.notifications.length > 100) {
      db.notifications = db.notifications.slice(0, 100);
    }
    return item;
  });
}

export async function getAnalyticsSummary() {
  const db = await readDb();
  const statusCounts: Record<EnquiryStatus, number> = {
    New: 0,
    Contacted: 0,
    "In Progress": 0,
    Completed: 0,
  };
  const industryCounts: Record<string, number> = {};
  const solutionCounts: Record<string, number> = {};

  for (const enq of db.enquiries) {
    statusCounts[enq.status] = (statusCounts[enq.status] ?? 0) + 1;
    industryCounts[enq.industry] = (industryCounts[enq.industry] ?? 0) + 1;
    solutionCounts[enq.solutionType] = (solutionCounts[enq.solutionType] ?? 0) + 1;
  }

  return {
    totals: {
      enquiries: db.enquiries.length,
      newEnquiries: statusCounts.New,
      inProgress: statusCounts["In Progress"],
      completed: statusCounts.Completed,
      projects: db.projects.length,
      services: db.services.length,
      industries: db.industries.length,
    },
    statusCounts,
    industryBreakdown: Object.entries(industryCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
    solutionBreakdown: Object.entries(solutionCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
    recentNotifications: db.notifications.slice(0, 12),
    recentEnquiries: [...db.enquiries]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5),
  };
}
