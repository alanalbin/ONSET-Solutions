"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Inbox,
  FolderKanban,
  Layers,
  Building2,
  FileText,
  LogOut,
  ExternalLink,
  Plus,
  Pencil,
  Trash2,
  Search,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Sun,
  Moon,
  Bell,
  X,
  Save,
  Menu,
} from "lucide-react";
import { BrandLogo, BrandMark } from "@/components/BrandMark";
import { useTheme } from "@/components/ThemeProvider";
import { buildWhatsAppUrl, csvEscape, formatDate, formatDateTime } from "@/lib/utils";
import type {
  EnquiryItem,
  EnquiryStatus,
  IndustrySolution,
  NotificationLog,
  ProjectItem,
  ServiceItem,
  SiteContent,
} from "@/types";

type TabId = "overview" | "enquiries" | "projects" | "services" | "industries" | "content";

interface AnalyticsData {
  totals: {
    enquiries: number;
    newEnquiries: number;
    inProgress: number;
    completed: number;
    projects: number;
    services: number;
    industries: number;
  };
  statusCounts: Record<EnquiryStatus, number>;
  industryBreakdown: Array<{ name: string; count: number }>;
  solutionBreakdown: Array<{ name: string; count: number }>;
  recentNotifications: NotificationLog[];
}

interface AdminDashboardProps {
  adminUser: { name: string; email: string };
  initialContent: SiteContent;
  initialServices: ServiceItem[];
  initialIndustries: IndustrySolution[];
  initialProjects: ProjectItem[];
  initialEnquiries: EnquiryItem[];
  initialAnalytics: AnalyticsData;
}

const STATUS_STYLES: Record<EnquiryStatus, string> = {
  New: "bg-[#1d1d1f] text-white border-[#1d1d1f] dark:bg-[#f5f5f7] dark:text-[#09090b] dark:border-[#f5f5f7]",
  Contacted: "bg-black/[0.06] text-[#3a3a3c] border-black/15 dark:bg-white/[0.12] dark:text-[#f5f5f7] dark:border-white/20",
  "In Progress": "bg-black/[0.04] text-[#515154] border-black/10 dark:bg-white/[0.07] dark:text-[#d1d1d6] dark:border-white/15",
  Completed: "bg-transparent text-[#6e6e73] border-black/10 dark:text-[#a1a1a6] dark:border-white/12",
};

const NAV_ITEMS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "enquiries", label: "Enquiries", icon: Inbox },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "services", label: "Services", icon: Layers },
  { id: "industries", label: "Industries", icon: Building2 },
  { id: "content", label: "Site Content", icon: FileText },
];

