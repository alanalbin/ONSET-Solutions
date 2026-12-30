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
import { getSupabaseAdmin, getSupabasePublic } from "@/lib/supabase";

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "onset-data")
  : path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "onset-db.json");

let writeQueue: Promise<void> = Promise.resolve();
let memoryCache: DatabaseSchema | null = null;

// --- Row mappers for Supabase Postgres ---
function mapServiceRow(row: Record<string, unknown>): ServiceItem {
  return {
    id: String(row.id),
    number: String(row.number),
    slug: String(row.slug),
    title: String(row.title),
    shortDescription: String(row.short_description),
    fullDescription: String(row.full_description),
    icon: String(row.icon ?? "globe"),
    accent: (row.accent as ServiceItem["accent"]) ?? "blue",
    deliverables: Array.isArray(row.deliverables) ? (row.deliverables as string[]) : [],
    timeline: String(row.timeline ?? "2–4 weeks"),
    order: Number(row.sort_order ?? 0),
  };
}

function mapIndustryRow(row: Record<string, unknown>): IndustrySolution {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    tagline: String(row.tagline),
    description: String(row.description),
    icon: String(row.icon ?? "building2"),
    accent: (row.accent as IndustrySolution["accent"]) ?? "emerald",
    capabilities: Array.isArray(row.capabilities) ? (row.capabilities as string[]) : [],
    metricLabel: String(row.metric_label ?? ""),
    metricValue: String(row.metric_value ?? ""),
    order: Number(row.sort_order ?? 0),
  };
}

function mapProjectRow(row: Record<string, unknown>): ProjectItem {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    client: String(row.client ?? ""),
    industry: String(row.industry),
    category: String(row.category),
    shortDescription: String(row.short_description),
    challenge: String(row.challenge ?? ""),
    solution: String(row.solution ?? ""),
    outcomes: Array.isArray(row.outcomes) ? (row.outcomes as string[]) : [],
    technologies: Array.isArray(row.technologies) ? (row.technologies as string[]) : [],
    imageUrl: String(row.image_url),
    liveUrl: String(row.live_url ?? ""),
    featured: Boolean(row.featured),
    year: String(row.year ?? "2026"),
    order: Number(row.sort_order ?? 0),
  };
}

function mapEnquiryRow(row: Record<string, unknown>): EnquiryItem {
  return {
    id: String(row.id),
    fullName: String(row.full_name),
    companyName: String(row.company_name ?? ""),
    email: String(row.email),
    phone: String(row.phone),
    industry: String(row.industry),
    solutionType: String(row.solution_type),
    description: String(row.description),
    budget: String(row.budget),
    preferredContact: (row.preferred_contact as EnquiryItem["preferredContact"]) ?? "WhatsApp",
    status: (row.status as EnquiryStatus) ?? "New",
    notes: String(row.notes ?? ""),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapNotificationRow(row: Record<string, unknown>): NotificationLog {
  return {
    id: String(row.id),
    enquiryId: String(row.enquiry_id ?? ""),
    recipient: String(row.recipient),
    subject: String(row.subject),
    channel: (row.channel as NotificationLog["channel"]) ?? "log",
    status: (row.status as NotificationLog["status"]) ?? "logged",
    createdAt: String(row.created_at),
  };
}

// --- Local JSON fallback (dev / zero-config) ---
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
      // Read-only filesystem fallback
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
      // Read-only filesystem fallback
    }
  });
  writeQueue = run.catch(() => {});
  await run;
  return result;
}

// --- Public Site Data ---
export async function getPublicSiteData(): Promise<PublicSitePayload> {
  const sb = getSupabaseAdmin() ?? getSupabasePublic();
  if (sb) {
    try {
      const [contentRes, srvRes, indRes, prjRes] = await Promise.all([
        sb.from("site_content").select("data").eq("id", "primary").maybeSingle(),
        sb.from("services").select("*").order("sort_order", { ascending: true }),
        sb.from("industries").select("*").order("sort_order", { ascending: true }),
        sb.from("projects").select("*").order("sort_order", { ascending: true }),
      ]);
      if (!contentRes.error && !srvRes.error && !indRes.error && !prjRes.error) {
        return {
          content: (contentRes.data?.data as SiteContent) ?? DEFAULT_SITE_CONTENT,
          services: (srvRes.data ?? []).map((r) => mapServiceRow(r as Record<string, unknown>)),
          industries: (indRes.data ?? []).map((r) => mapIndustryRow(r as Record<string, unknown>)),
          projects: (prjRes.data ?? []).map((r) => mapProjectRow(r as Record<string, unknown>)),
        };
      }
    } catch {
      // Fall through to local seed
    }
  }

  const db = await readDb();
  return {
    content: db.content,
    services: [...db.services].sort((a, b) => a.order - b.order),
    industries: [...db.industries].sort((a, b) => a.order - b.order),
    projects: [...db.projects].sort((a, b) => a.order - b.order),
  };
}

