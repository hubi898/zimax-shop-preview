import { redirect } from "next/navigation";

export default function Index() {
  if (process.env.STATIC_EXPORT === "1") {
    const href = `${(process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "")}/sr/`;
    return (
      <main className="wrap page-block">
        <meta httpEquiv="refresh" content={`0;url=${href}`} />
        <p>
          <a href={href}>Zimax</a>
        </p>
      </main>
    );
  }
  redirect("/sr");
}
