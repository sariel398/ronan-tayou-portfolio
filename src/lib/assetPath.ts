/** Prefix a public asset path with the GitHub Pages base path (inlined at build time). */
export function assetPath(p: string): string {
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  return `${base}${p.startsWith("/") ? p : `/${p}`}`;
}
