import { library, traderspost } from '@traderspost/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
    plugins: [react(), library(), traderspost({ port: 8902 })],
    build: {
        target: 'es2024',
        sourcemap: true,
        chunkSizeWarningLimit: 2_500,
    },
    test: { include: ['test/**/*.test.{ts,tsx}'] },
})
