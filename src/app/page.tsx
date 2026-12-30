import React, { Suspense } from "react";
import { connection } from "next/server";
import { getPublicSiteData } from "@/lib/db";
import { HomeClient } from "@/components/HomeClient";
import {
  DEFAULT_INDUSTRIES,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
} from "@/lib/defaults";

async function LiveHomeContent() {
  await connection();
  const data = await getPublicSiteData();
  return <HomeClient initialData={data} />;
}

export default function HomePage() {
  const fallbackData = {
    content: DEFAULT_SITE_CONTENT,
    services: DEFAULT_SERVICES,
    industries: DEFAULT_INDUSTRIES,
    projects: DEFAULT_PROJECTS,
  };

  return (
    <Suspense fallback={<HomeClient initialData={fallbackData} />}>
      <LiveHomeContent />
    </Suspense>
  );
}
