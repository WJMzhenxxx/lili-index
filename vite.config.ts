import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Inline <link rel="icon"> and <link rel="apple-touch-icon"> as data URIs
 * during private single-file build so dist/private/index.html stays 100% standalone.
 */
function inlinePrivateIconsPlugin(): Plugin {
  const toDataUri = (relPath: string) => {
    const buf = fs.readFileSync(path.resolve(__dirname, relPath));
    return `data:image/png;base64,${buf.toString('base64')}`;
  };
  return {
    name: 'inline-private-icons',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html
          .replace('/src/assets/favicon.png', toDataUri('src/assets/favicon.png'))
          .replace(
            '/src/assets/apple-touch-icon.png',
            toDataUri('src/assets/apple-touch-icon.png')
          );
      },
    },
  };
}

export default defineConfig(({ mode, command }) => {
  // Default dev server to private edition; production build explicitly uses --mode public or --mode private
  const edition = mode === 'public' ? 'public' : 'private';
  const isPrivate = edition === 'private';

  return {
    base: './',
    plugins: [
      react(),
      // Package private edition as a portable single-file HTML when building
      ...(command === 'build' && isPrivate
        ? [inlinePrivateIconsPlugin(), viteSingleFile()]
        : []),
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
