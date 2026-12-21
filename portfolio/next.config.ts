import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // PGlite is the local-development database only. Keep it out of server bundles and deployments.
  serverExternalPackages: ["@electric-sql/pglite"],
  outputFileTracingExcludes: { "*": ["node_modules/@electric-sql/**"] },
  // Share images and the home page read screenshots from public/ at request time, so ship those files with them.
  outputFileTracingIncludes: {
    // The home page makes blurred placeholders from the template screenshots when it re-renders.
    "/": ["./public/template-shots/*.jpg", "./public/template-shots-mobile/*.jpg", "./public/team/*.jpg"],
    "/about": ["./public/team/*.jpg"],
    // The legal pages read their own headings for the table of contents.
    "/privacy": ["./content/legal/privacy.mdx"],
    "/terms": ["./content/legal/terms.mdx"],
    "/opengraph-image": ["./public/template-shots/plumbing.jpg"],
    "/**/opengraph-image*": ["./public/template-shots/*.jpg"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      // Project screenshots uploaded from the admin dashboard.
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
    ],
  },
  experimental: {
    // A local PGlite database can only be opened by one process, so local builds against it use one worker.
    ...(process.env.DATABASE_URL?.startsWith("pglite:") ? { cpus: 1 } : {}),
    serverActions: {
      // Room for screenshot uploads from the admin.
      bodySizeLimit: "8mb",
    },
  },
  async rewrites() {
    return {
      // The demo pages are linked as /previews/<name>.html. The deployment serves static .html files without
      // the extension (clean URLs), so /previews/<name>.html would 404 there. afterFiles rewrites only run
      // when no file matched, so locally, where the .html file exists, nothing changes.
      afterFiles: [{ source: "/previews/:name([a-z0-9-]+).html", destination: "/previews/:name" }],
    };
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      // The demo pages are shown inside /preview/<slug> and /templates/<slug>, so this site (and only this
      // site) may frame them. Later rules win for the same header, which replaces the DENY above.
      {
        source: "/previews/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "X-Robots-Tag", value: "noindex" },
        ],
      },
      {
        source: "/preview/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// The privacy policy and terms are MDX files in content/legal/. Headings get ids for the table of contents.
// Plugins are named as strings so Turbopack can load them.
const withMDX = createMDX({
  options: {
    rehypePlugins: ["rehype-slug"],
  },
});

export default withMDX(nextConfig);
