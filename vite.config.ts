import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base so the build works at https://<user>.github.io/<repo>/ without
// knowing the repo name.
export default defineConfig({
  base: './',
  build: { chunkSizeWarningLimit: 1100 },
  plugins: [react()],
})
