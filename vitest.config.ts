// Réglages des tests, séparés de vite.config.ts : Vitest embarque sa propre version de Vite,
// dont les types ne correspondent pas à celle du projet.
import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config'

export default mergeConfig(viteConfig, defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/__tests__/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/utils/**', 'src/components/**', 'src/pages/**'],
      exclude: ['src/**/*.d.ts'],
    },
  },
}))
