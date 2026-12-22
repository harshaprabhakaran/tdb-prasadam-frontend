import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    globals: true,
    env: { TZ: 'Asia/Kolkata' },
    server: { deps: { inline: ['redux-persist'] } },
    setupFiles: './src/setupTests.ts',
  },
})
