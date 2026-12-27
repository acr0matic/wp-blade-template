import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vue from '@vitejs/plugin-vue';
import { defineConfig, loadEnv } from 'vite';

const hotFile = resolve('public/hot');

const wordpress = {
  name: 'wordpress',
  apply: 'serve',
  configureServer(server) {
    server.httpServer?.once('listening', () => {
      mkdirSync(resolve('public'), { recursive: true });
      writeFileSync(hotFile, server.config.server.origin);

      const cleanup = () => rmSync(hotFile, { force: true });
      server.httpServer.once('close', cleanup);
      process.once('exit', cleanup);
    });
  },
  handleHotUpdate({ file, server }) {
    if (file.endsWith('.php')) {
      server.ws.send({ type: 'full-reload' });
      return [];
    }
  },
};

export default defineConfig(({ mode }) => {
  const { WP_URL = 'http://localhost', WP_VITE_PORT = '5173' } = loadEnv(mode, process.cwd(), 'WP_');
  const port = Number(WP_VITE_PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new Error('Укажите WP_VITE_PORT от 1 до 65535.');
  }

  return {
    base: './',
    publicDir: false,
    plugins: [vue(), wordpress],
    resolve: {
      alias: { '@assets': resolve('src/assets') },
    },
    server: {
      origin: `http://127.0.0.1:${port}`,
      host: '127.0.0.1',
      port,
      strictPort: true,
      cors: { origin: new URL(WP_URL).origin },
      fs: { allow: ['src/js', 'src/scss', 'src/assets', 'node_modules'] },
      watch: { ignored: ['**/.superpowers/**', '**/vendor/**', '**/public/**', '**/dist/**'] },
    },
    css: {
      preprocessorOptions: {
        scss: { silenceDeprecations: ['import', 'global-builtin', 'if-function', 'color-functions'] },
      },
    },
    build: {
      outDir: 'public/assets',
      assetsDir: '',
      manifest: 'manifest.json',
      rolldownOptions: { input: 'src/js/app.js' },
    },
  };
});
