import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

// Build para o Bubble: BUBBLE_PAGE=faq|helpdesk gera um único bundle da tela em dist-bubble/<tela>.
const bubblePage = process.env.BUBBLE_PAGE;

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error || bubblePage) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // No build do Bubble os assets são embutidos depois (scripts/build-bubble.mjs); não há pasta public.
    publicDir: bubblePage ? (false as const) : ('public' as const),
    build: bubblePage
      ? {
          outDir: `dist-bubble/${bubblePage}`,
          emptyOutDir: true,
          cssCodeSplit: false,
          rollupOptions: {
            input: {[bubblePage]: path.resolve(import.meta.dirname, `${bubblePage}.html`)},
          },
        }
      : {
          // Duas páginas independentes: cada uma vira uma página própria no Bubble.
          rollupOptions: {
            input: {
              faq: path.resolve(import.meta.dirname, 'faq.html'),
              helpdesk: path.resolve(import.meta.dirname, 'helpdesk.html'),
            },
          },
        },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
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
