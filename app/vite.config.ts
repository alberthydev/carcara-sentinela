import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => ({
  plugins: [
    vue(), vueDevTools(), tailwindcss(),
    {
      name: 'google-sign-in',
      transformIndexHtml: (html, { filename }) =>
        mode === 'apresentacao' || !filename.endsWith('index.html') ? html : {
          html,
          tags: [{ tag: 'script', attrs: { src: 'https://accounts.google.com/gsi/client', async: true, defer: true }, injectTo: 'body' }],
        },
    },
  ],
  build: mode === 'demo' ? {
    outDir: 'dist-demo',
    rolldownOptions: {
      input: fileURLToPath(new URL('./demo.html', import.meta.url)),
    },
  } : mode === 'apresentacao' ? { outDir: 'dist-apresentacao' } : undefined,
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    allowedHosts: true,
    hmr: {
      clientPort: 5173,
    },
    proxy: {
      '/api': {
        target: 'http://api:3000',
        changeOrigin: true,
      },
    },
  },
}))
