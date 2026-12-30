import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === 'development';

const nextConfig: NextConfig = {
  // GitHub Pages serves public/fluid/index.html at /fluid/ by itself; `next dev` does not,
  // so rewrite it there (rewrites are not allowed together with output: 'export')
  ...(isDev
    ? { rewrites: async () => ({ beforeFiles: [{ source: '/fluid', destination: '/fluid/index.html' }], afterFiles: [], fallback: [] }) }
    : { output: 'export' as const }),
  images: {
    unoptimized: true,
  },
  // GitHub Pages serves from repo root for user sites (gadhvirushiraj.github.io)
  basePath: '',
  trailingSlash: true,
  // hide the dev-only "N" indicator (it overlaps the bottom-left theme toggle)
  devIndicators: false,
  // let the dev server's JS/HMR load when the site is opened via the LAN address
  // (otherwise hydration never runs: CV stays on its skeleton, clock shows dashes)
  allowedDevOrigins: ['192.168.1.148'],
};

export default nextConfig;
