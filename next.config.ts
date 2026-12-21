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
  // let the dev server's JS/HMR load when the site is opened via the LAN address
  // (otherwise hydration never runs: CV stays on its skeleton, clock shows dashes)
  allowedDevOrigins: ['192.168.1.148'],
};

export default nextConfig;
