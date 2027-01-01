/**
 * @file Build and development server settings for the web app. `vite preview` serves the built
 * app with the production Content-Security-Policy, to test both together.
 */

import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { buildCsp } from "./config/csp";
import { parseRuntimeConfig } from "./config/runtimeConfig";

// maplibre-gl's package exports don't expose its dist files, which we need for the
// CSS and the web worker (see src/components/map/maplibre.ts). The "~" prefix keeps
// Vite from treating it as a package to pre-bundle in dev.
const maplibreDist = decodeURIComponent(
  new URL("./node_modules/maplibre-gl/dist", import.meta.url).pathname
);

const api = { target: "http://localhost:3001", changeOrigin: true };
const proxy = { "/graphql": api, "/auth": api, "/upload": api, "/uploads": api };

/**
 * Adds the security policy to everything the preview server sends. It rereads config.json each
 * time, so a changed setting applies on the next page load.
 *
 * @returns The Vite plugin.
 */
const previewCsp = (): Plugin => ({
  name: "preview-csp",
  configurePreviewServer(server) {
    server.middlewares.use((_req, res, next) => {
      const config = JSON.parse(readFileSync(new URL("./dist/config.json", import.meta.url), "utf8"));
      res.setHeader("Content-Security-Policy", buildCsp(parseRuntimeConfig(config)));
      next();
    });
  },
});

export default defineConfig({
  plugins: [react(), previewCsp()],
  resolve: {
    alias: { "~maplibre-gl-dist": maplibreDist },
  },
  server: {
    port: 5173,
    proxy,
  },
  preview: { proxy },
  build: {
    outDir: "dist",
    sourcemap: true,
  },
});
