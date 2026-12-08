import { execSync } from 'node:child_process'
import { defineConfig, devices } from '@playwright/test'

/**
 * Testes de ponta a ponta (secção 13): tratar tarefa, escrita livre e compras sem rede,
 * contra o Supabase local (`pnpm exec supabase start`) e o build de produção.
 */
const local = JSON.parse(
  execSync('pnpm exec supabase status -o json', {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  }),
) as Record<string, string>

process.env.E2E_SUPABASE_URL = local.API_URL
process.env.E2E_SUPABASE_SECRET = local.SECRET_KEY ?? local.SERVICE_ROLE_KEY

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  timeout: 30_000,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    locale: 'pt-PT',
    timezoneId: 'Europe/Lisbon',
    trace: 'off',
  },
  projects: [
    { name: 'sessao', testMatch: /sessao\.setup\.ts/ },
    {
      name: 'iphone',
      dependencies: ['sessao'],
      use: {
        ...devices['iPhone 15'],
        browserName: 'chromium',
        storageState: 'e2e/.sessao/nuno.json',
      },
    },
  ],
  webServer: {
    command: 'pnpm build && pnpm preview',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    env: {
      VITE_SUPABASE_URL: local.API_URL!,
      VITE_SUPABASE_ANON_KEY: local.PUBLISHABLE_KEY ?? local.ANON_KEY!,
    },
  },
})
