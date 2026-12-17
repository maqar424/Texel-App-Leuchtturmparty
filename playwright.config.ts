import { defineConfig } from '@playwright/test';

// Läuft gegen den fertigen Container, siehe README.
export default defineConfig({
  testDir: 'e2e',
  // Auf Etage 1 gibt es zwölf Sekunden lang nur zuzusehen.
  timeout: 60_000,
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:8080',
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  },
});
