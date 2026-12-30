import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { AdminLoginClient } from "@/components/admin/AdminLoginClient";

async function LoginGate() {
  await connection();
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }
  return <AdminLoginClient />;
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <LoginGate />
    </Suspense>
  );
}