// --- Admin Account Lookup ---
export async function getAdminByEmail(email: string) {
  const normalized = email.trim().toLowerCase();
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

  const db = await readDb();
  return db.admins.find((a) => a.email.toLowerCase() === normalized) ?? null;
}

// --- Site Content ---
export async function getSiteContent(): Promise<SiteContent> {
  const sb = getSupabaseAdmin() ?? getSupabasePublic();
  if (sb) {
    const { data, error } = await sb.from("site_content").select("data").eq("id", "primary").maybeSingle();
    if (!error && data?.data) return data.data as SiteContent;
  }
  const db = await readDb();
  return db.content;
}

export async function updateSiteContent(patch: Partial<SiteContent>): Promise<SiteContent> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const current = await getSiteContent();
    const merged: SiteContent = {
      ...current,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    const { error } = await sb
      .from("site_content")
      .upsert({ id: "primary", data: merged, updated_at: merged.updatedAt });
    if (error) throw new Error(error.message);
    return merged;
  }

  return mutateDb((db) => {
    db.content = { ...db.content, ...patch, updatedAt: new Date().toISOString() };
    return db.content;
  });
}

// --- Services ---
export async function listServices(): Promise<ServiceItem[]> {
  const sb = getSupabaseAdmin() ?? getSupabasePublic();
  if (sb) {
    const { data, error } = await sb.from("services").select("*").order("sort_order", { ascending: true });
    if (!error && data) return data.map((r) => mapServiceRow(r as Record<string, unknown>));
  }
  const db = await readDb();
  return [...db.services].sort((a, b) => a.order - b.order);
}

export async function createService(
  input: Omit<ServiceItem, "id" | "slug" | "order"> & { order?: number }
): Promise<ServiceItem> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const id = `srv-${crypto.randomUUID().slice(0, 8)}`;
    const slug = `${slugify(input.title) || "service"}-${crypto.randomUUID().slice(0, 4)}`;
    const { data, error } = await sb
      .from("services")
      .insert({
        id,
        number: input.number,
        slug,
        title: input.title,
        short_description: input.shortDescription,
        full_description: input.fullDescription,
        icon: input.icon,
        accent: input.accent,
        deliverables: input.deliverables,
        timeline: input.timeline,
        sort_order: input.order ?? 99,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapServiceRow(data as Record<string, unknown>);
  }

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
  const sb = getSupabaseAdmin();
  if (sb) {
    const row: Record<string, unknown> = {};
    if (patch.number !== undefined) row.number = patch.number;
    if (patch.title !== undefined) row.title = patch.title;
    if (patch.shortDescription !== undefined) row.short_description = patch.shortDescription;
    if (patch.fullDescription !== undefined) row.full_description = patch.fullDescription;
    if (patch.icon !== undefined) row.icon = patch.icon;
    if (patch.accent !== undefined) row.accent = patch.accent;
    if (patch.deliverables !== undefined) row.deliverables = patch.deliverables;
    if (patch.timeline !== undefined) row.timeline = patch.timeline;
    if (patch.order !== undefined) row.sort_order = patch.order;
    const { data, error } = await sb.from("services").update(row).eq("id", id).select().maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapServiceRow(data as Record<string, unknown>) : null;
  }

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
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error, count } = await sb.from("services").delete({ count: "exact" }).eq("id", id);
    if (error) throw new Error(error.message);
    return (count ?? 0) > 0;
  }

  return mutateDb((db) => {
    const before = db.services.length;
    db.services = db.services.filter((s) => s.id !== id);
    return db.services.length < before;
  });
}

// --- Industries ---
export async function listIndustries(): Promise<IndustrySolution[]> {
  const sb = getSupabaseAdmin() ?? getSupabasePublic();
  if (sb) {
    const { data, error } = await sb.from("industries").select("*").order("sort_order", { ascending: true });
    if (!error && data) return data.map((r) => mapIndustryRow(r as Record<string, unknown>));
  }
  const db = await readDb();
  return [...db.industries].sort((a, b) => a.order - b.order);
}

