import { NextRequest, NextResponse } from "next/server";
import { COOKIE, readSid } from "@/lib/auth";
import { INTERNAL, adminBase } from "@/lib/adminpath";

const gone = () =>
  new NextResponse("<!doctype html><title>404</title><h1>404</h1><p>This page could not be found.</p>", {
    status: 404,
    headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex, nofollow" },
  });

// Scanner traffic for files that must never exist on the site.
const PROBE_DIR = /^\/\.(env|git|svn|aws|ssh|ds_store|htaccess|htpasswd)/i;
const PROBE_EXT = /\.(php\d?|asp|aspx|jsp|cgi|sql|bak|old|orig|swp|env|ini|log|ya?ml|toml|conf|pem|key)$/i;

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  if (PROBE_DIR.test(path) || PROBE_EXT.test(path)) return gone();

  // The old admin address and the internal folder never exist for visitors. No redirect.
  if (path === "/admin" || path.startsWith("/admin/")) return gone();
  if (path === INTERNAL || path.startsWith(INTERNAL + "/")) return gone();
  if (path === "/api/admin" || path.startsWith("/api/admin/")) return gone();

  const base = adminBase();
  const mine = base && (path === `/${base}` || path.startsWith(`/${base}/`));
  if (!mine) return NextResponse.next();

  const rest = path.slice(base.length + 1) || "/";
  const isLogin = rest === "/login" || rest === "/login/";
  const signed = !!(await readSid(req.cookies.get(COOKIE)?.value));

  if (!isLogin && !signed) {
    const u = req.nextUrl.clone();
    u.pathname = `/${base}/login`;
    u.search = "";
    return NextResponse.redirect(u);
  }
  if (isLogin && signed) {
    const u = req.nextUrl.clone();
    u.pathname = `/${base}`;
    u.search = "";
    return NextResponse.redirect(u);
  }

  const u = req.nextUrl.clone();
  u.pathname = INTERNAL + (rest === "/" ? "" : rest.replace(/\/$/, ""));
  const res = NextResponse.rewrite(u);
  res.headers.set("x-robots-tag", "noindex, nofollow, noarchive");
  res.headers.set("cache-control", "no-store");
  return res;
}

// Everything except Next's own static files and plain assets.
export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\.(?:png|jpe?g|webp|gif|svg|ico|css|js|map|woff2?|ttf|txt|xml|webmanifest)$).*)"],
};
