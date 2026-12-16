import { AdminLogin } from "@/components/AdminLogin";
import { adminConfigured, isAdmin } from "@/lib/admin-auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <div className="admin">
      <AdminLogin disabled={!adminConfigured()} />
    </div>
  );
}