export async function createIndustry(
  input: Omit<IndustrySolution, "id" | "slug" | "order"> & { order?: number }
): Promise<IndustrySolution> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const id = `ind-${crypto.randomUUID().slice(0, 8)}`;
    const slug = `${slugify(input.name) || "industry"}-${crypto.randomUUID().slice(0, 4)}`;
    const { data, error } = await sb
      .from("industries")
      .insert({
        id,
        slug,
        name: input.name,
        tagline: input.tagline,
        description: input.description,
        icon: input.icon,
        accent: input.accent,
        capabilities: input.capabilities,
        metric_label: input.metricLabel,
        metric_value: input.metricValue,
        sort_order: input.order ?? 99,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapIndustryRow(data as Record<string, unknown>);
  }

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
  const sb = getSupabaseAdmin();
  if (sb) {
    const row: Record<string, unknown> = {};
    if (patch.name !== undefined) row.name = patch.name;
    if (patch.tagline !== undefined) row.tagline = patch.tagline;
    if (patch.description !== undefined) row.description = patch.description;
    if (patch.icon !== undefined) row.icon = patch.icon;
    if (patch.accent !== undefined) row.accent = patch.accent;
    if (patch.capabilities !== undefined) row.capabilities = patch.capabilities;
    if (patch.metricLabel !== undefined) row.metric_label = patch.metricLabel;
    if (patch.metricValue !== undefined) row.metric_value = patch.metricValue;
    if (patch.order !== undefined) row.sort_order = patch.order;
    const { data, error } = await sb.from("industries").update(row).eq("id", id).select().maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapIndustryRow(data as Record<string, unknown>) : null;
  }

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
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error, count } = await sb.from("industries").delete({ count: "exact" }).eq("id", id);
    if (error) throw new Error(error.message);
    return (count ?? 0) > 0;
  }

  return mutateDb((db) => {
    const before = db.industries.length;
    db.industries = db.industries.filter((i) => i.id !== id);
    return db.industries.length < before;
  });
}

// --- Projects ---
export async function listProjects(): Promise<ProjectItem[]> {
  const sb = getSupabaseAdmin() ?? getSupabasePublic();
  if (sb) {
    const { data, error } = await sb.from("projects").select("*").order("sort_order", { ascending: true });
    if (!error && data) return data.map((r) => mapProjectRow(r as Record<string, unknown>));
  }
  const db = await readDb();
  return [...db.projects].sort((a, b) => a.order - b.order);
}

export async function createProject(
  input: Omit<ProjectItem, "id" | "slug" | "order"> & { order?: number }
): Promise<ProjectItem> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const id = `prj-${crypto.randomUUID().slice(0, 8)}`;
    const slug = `${slugify(input.title) || "project"}-${crypto.randomUUID().slice(0, 4)}`;
    const { data, error } = await sb
      .from("projects")
      .insert({
        id,
        slug,
        title: input.title,
        client: input.client,
        industry: input.industry,
        category: input.category,
        short_description: input.shortDescription,
        challenge: input.challenge,
        solution: input.solution,
        outcomes: input.outcomes,
        technologies: input.technologies,
        image_url: input.imageUrl,
        live_url: input.liveUrl ?? "",
        featured: input.featured,
        year: input.year,
        sort_order: input.order ?? 0,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapProjectRow(data as Record<string, unknown>);
  }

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
  const sb = getSupabaseAdmin();
  if (sb) {
    const row: Record<string, unknown> = {};
    if (patch.title !== undefined) row.title = patch.title;
    if (patch.client !== undefined) row.client = patch.client;
    if (patch.industry !== undefined) row.industry = patch.industry;
    if (patch.category !== undefined) row.category = patch.category;
    if (patch.shortDescription !== undefined) row.short_description = patch.shortDescription;
    if (patch.challenge !== undefined) row.challenge = patch.challenge;
    if (patch.solution !== undefined) row.solution = patch.solution;
    if (patch.outcomes !== undefined) row.outcomes = patch.outcomes;
    if (patch.technologies !== undefined) row.technologies = patch.technologies;
    if (patch.imageUrl !== undefined) row.image_url = patch.imageUrl;
    if (patch.liveUrl !== undefined) row.live_url = patch.liveUrl;
    if (patch.featured !== undefined) row.featured = patch.featured;
    if (patch.year !== undefined) row.year = patch.year;
    if (patch.order !== undefined) row.sort_order = patch.order;
    const { data, error } = await sb.from("projects").update(row).eq("id", id).select().maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapProjectRow(data as Record<string, unknown>) : null;
  }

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
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error, count } = await sb.from("projects").delete({ count: "exact" }).eq("id", id);
    if (error) throw new Error(error.message);
    return (count ?? 0) > 0;
  }

  return mutateDb((db) => {
    const before = db.projects.length;
    db.projects = db.projects.filter((p) => p.id !== id);
    return db.projects.length < before;
  });
}