export function AdminDashboardClient({
  adminUser,
  initialContent,
  initialServices,
  initialIndustries,
  initialProjects,
  initialEnquiries,
  initialAnalytics,
}: AdminDashboardProps) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [tab, setTab] = useState<TabId>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [content, setContent] = useState<SiteContent>(initialContent);
  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [industries, setIndustries] = useState<IndustrySolution[]>(initialIndustries);
  const [projects, setProjects] = useState<ProjectItem[]>(initialProjects);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>(initialEnquiries);
  const [notifications] = useState<NotificationLog[]>(initialAnalytics.recentNotifications);

  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  // Derived live analytics
  const analytics = useMemo(() => {
    const statusCounts: Record<EnquiryStatus, number> = {
      New: 0,
      Contacted: 0,
      "In Progress": 0,
      Completed: 0,
    };
    const indMap: Record<string, number> = {};
    for (const e of enquiries) {
      statusCounts[e.status] = (statusCounts[e.status] ?? 0) + 1;
      indMap[e.industry] = (indMap[e.industry] ?? 0) + 1;
    }
    return {
      statusCounts,
      industryBreakdown: Object.entries(indMap)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count),
    };
  }, [enquiries]);

  // --- Enquiry filters & detail ---
  const [enquiryQuery, setEnquiryQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | EnquiryStatus>("All");
  const [activeEnquiry, setActiveEnquiry] = useState<EnquiryItem | null>(null);

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((e) => {
      if (statusFilter !== "All" && e.status !== statusFilter) return false;
      if (!enquiryQuery.trim()) return true;
      const q = enquiryQuery.toLowerCase();
      return (
        e.fullName.toLowerCase().includes(q) ||
        e.companyName.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.industry.toLowerCase().includes(q) ||
        e.solutionType.toLowerCase().includes(q)
      );
    });
  }, [enquiries, enquiryQuery, statusFilter]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const handleUpdateEnquiry = async (id: string, patch: { status?: EnquiryStatus; notes?: string }) => {
    const res = await fetch(`/api/enquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) return showToast(data.error || "Update failed", "error");
    setEnquiries((prev) => prev.map((e) => (e.id === id ? data.enquiry : e)));
    if (activeEnquiry?.id === id) setActiveEnquiry(data.enquiry);
    showToast("Enquiry updated");
  };

  const handleDeleteEnquiry = async (id: string) => {
    if (!confirm("Delete this enquiry permanently?")) return;
    const res = await fetch(`/api/enquiries/${id}`, { method: "DELETE" });
    if (!res.ok) return showToast("Delete failed", "error");
    setEnquiries((prev) => prev.filter((e) => e.id !== id));
    if (activeEnquiry?.id === id) setActiveEnquiry(null);
    showToast("Enquiry deleted");
  };

  const exportEnquiriesCsv = () => {
    const headers = [
      "ID",
      "Name",
      "Company",
      "Email",
      "Phone",
      "Industry",
      "Solution",
      "Budget",
      "Preferred Contact",
      "Status",
      "Date",
      "Description",
    ];
    const rows = filteredEnquiries.map((e) =>
      [
        e.id,
        e.fullName,
        e.companyName,
        e.email,
        e.phone,
        e.industry,
        e.solutionType,
        e.budget,
        e.preferredContact,
        e.status,
        e.createdAt,
        e.description,
      ]
        .map((v) => csvEscape(String(v ?? "")))
        .join(",")
    );
    const blob = new Blob([[headers.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `onset-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // --- Project Editor Modal ---
  const [projectDraft, setProjectDraft] = useState<{
    id?: string;
    title: string;
    client: string;
    industry: string;
    category: string;
    shortDescription: string;
    challenge: string;
    solution: string;
    outcomesText: string;
    technologiesText: string;
    imageUrl: string;
    liveUrl: string;
    year: string;
    featured: boolean;
  } | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const openNewProject = () =>
    setProjectDraft({
      title: "",
      client: "",
      industry: industries[0]?.name || "Healthcare",
      category: "Healthcare",
      shortDescription: "",
      challenge: "",
      solution: "",
      outcomesText: "",
      technologiesText: "Next.js, TypeScript, Tailwind CSS",
      imageUrl: "/images/projects/ecommerce-platform.jpg",
      liveUrl: "",
      year: "2026",
      featured: true,
    });

  const openEditProject = (p: ProjectItem) =>
    setProjectDraft({
      id: p.id,
      title: p.title,
      client: p.client,
      industry: p.industry,
      category: p.category,
      shortDescription: p.shortDescription,
      challenge: p.challenge,
      solution: p.solution,
      outcomesText: p.outcomes.join("\n"),
      technologiesText: p.technologies.join(", "),
      imageUrl: p.imageUrl,
      liveUrl: p.liveUrl || "",
      year: p.year,
      featured: p.featured,
    });

  const handleImageUpload = async (file: File) => {
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Upload failed", "error");
        return;
      }
      setProjectDraft((prev) => (prev ? { ...prev, imageUrl: data.url } : null));
      showToast("Image uploaded successfully");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectDraft) return;
    const payload = {
      title: projectDraft.title,
      client: projectDraft.client,
      industry: projectDraft.industry,
      category: projectDraft.category,
      shortDescription: projectDraft.shortDescription,
      challenge: projectDraft.challenge,
      solution: projectDraft.solution,
      outcomes: projectDraft.outcomesText.split("\n").map((s) => s.trim()).filter(Boolean),
      technologies: projectDraft.technologiesText.split(",").map((s) => s.trim()).filter(Boolean),
      imageUrl: projectDraft.imageUrl,
      liveUrl: projectDraft.liveUrl,
      year: projectDraft.year,
      featured: projectDraft.featured,
    };
    const isEdit = Boolean(projectDraft.id);
    const res = await fetch(isEdit ? `/api/projects/${projectDraft.id}` : "/api/projects", {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) return showToast(data.error || "Save failed", "error");
    if (isEdit) {
      setProjects((prev) => prev.map((p) => (p.id === projectDraft.id ? data.project : p)));
    } else {
      setProjects((prev) => [data.project, ...prev]);
    }
    setProjectDraft(null);
    showToast(isEdit ? "Project updated" : "Project added");
  };

  const handleDeleteProject = async (id: string) => {
    if (!confirm("Delete this project from the portfolio?")) return;
    const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (!res.ok) return showToast("Delete failed", "error");
    setProjects((prev) => prev.filter((p) => p.id !== id));
    showToast("Project removed");
  };

  // --- Service Editor Modal ---
  const [serviceDraft, setServiceDraft] = useState<{
    id?: string;
    number: string;
    title: string;
    shortDescription: string;
    fullDescription: string;
    icon: string;
    accent: ServiceItem["accent"];
    deliverablesText: string;
    timeline: string;
  } | null>(null);

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceDraft) return;
    const payload = {
      number: serviceDraft.number,
      title: serviceDraft.title,
      shortDescription: serviceDraft.shortDescription,
      fullDescription: serviceDraft.fullDescription,
      icon: serviceDraft.icon,
      accent: serviceDraft.accent,
      deliverables: serviceDraft.deliverablesText.split("\n").map((s) => s.trim()).filter(Boolean),
      timeline: serviceDraft.timeline,
    };
    const isEdit = Boolean(serviceDraft.id);
    const res = await fetch(isEdit ? `/api/services/${serviceDraft.id}` : "/api/services", {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) return showToast(data.error || "Save failed", "error");
    if (isEdit) {
      setServices((prev) => prev.map((s) => (s.id === serviceDraft.id ? data.service : s)));
    } else {
      setServices((prev) => [...prev, data.service]);
    }
    setServiceDraft(null);
    showToast(isEdit ? "Service updated" : "Service added");
  };

  const handleDeleteService = async (id: string) => {
    if (!confirm("Delete this service?")) return;
    const res = await fetch(`/api/services/${id}`, { method: "DELETE" });
    if (!res.ok) return showToast("Delete failed", "error");
    setServices((prev) => prev.filter((s) => s.id !== id));
    showToast("Service deleted");
  };

  // --- Industry Editor Modal ---
  const [industryDraft, setIndustryDraft] = useState<{
    id?: string;
    name: string;
    tagline: string;
    description: string;
    icon: string;
    accent: IndustrySolution["accent"];
    capabilitiesText: string;
    metricValue: string;
    metricLabel: string;
  } | null>(null);

  const handleSaveIndustry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!industryDraft) return;
    const payload = {
      name: industryDraft.name,
      tagline: industryDraft.tagline,
      description: industryDraft.description,
      icon: industryDraft.icon,
      accent: industryDraft.accent,
      capabilities: industryDraft.capabilitiesText.split("\n").map((s) => s.trim()).filter(Boolean),
      metricValue: industryDraft.metricValue,
      metricLabel: industryDraft.metricLabel,
    };
    const isEdit = Boolean(industryDraft.id);
    const res = await fetch(isEdit ? `/api/industries/${industryDraft.id}` : "/api/industries", {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) return showToast(data.error || "Save failed", "error");
    if (isEdit) {
      setIndustries((prev) => prev.map((i) => (i.id === industryDraft.id ? data.industry : i)));
    } else {
      setIndustries((prev) => [...prev, data.industry]);
    }
    setIndustryDraft(null);
    showToast(isEdit ? "Industry updated" : "Industry added");
  };

  const handleDeleteIndustry = async (id: string) => {
    if (!confirm("Delete this industry solution?")) return;
    const res = await fetch(`/api/industries/${id}`, { method: "DELETE" });
    if (!res.ok) return showToast("Delete failed", "error");
    setIndustries((prev) => prev.filter((i) => i.id !== id));
    showToast("Industry deleted");
  };

  // --- Site Content CMS Save ---
  const [savingContent, setSavingContent] = useState(false);
  const handleSaveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingContent(true);
    try {
      const res = await fetch("/api/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandName: content.brandName,
          brandTagline: content.brandTagline,
          heroBadge: content.heroBadge,
          heroHeadline: content.heroHeadline,
          heroSubheading: content.heroSubheading,
          primaryCtaLabel: content.primaryCtaLabel,
          secondaryCtaLabel: content.secondaryCtaLabel,
          industriesHeadline: content.industriesHeadline,
          industriesSubheading: content.industriesSubheading,
          projectsHeadline: content.projectsHeadline,
          projectsSubheading: content.projectsSubheading,
          processHeadline: content.processHeadline,
          processSubheading: content.processSubheading,
          contactHeadline: content.contactHeadline,
          contactSubheading: content.contactSubheading,
          email: content.email,
          phone: content.phone,
          whatsappNumber: content.whatsappNumber,
          whatsappDefaultMessage: content.whatsappDefaultMessage,
          address: content.address,
          officeHours: content.officeHours,
          mapEmbedUrl: content.mapEmbedUrl,
          footerDescription: content.footerDescription,
          stats: content.stats,
        }),
      });
      const data = await res.json();
      if (!res.ok) return showToast(data.error || "Failed to save content", "error");
      setContent(data.content);
      showToast("Website content saved live!");
    } finally {
      setSavingContent(false);
    }
  };

  const inputCls =
    "w-full rounded-xl border border-black/[0.1] bg-black/[0.025] px-3.5 py-2.5 text-sm text-[#1d1d1f] outline-none transition-all focus:border-[#1d1d1f] dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#f5f5f7] dark:focus:border-white/40";
  const labelCls = "mb-1 block font-mono text-[10px] uppercase tracking-[0.14em] text-[#86868b]";

  return (
    <div className="band-obsidian min-h-screen p-3 text-[#1d1d1f] sm:p-5 dark:text-[#f5f5f7]">
      {/* Toast */}
      {toast && (
        <div
          className="titanium-panel fixed top-5 right-5 z-50 flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold shadow-2xl"
        >
          {toast.type === "success" ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {toast.message}
        </div>
      )}

      <div className="mx-auto flex min-h-[calc(100vh-2.5rem)] max-w-[1440px] gap-4">
        {/* Floating Titanium Sidebar */}
        <aside
          className={`titanium-panel fixed inset-y-4 left-4 z-40 flex w-64 flex-col rounded-[28px] p-5 transition-transform lg:static lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-[120%]"
          }`}
        >
          <div className="flex items-center justify-between px-1">
            <Link href="/" className="flex items-center" aria-label={content.brandName}>
              <BrandLogo className="h-[44px] w-auto" />
            </Link>
            <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden">
              <X className="h-5 w-5" />
            </button>
          </div>

          <p className="mt-8 mb-2 px-3 font-mono text-[9px] uppercase tracking-[0.2em] text-[#86868b]">
            Console
          </p>
          <nav className="flex-1 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    active
                      ? "bg-[#1d1d1f] text-white dark:bg-[#f5f5f7] dark:text-[#09090b]"
                      : "text-[#6e6e73] hover:bg-black/[0.04] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:bg-white/[0.05] dark:hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {item.id === "enquiries" && analytics.statusCounts.New > 0 && (
                    <span className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${active ? "bg-white/20 text-white dark:bg-black/15 dark:text-[#09090b]" : "bg-black/10 dark:bg-white/15"}`}>
                      {analytics.statusCounts.New}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <p className="mt-4 mb-2 px-3 font-mono text-[9px] uppercase tracking-[0.2em] text-[#86868b]">
            System
          </p>
          <div className="space-y-1.5">
            <Link
              href="/"
              target="_blank"
              className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium text-[#6e6e73] hover:bg-black/[0.04] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:bg-white/[0.05] dark:hover:text-white"
            >
              <ExternalLink className="h-4 w-4" />
              View Live Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium text-[#6e6e73] hover:bg-black/[0.04] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:bg-white/[0.05] dark:hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
            <div className="mt-3 flex items-center gap-2.5 rounded-2xl border border-black/[0.07] bg-black/[0.025] p-2.5 dark:border-white/[0.08] dark:bg-white/[0.03]">
              <BrandMark className="h-7 w-7 shrink-0" />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">{adminUser.name}</p>
                <p className="truncate text-[10px] text-[#86868b]">{adminUser.email}</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main workspace */}
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <header className="titanium-panel flex items-center justify-between rounded-[24px] px-5 py-3.5 sm:px-7">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="btn-graphite flex h-9 w-9 items-center justify-center rounded-full lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <h1 className="titanium-text text-lg font-semibold capitalize tracking-[-0.02em] sm:text-xl">
                {tab === "content" ? "Website Content (CMS)" : tab}
              </h1>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="btn-graphite flex h-9 w-9 items-center justify-center rounded-full"
            >
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </header>

          <main className="flex-1">
            {/* OVERVIEW TAB */}
            {tab === "overview" && (
              <div className="space-y-8">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    { label: "Total Enquiries", value: enquiries.length, sub: `${analytics.statusCounts.New} awaiting reply`, color: "text-[#1d1d1f] dark:text-white" },
                    { label: "Active Projects", value: projects.length, sub: `${projects.filter((p) => p.featured).length} featured on site`, color: "text-[#1d1d1f] dark:text-[#e5e5ea]" },
                    { label: "Services Offered", value: services.length, sub: "Editable CMS cards", color: "text-[#1d1d1f] dark:text-[#d1d1d6]" },
                    { label: "Industry Solutions", value: industries.length, sub: "Dedicated sector pages", color: "text-[#181726] dark:text-white" },
                  ].map((kpi) => (
                    <div key={kpi.label} className="titanium-panel rounded-2xl p-5">
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{kpi.label}</p>
                      <p className={`font-display mt-2 text-3xl font-bold ${kpi.color}`}>{kpi.value}</p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{kpi.sub}</p>
                    </div>
                  ))}
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  {/* Status breakdown */}
                  <div className="titanium-panel rounded-3xl p-6">
                    <h2 className="font-display text-base font-bold">Enquiry Pipeline</h2>
                    <div className="mt-5 space-y-4">
                      {(["New", "Contacted", "In Progress", "Completed"] as EnquiryStatus[]).map((status) => {
                        const count = analytics.statusCounts[status];
                        const pct = enquiries.length ? Math.round((count / enquiries.length) * 100) : 0;
                        return (
                          <div key={status}>
                            <div className="flex justify-between text-xs font-semibold">
                              <span>{status}</span>
                              <span className="text-slate-500">{count} ({pct}%)</span>
                            </div>
                            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white/70 dark:bg-white/10">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#71717a] via-[#d4d4d8] to-[#ffffff] transition-all duration-500"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Industry interest */}
                  <div className="titanium-panel rounded-3xl p-6">
                    <h2 className="font-display text-base font-bold">Enquiries by Industry</h2>
                    <div className="mt-5 space-y-3">
                      {analytics.industryBreakdown.length === 0 ? (
                        <p className="text-sm text-slate-500">No enquiries recorded yet.</p>
                      ) : (
                        analytics.industryBreakdown.map((item) => {
                          const pct = enquiries.length ? Math.round((item.count / enquiries.length) * 100) : 0;
                          return (
                            <div key={item.name} className="flex items-center justify-between gap-4 rounded-xl border border-slate-900/8 bg-slate-50/70 px-4 py-2.5 text-sm dark:border-white/8 dark:bg-white/[0.03]">
                              <span className="font-medium">{item.name}</span>
                              <span className="font-mono text-xs font-semibold text-[#515154] dark:text-[#d1d1d6]">
                                {item.count} · {pct}%
                              </span>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>

                {/* Recent notifications */}
                <div className="titanium-panel rounded-3xl p-6">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-[#a1a1a6]" />
                    <h2 className="font-display text-base font-bold">Notification Log</h2>
                  </div>
                  <div className="mt-4 divide-y divide-slate-900/8 dark:divide-white/8">
                    {notifications.slice(0, 6).map((n) => (
                      <div key={n.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs">
                        <div>
                          <p className="font-semibold">{n.subject}</p>
                          <p className="text-slate-500">To: {n.recipient}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#515154] dark:text-[#d1d1d6]">
                            {n.status}
                          </span>
                          <span className="text-slate-400">{formatDateTime(n.createdAt)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ENQUIRIES TAB */}
            {tab === "enquiries" && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="relative min-w-[240px] flex-1 max-w-md">
                    <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search by name, company, email, industry..."
                      value={enquiryQuery}
                      onChange={(e) => setEnquiryQuery(e.target.value)}
                      className={`${inputCls} pl-10`}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {(["All", "New", "Contacted", "In Progress", "Completed"] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setStatusFilter(s)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          statusFilter === s
                            ? "bg-[#181726] text-white dark:bg-white dark:text-[#181726]"
                            : "border border-slate-900/10 bg-white/80 text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={exportEnquiriesCsv}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.15] bg-white/[0.06] px-4 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400"
                    >
                      <Download className="h-3.5 w-3.5" />
                      CSV
                    </button>
                  </div>
                </div>

                <div className="titanium-panel overflow-x-auto rounded-3xl">
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead className="border-b border-slate-900/8 text-xs uppercase tracking-wider text-slate-500 dark:border-white/8 dark:text-slate-400">
                      <tr>
                        <th className="px-5 py-4">Client</th>
                        <th className="px-5 py-4">Industry / Solution</th>
                        <th className="px-5 py-4">Budget</th>
                        <th className="px-5 py-4">Status</th>
                        <th className="px-5 py-4">Date</th>
                        <th className="px-5 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900/8 dark:divide-white/8">
                      {filteredEnquiries.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                            No matching enquiries found.
                          </td>
                        </tr>
                      ) : (
                        filteredEnquiries.map((e) => (
                          <tr key={e.id} className="hover:bg-slate-900/[0.02] dark:hover:bg-white/[0.02]">
                            <td className="px-5 py-4">
                              <p className="font-semibold">{e.fullName}</p>
                              <p className="text-xs text-slate-500">{e.companyName || e.email}</p>
                            </td>
                            <td className="px-5 py-4">
                              <p className="font-medium">{e.solutionType}</p>
                              <p className="text-xs text-slate-500">{e.industry}</p>
                            </td>
                            <td className="px-5 py-4 text-xs font-medium">{e.budget}</td>
                            <td className="px-5 py-4">
                              <select
                                value={e.status}
                                onChange={(ev) =>
                                  handleUpdateEnquiry(e.id, { status: ev.target.value as EnquiryStatus })
                                }
                                className={`rounded-full border px-3 py-1 text-xs font-semibold outline-none ${STATUS_STYLES[e.status]}`}
                              >
                                <option value="New">New</option>
                                <option value="Contacted">Contacted</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                              </select>
                            </td>
                            <td className="px-5 py-4 text-xs text-slate-500">{formatDate(e.createdAt)}</td>
                            <td className="px-5 py-4 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setActiveEnquiry(e)}
                                  className="rounded-lg border border-slate-900/10 px-2.5 py-1.5 text-xs font-semibold hover:border-blue-500 dark:border-white/10"
                                >
                                  View
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteEnquiry(e.id)}
                                  aria-label="Delete enquiry"
                                  className="rounded-lg p-1.5 text-[#86868b] hover:text-white hover:bg-white/[0.08]"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* PROJECTS TAB */}
            {tab === "projects" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Manage portfolio case studies and upload project mockups.
                  </p>
                  <button
                    type="button"
                    onClick={openNewProject}
                    className="btn-titanium inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
                  >
                    <Plus className="h-4 w-4" />
                    Add Project
                  </button>
                </div>

                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {projects.map((p) => (
                    <div key={p.id} className="titanium-panel flex flex-col overflow-hidden rounded-3xl">
                      <div className="relative aspect-[16/10] bg-slate-900">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.imageUrl} alt={p.title} className="h-full w-full object-cover" />
                        <span className="absolute top-3 left-3 rounded-full bg-slate-950/70 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                          {p.category}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="font-display text-base font-bold">{p.title}</h3>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                          {p.shortDescription}
                        </p>
                        <div className="mt-auto flex items-center justify-between pt-5">
                          <span className="font-mono text-[11px] text-slate-500">{p.year}</span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditProject(p)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-900/10 px-3 py-1.5 text-xs font-semibold hover:border-blue-500 dark:border-white/10"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProject(p.id)}
                              className="rounded-lg p-1.5 text-[#86868b] hover:text-white hover:bg-white/[0.08]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SERVICES TAB */}
            {tab === "services" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Add, update, or remove technical services shown on the homepage.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setServiceDraft({
                        number: String(services.length + 1).padStart(2, "0"),
                        title: "",
                        shortDescription: "",
                        fullDescription: "",
                        icon: "globe",
                        accent: "blue",
                        deliverablesText: "",
                        timeline: "2–5 weeks",
                      })
                    }
                    className="btn-titanium inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
                  >
                    <Plus className="h-4 w-4" />
                    Add Service
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {services.map((s) => (
                    <div key={s.id} className="titanium-panel flex flex-col justify-between rounded-3xl p-6">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-[#515154] dark:text-[#d1d1d6]">
                            SERVICE {s.number}
                          </span>
                          <span className="text-xs text-slate-500">{s.timeline}</span>
                        </div>
                        <h3 className="font-display mt-2 text-lg font-bold">{s.title}</h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                          {s.shortDescription}
                        </p>
                        <p className="mt-3 text-[11px] text-slate-400">
                          {s.deliverables.length} deliverables
                        </p>
                      </div>
                      <div className="mt-5 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setServiceDraft({
                              id: s.id,
                              number: s.number,
                              title: s.title,
                              shortDescription: s.shortDescription,
                              fullDescription: s.fullDescription,
                              icon: s.icon,
                              accent: s.accent,
                              deliverablesText: s.deliverables.join("\n"),
                              timeline: s.timeline,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-900/10 px-3 py-1.5 text-xs font-semibold dark:border-white/10"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteService(s.id)}
                          className="rounded-lg p-1.5 text-[#86868b] hover:text-white hover:bg-white/[0.08]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* INDUSTRIES TAB */}
            {tab === "industries" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Configure sector-specific digital solution modules.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setIndustryDraft({
                        name: "",
                        tagline: "",
                        description: "",
                        icon: "building2",
                        accent: "emerald",
                        capabilitiesText: "",
                        metricValue: "",
                        metricLabel: "",
                      })
                    }
                    className="btn-titanium inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
                  >
                    <Plus className="h-4 w-4" />
                    Add Industry
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {industries.map((ind) => (
                    <div key={ind.id} className="titanium-panel flex flex-col justify-between rounded-3xl p-6">
                      <div>
                        <div className="flex items-center justify-between">
                          <h3 className="font-display text-lg font-bold">{ind.name}</h3>
                          {ind.metricValue && (
                            <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-xs font-semibold text-[#515154] dark:text-[#d1d1d6]">
                              {ind.metricValue}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs font-medium text-[#515154] dark:text-[#d1d1d6]">
                          {ind.tagline}
                        </p>
                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                          {ind.capabilities.join(" · ")}
                        </p>
                      </div>
                      <div className="mt-5 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setIndustryDraft({
                              id: ind.id,
                              name: ind.name,
                              tagline: ind.tagline,
                              description: ind.description,
                              icon: ind.icon,
                              accent: ind.accent,
                              capabilitiesText: ind.capabilities.join("\n"),
                              metricValue: ind.metricValue,
                              metricLabel: ind.metricLabel,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-900/10 px-3 py-1.5 text-xs font-semibold dark:border-white/10"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteIndustry(ind.id)}
                          className="rounded-lg p-1.5 text-[#86868b] hover:text-white hover:bg-white/[0.08]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CONTENT CMS TAB */}
            {tab === "content" && (
              <form onSubmit={handleSaveContent} className="titanium-panel max-w-4xl space-y-6 rounded-3xl p-6 sm:p-8">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>Brand Name</label>
                    <input
                      value={content.brandName}
                      onChange={(e) => setContent({ ...content, brandName: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Hero Badge</label>
                    <input
                      value={content.heroBadge}
                      onChange={(e) => setContent({ ...content, heroBadge: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Hero Headline</label>
                  <input
                    value={content.heroHeadline}
                    onChange={(e) => setContent({ ...content, heroHeadline: e.target.value })}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Hero Subheading</label>
                  <textarea
                    rows={3}
                    value={content.heroSubheading}
                    onChange={(e) => setContent({ ...content, heroSubheading: e.target.value })}
                    className={inputCls}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>Primary CTA Button</label>
                    <input
                      value={content.primaryCtaLabel}
                      onChange={(e) => setContent({ ...content, primaryCtaLabel: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Secondary CTA Button</label>
                    <input
                      value={content.secondaryCtaLabel}
                      onChange={(e) => setContent({ ...content, secondaryCtaLabel: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>

                <div className="grid gap-4 border-t border-slate-900/10 pt-6 sm:grid-cols-3 dark:border-white/10">
                  <div>
                    <label className={labelCls}>Contact Email</label>
                    <input
                      type="email"
                      value={content.email}
                      onChange={(e) => setContent({ ...content, email: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Phone Number</label>
                    <input
                      value={content.phone}
                      onChange={(e) => setContent({ ...content, phone: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>WhatsApp Digits</label>
                    <input
                      value={content.whatsappNumber}
                      onChange={(e) => setContent({ ...content, whatsappNumber: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>Office Address</label>
                    <input
                      value={content.address}
                      onChange={(e) => setContent({ ...content, address: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Office Hours</label>
                    <input
                      value={content.officeHours}
                      onChange={(e) => setContent({ ...content, officeHours: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Google Maps Embed URL</label>
                  <input
                    value={content.mapEmbedUrl}
                    onChange={(e) => setContent({ ...content, mapEmbedUrl: e.target.value })}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Footer Description</label>
                  <textarea
                    rows={2}
                    value={content.footerDescription}
                    onChange={(e) => setContent({ ...content, footerDescription: e.target.value })}
                    className={inputCls}
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={savingContent}
                    className="btn-titanium inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold disabled:opacity-60"
                  >
                    <Save className="h-4 w-4" />
                    {savingContent ? "Saving..." : "Save Changes Live"}
                  </button>
                </div>
              </form>
            )}
          </main>
        </div>
      </div>

      {/* Enquiry Detail Modal */}
      {activeEnquiry && (
        <div
          onClick={() => setActiveEnquiry(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-slate-900/10 bg-white p-7 shadow-2xl dark:border-white/12 dark:bg-[#111114]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className={`inline-block rounded-full border px-3 py-0.5 text-[11px] font-semibold ${STATUS_STYLES[activeEnquiry.status]}`}>
                  {activeEnquiry.status}
                </span>
                <h3 className="font-display mt-2 text-2xl font-bold">{activeEnquiry.fullName}</h3>
                <p className="text-sm text-slate-500">{activeEnquiry.companyName || "Independent Client"}</p>
              </div>
              <button type="button" onClick={() => setActiveEnquiry(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid gap-3 rounded-2xl border border-slate-900/8 bg-slate-50/80 p-4 text-xs sm:grid-cols-2 dark:border-white/8 dark:bg-white/[0.03]">
              <div><span className="text-slate-500">Email:</span> <strong>{activeEnquiry.email}</strong></div>
              <div><span className="text-slate-500">Phone:</span> <strong>{activeEnquiry.phone}</strong></div>
              <div><span className="text-slate-500">Industry:</span> <strong>{activeEnquiry.industry}</strong></div>
              <div><span className="text-slate-500">Solution:</span> <strong>{activeEnquiry.solutionType}</strong></div>
              <div><span className="text-slate-500">Budget:</span> <strong>{activeEnquiry.budget}</strong></div>
              <div><span className="text-slate-500">Preferred:</span> <strong>{activeEnquiry.preferredContact}</strong></div>
            </div>

            <div className="mt-5">
              <p className={labelCls}>Project Brief</p>
              <p className="rounded-2xl border border-slate-900/8 p-4 text-sm leading-relaxed dark:border-white/8">
                {activeEnquiry.description}
              </p>
            </div>

            <div className="mt-5">
              <label className={labelCls}>Internal Notes</label>
              <textarea
                rows={3}
                defaultValue={activeEnquiry.notes}
                onBlur={(e) => handleUpdateEnquiry(activeEnquiry.id, { notes: e.target.value })}
                placeholder="Add follow-up notes (auto-saves on blur)..."
                className={inputCls}
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <a
                href={buildWhatsAppUrl(
                  activeEnquiry.phone,
                  `Hello ${activeEnquiry.fullName}, thank you for contacting OnSet Solutions regarding ${activeEnquiry.solutionType}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#f5f5f7] text-[#09090b] px-5 py-2.5 text-xs font-semibold text-white hover:bg-white"
              >
                <MessageCircle className="h-4 w-4" />
                Reply on WhatsApp
              </a>
              <select
                value={activeEnquiry.status}
                onChange={(e) =>
                  handleUpdateEnquiry(activeEnquiry.id, { status: e.target.value as EnquiryStatus })
                }
                className="rounded-full border border-slate-900/15 bg-white px-4 py-2 text-xs font-semibold dark:border-white/15 dark:bg-[#16161a]"
              >
                <option value="New">Mark New</option>
                <option value="Contacted">Mark Contacted</option>
                <option value="In Progress">Mark In Progress</option>
                <option value="Completed">Mark Completed</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Project Modal */}
      {projectDraft && (
        <div
          onClick={() => setProjectDraft(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={handleSaveProject}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-3xl border border-slate-900/10 bg-white p-7 shadow-2xl dark:border-white/12 dark:bg-[#111114]"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">
                {projectDraft.id ? "Edit Project" : "Add Portfolio Project"}
              </h3>
              <button type="button" onClick={() => setProjectDraft(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Project Title *</label>
                <input required value={projectDraft.title} onChange={(e) => setProjectDraft({ ...projectDraft, title: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Client Name</label>
                <input value={projectDraft.client} onChange={(e) => setProjectDraft({ ...projectDraft, client: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Industry *</label>
                <input required value={projectDraft.industry} onChange={(e) => setProjectDraft({ ...projectDraft, industry: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Filter Category *</label>
                <input required value={projectDraft.category} onChange={(e) => setProjectDraft({ ...projectDraft, category: e.target.value })} className={inputCls} />
              </div>
            </div>

            <div>
              <label className={labelCls}>Project Image (Upload or URL) *</label>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  required
                  value={projectDraft.imageUrl}
                  onChange={(e) => setProjectDraft({ ...projectDraft, imageUrl: e.target.value })}
                  className={`${inputCls} flex-1`}
                />
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-2.5 text-xs font-semibold text-blue-700 dark:text-sky-300">
                  <Upload className="h-4 w-4" />
                  {uploadingImage ? "Uploading..." : "Upload File"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleImageUpload(f);
                    }}
                  />
                </label>
              </div>
            </div>

            <div>
              <label className={labelCls}>Short Description *</label>
              <textarea required rows={2} value={projectDraft.shortDescription} onChange={(e) => setProjectDraft({ ...projectDraft, shortDescription: e.target.value })} className={inputCls} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Challenge</label>
                <textarea rows={2} value={projectDraft.challenge} onChange={(e) => setProjectDraft({ ...projectDraft, challenge: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Solution</label>
                <textarea rows={2} value={projectDraft.solution} onChange={(e) => setProjectDraft({ ...projectDraft, solution: e.target.value })} className={inputCls} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Technologies (comma-separated)</label>
                <input value={projectDraft.technologiesText} onChange={(e) => setProjectDraft({ ...projectDraft, technologiesText: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Year</label>
                <input value={projectDraft.year} onChange={(e) => setProjectDraft({ ...projectDraft, year: e.target.value })} className={inputCls} />
              </div>
            </div>

            <div>
              <label className={labelCls}>Outcomes (one per line)</label>
              <textarea rows={3} value={projectDraft.outcomesText} onChange={(e) => setProjectDraft({ ...projectDraft, outcomesText: e.target.value })} className={inputCls} />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setProjectDraft(null)} className="rounded-full border border-slate-900/15 px-5 py-2.5 text-xs font-semibold dark:border-white/15">
                Cancel
              </button>
              <button type="submit" className="btn-titanium rounded-full px-6 py-2.5 text-xs font-semibold">
                Save Project
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Service Modal */}
      {serviceDraft && (
        <div
          onClick={() => setServiceDraft(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={handleSaveService}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-3xl border border-slate-900/10 bg-white p-7 shadow-2xl dark:border-white/12 dark:bg-[#111114]"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">{serviceDraft.id ? "Edit Service" : "Add Service"}</h3>
              <button type="button" onClick={() => setServiceDraft(null)}><X className="h-5 w-5" /></button>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div><label className={labelCls}>Number</label><input required value={serviceDraft.number} onChange={(e) => setServiceDraft({ ...serviceDraft, number: e.target.value })} className={inputCls} /></div>
              <div className="sm:col-span-2"><label className={labelCls}>Title *</label><input required value={serviceDraft.title} onChange={(e) => setServiceDraft({ ...serviceDraft, title: e.target.value })} className={inputCls} /></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className={labelCls}>Timeline</label><input value={serviceDraft.timeline} onChange={(e) => setServiceDraft({ ...serviceDraft, timeline: e.target.value })} className={inputCls} /></div>
              <div>
                <label className={labelCls}>Accent</label>
                <select value={serviceDraft.accent} onChange={(e) => setServiceDraft({ ...serviceDraft, accent: e.target.value as ServiceItem["accent"] })} className={inputCls}>
                  <option value="blue">Blue</option><option value="emerald">Emerald</option><option value="cyan">Cyan</option><option value="indigo">Indigo</option><option value="violet">Violet</option><option value="teal">Teal</option>
                </select>
              </div>
            </div>
            <div><label className={labelCls}>Short Description *</label><textarea required rows={2} value={serviceDraft.shortDescription} onChange={(e) => setServiceDraft({ ...serviceDraft, shortDescription: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Full Description *</label><textarea required rows={3} value={serviceDraft.fullDescription} onChange={(e) => setServiceDraft({ ...serviceDraft, fullDescription: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Deliverables (one per line) *</label><textarea required rows={4} value={serviceDraft.deliverablesText} onChange={(e) => setServiceDraft({ ...serviceDraft, deliverablesText: e.target.value })} className={inputCls} /></div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setServiceDraft(null)} className="rounded-full border border-slate-900/15 px-5 py-2.5 text-xs font-semibold dark:border-white/15">Cancel</button>
              <button type="submit" className="btn-titanium rounded-full px-6 py-2.5 text-xs font-semibold">Save Service</button>
            </div>
          </form>
        </div>
      )}

      {/* Industry Modal */}
      {industryDraft && (
        <div
          onClick={() => setIndustryDraft(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={handleSaveIndustry}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-3xl border border-slate-900/10 bg-white p-7 shadow-2xl dark:border-white/12 dark:bg-[#111114]"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">{industryDraft.id ? "Edit Industry" : "Add Industry"}</h3>
              <button type="button" onClick={() => setIndustryDraft(null)}><X className="h-5 w-5" /></button>
            </div>
            <div><label className={labelCls}>Industry Name *</label><input required value={industryDraft.name} onChange={(e) => setIndustryDraft({ ...industryDraft, name: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Tagline *</label><input required value={industryDraft.tagline} onChange={(e) => setIndustryDraft({ ...industryDraft, tagline: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Description *</label><textarea required rows={2} value={industryDraft.description} onChange={(e) => setIndustryDraft({ ...industryDraft, description: e.target.value })} className={inputCls} /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className={labelCls}>Impact Metric Value</label><input placeholder="e.g. 42%" value={industryDraft.metricValue} onChange={(e) => setIndustryDraft({ ...industryDraft, metricValue: e.target.value })} className={inputCls} /></div>
              <div><label className={labelCls}>Impact Metric Label</label><input placeholder="e.g. Reduction in no-shows" value={industryDraft.metricLabel} onChange={(e) => setIndustryDraft({ ...industryDraft, metricLabel: e.target.value })} className={inputCls} /></div>
            </div>
            <div><label className={labelCls}>Capabilities (one per line) *</label><textarea required rows={4} value={industryDraft.capabilitiesText} onChange={(e) => setIndustryDraft({ ...industryDraft, capabilitiesText: e.target.value })} className={inputCls} /></div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setIndustryDraft(null)} className="rounded-full border border-slate-900/15 px-5 py-2.5 text-xs font-semibold dark:border-white/15">Cancel</button>
              <button type="submit" className="btn-titanium rounded-full px-6 py-2.5 text-xs font-semibold">Save Industry</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
