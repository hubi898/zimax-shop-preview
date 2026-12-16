import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/brand") ||
    pathname.startsWith("/hero") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/placanje")
  ) {
    return NextResponse.next();
  }
  const segment = pathname.split("/").filter(Boolean)[0];
  if (segment !== "sr" && segment !== "hu") {
    const url = request.nextUrl.clone();
    url.pathname = "/sr";
    return NextResponse.redirect(url);
  }
  const headers = new Headers(request.headers);
  headers.set("x-pathname", pathname);
  headers.set("x-locale", segment);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
