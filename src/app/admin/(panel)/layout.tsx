import Link from "next/link";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/AdminActions";
import { isAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/admin/login");
  return (
    <div className="admin">
      <header className="admin__bar">
        <strong>ZIMAX admin</strong>
        <nav>
          <Link href="/admin">Pregled</Link>
          <Link href="/admin/porudzbine">Porudžbine</Link>
          <Link href="/admin/placanja">Plaćanja</Link>
          <Link href="/admin/poruke">Poruke</Link>
          <Link href="/admin/newsletter">Novosti</Link>
          <Link href="/sr">Prodavnica</Link>
          <LogoutButton />
        </nav>
      </header>
      <div className="admin__body">{children}</div>
    </div>
  );
}
