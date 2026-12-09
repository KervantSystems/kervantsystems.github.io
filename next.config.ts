import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sitio estático: `pnpm build` deja el resultado en la carpeta out/, lista para GitHub Pages
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
