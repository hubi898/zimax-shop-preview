/** Prefix local public files when the static export is served under a base path. */
export function assetSrc(path: string) {
  if (!path.startsWith("/")) return path;
  const base = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");
  if (!base || path === base || path.startsWith(`${base}/`)) return path;
  return `${base}${path}`;
}
