import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  // GitHub Pages serves from repo root for user sites (gadhvirushiraj.github.io)
  basePath: '',
  trailingSlash: true,
  // hide the dev-only "N" indicator (it overlaps the bottom-left theme toggle)
  devIndicators: false,
};

export default nextConfig;