// --- Enquiries ---
export async function listEnquiries(): Promise<EnquiryItem[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb.from("enquiries").select("*").order("created_at", { ascending: false });
    if (!error && data) return data.map((r) => mapEnquiryRow(r as Record<string, unknown>));
  }
  const db = await readDb();
  return [...db.enquiries].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function createEnquiry(
  input: Omit<EnquiryItem, "id" | "status" | "notes" | "createdAt" | "updatedAt">
): Promise<EnquiryItem> {
  const sb = getSupabaseAdmin() ?? getSupabasePublic();
  if (sb) {
    const id = `enq-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    // Public role only has INSERT grant (no SELECT), so return the constructed item when using public client
    const insertPayload = {
      id,
      full_name: input.fullName,
      company_name: input.companyName,
      email: input.email,
      phone: input.phone,
      industry: input.industry,
      solution_type: input.solutionType,
      description: input.description,
      budget: input.budget,
      preferred_contact: input.preferredContact,
      status: "New",
      notes: "",
    };
    const { error } = await sb.from("enquiries").insert(insertPayload);
    if (error) throw new Error(error.message);
    return {
      ...input,
      id,
      status: "New",
      notes: "",
      createdAt: now,
      updatedAt: now,
    };
  }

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
  const sb = getSupabaseAdmin();
  if (sb) {
    const row: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (patch.status !== undefined) row.status = patch.status;
    if (patch.notes !== undefined) row.notes = patch.notes;
    const { data, error } = await sb.from("enquiries").update(row).eq("id", id).select().maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapEnquiryRow(data as Record<string, unknown>) : null;
  }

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
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error, count } = await sb.from("enquiries").delete({ count: "exact" }).eq("id", id);
    if (error) throw new Error(error.message);
    return (count ?? 0) > 0;
  }

  return mutateDb((db) => {
    const before = db.enquiries.length;
    db.enquiries = db.enquiries.filter((e) => e.id !== id);
    return db.enquiries.length < before;
  });
}

// --- Notifications & Analytics ---
export async function logNotification(entry: Omit<NotificationLog, "id" | "createdAt">) {
  const sb = getSupabaseAdmin();
  if (sb) {
    const id = `notif-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    await sb.from("notification_logs").insert({
      id,
      enquiry_id: entry.enquiryId || null,
      recipient: entry.recipient,
      subject: entry.subject,
      channel: entry.channel,
      status: entry.status,
    });
    return { ...entry, id, createdAt: now };
  }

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
  const sb = getSupabaseAdmin();
  if (sb) {
    const [enqRes, prjCount, srvCount, indCount, notifRes] = await Promise.all([
      sb.from("enquiries").select("*").order("created_at", { ascending: false }),
      sb.from("projects").select("id", { count: "exact", head: true }),
      sb.from("services").select("id", { count: "exact", head: true }),
      sb.from("industries").select("id", { count: "exact", head: true }),
      sb.from("notification_logs").select("*").order("created_at", { ascending: false }).limit(12),
    ]);
    const enquiries = (enqRes.data ?? []).map((r) => mapEnquiryRow(r as Record<string, unknown>));
    const statusCounts: Record<EnquiryStatus, number> = { New: 0, Contacted: 0, "In Progress": 0, Completed: 0 };
    const industryCounts: Record<string, number> = {};
    const solutionCounts: Record<string, number> = {};
    for (const enq of enquiries) {
      statusCounts[enq.status] = (statusCounts[enq.status] ?? 0) + 1;
      industryCounts[enq.industry] = (industryCounts[enq.industry] ?? 0) + 1;
      solutionCounts[enq.solutionType] = (solutionCounts[enq.solutionType] ?? 0) + 1;
    }
    return {
      totals: {
        enquiries: enquiries.length,
        newEnquiries: statusCounts.New,
        inProgress: statusCounts["In Progress"],
        completed: statusCounts.Completed,
        projects: prjCount.count ?? 0,
        services: srvCount.count ?? 0,
        industries: indCount.count ?? 0,
      },
      statusCounts,
      industryBreakdown: Object.entries(industryCounts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
      solutionBreakdown: Object.entries(solutionCounts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
      recentNotifications: (notifRes.data ?? []).map((r) => mapNotificationRow(r as Record<string, unknown>)),
      recentEnquiries: enquiries.slice(0, 5),
    };
  }

  const db = await readDb();
  const statusCounts: Record<EnquiryStatus, number> = { New: 0, Contacted: 0, "In Progress": 0, Completed: 0 };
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
    industryBreakdown: Object.entries(industryCounts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
    solutionBreakdown: Object.entries(solutionCounts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
    recentNotifications: db.notifications.slice(0, 12),
    recentEnquiries: [...db.enquiries]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5),
  };
}
