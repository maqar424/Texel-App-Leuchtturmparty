import { defineConfig } from '@playwright/test';

// Läuft gegen den fertigen Container, siehe README.
export default defineConfig({
  testDir: 'e2e',
  // Treppengang und Möwe lassen sich nicht überspringen.
  timeout: 150_000,
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:8080',
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  },
});
