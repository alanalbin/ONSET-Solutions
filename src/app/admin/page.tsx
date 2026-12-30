import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getAnalyticsSummary, getPublicSiteData, listEnquiries } from "@/lib/db";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

async function AdminLoader() {
  await connection();
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [site, enquiries, analytics] = await Promise.all([
    getPublicSiteData(),
    listEnquiries(),
    getAnalyticsSummary(),
  ]);

  return (
    <AdminDashboardClient
      adminUser={{ name: session.name, email: session.email }}
      initialContent={site.content}
      initialServices={site.services}
      initialIndustries={site.industries}
      initialProjects={site.projects}
      initialEnquiries={enquiries}
      initialAnalytics={analytics}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm bg-black text-[#86868b]">
          Loading Admin Suite...
        </div>
      }
    >
      <AdminLoader />
    </Suspense>
  );
}
