import type { NextConfig } from "next";

// Si la página se publica en una subcarpeta (por ejemplo GitHub Pages:
// https://usuario.github.io/equipo/), poné BASE_PATH=/equipo al compilar.
const basePath = process.env.BASE_PATH || "";

const nextConfig: NextConfig = {
  // Exportación estática: `npm run build` genera la carpeta `out/` con HTML/CSS/JS
  // que se puede subir a cualquier hosting estático.
  // (cacheComponents y partialPrefetching no son compatibles con `output: 'export'`.)
  output: "export",
  basePath,
  trailingSlash: true,
  // Sin servidor no hay optimización de imágenes: los logos se sirven tal cual.
  images: { unoptimized: true },
};

export default nextConfig;
