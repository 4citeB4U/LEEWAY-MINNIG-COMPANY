/*
LEEWAY HEADER — DO NOT REMOVE
REGION: TOOLING.BUILD.VITE
TAG: LEEWAY.WORKFORCE.VITE.CONFIG
5WH:
  WHAT: Vite build and bundling configuration for the LeeWay Workforce Command Center frontend
  WHY: Compile React and Tailwind CSS assets cleanly while excluding raw reference uploads from production dist bundles
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: vite.config.ts
  WHEN: 2026-12-12
  HOW: Configures React and Tailwind Vite plugins, path aliases, and deterministic build output
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-engineering-lead
AUTHORITY: Leonard Lee — The Creator / LeeWay Industries
LICENSE: PROPRIETARY
*/

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: process.env.GITHUB_PAGES === 'true' ? '/LEEWAY-MINNIG-COMPANY/' : '/',
    // R11 & Packaging Hygiene: preserve workspace /public/assets/aistudio files intact,
    // but NEVER copy internal prompt transcripts or reference screenshots into dist/.
    publicDir: false as const,
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build' as const,
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          // Selectively copy approved LeeWay executive/portrait visuals without ever copying public/assets/aistudio
          const leewayPublicAssets = path.resolve(__dirname, 'public/assets/leeway');
          const distLeewayAssets = path.resolve(distDir, 'assets/leeway');
          if (fs.existsSync(distDir) && fs.existsSync(leewayPublicAssets)) {
            fs.cpSync(leewayPublicAssets, distLeewayAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
