import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode, command }) => {
  // Default dev server to private edition; production build explicitly uses --mode public or --mode private
  const edition = mode === 'public' ? 'public' : 'private';
  const isPrivate = edition === 'private';

  return {
    base: './',
    plugins: [
      react(),
      // Package private edition as a portable single-file HTML when building
      ...(command === 'build' && isPrivate ? [viteSingleFile()] : []),
    ],
    define: {
      __IS_PRIVATE__: JSON.stringify(isPrivate),
      __APP_EDITION__: JSON.stringify(edition),
    },
    resolve: {
      alias: {
        '@admin': path.resolve(
          __dirname,
          isPrivate ? 'src/admin/index.ts' : 'src/admin/noop.ts'
        ),
      },
    },
    build: {
      outDir: isPrivate ? 'dist/private' : 'dist/public',
      emptyOutDir: true,
      assetsInlineLimit: isPrivate ? 100_000_000 : 4096,
    },
  };
});
