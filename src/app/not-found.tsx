import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap page-block">
      <h1 className="page-title">404</h1>
      <p>Stranica nije pronađena.</p>
      <Link className="btn btn--accent" href="/sr">
        Početna
      </Link>
    </main>
  );
}
