// Gera supabase/functions/_shared/nucleo.gen.js: o motor de datas, os textos das notificações e
// as regras do NFC (src/core/servidor.ts) num só ficheiro, com rrule e date-fns-tz lá dentro, para
// as Edge Functions (Deno) usarem o mesmo código da app. Correr depois de mexer nesses ficheiros:
//   pnpm nucleo:deno
import { build } from 'vite'
import { fileURLToPath } from 'node:url'

const raiz = fileURLToPath(new URL('..', import.meta.url))

await build({
  root: raiz,
  configFile: false,
  logLevel: 'warn',
  publicDir: false,
  build: {
    lib: {
      entry: 'src/core/servidor.ts',
      formats: ['es'],
      fileName: () => 'nucleo.gen.js',
    },
    outDir: 'supabase/functions/_shared',
    emptyOutDir: false,
    minify: false,
    sourcemap: false,
    target: 'es2022',
    rollupOptions: {
      output: {
        banner:
          '// GERADO por scripts/motor-deno.mjs a partir de src/core/servidor.ts. Não editar à mão.\n// deno-lint-ignore-file\n// @ts-nocheck',
      },
    },
  },
})
