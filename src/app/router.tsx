import { createBrowserRouter } from 'react-router'
import { Layout } from './Layout'
import { Entrar } from '@/features/entrar/Entrar'
import { Hoje } from '@/features/hoje/Hoje'
import { Tarefas } from '@/features/tarefas/Tarefas'
import { Compras } from '@/features/compras/Compras'
import { Agenda } from '@/features/agenda/Agenda'
import { Mais } from '@/features/mais/Mais'
import { Receitas } from '@/features/receitas/Receitas'
import { Bebe } from '@/features/bebe/Bebe'
import { Ferias } from '@/features/ferias/Ferias'
import { Guardados } from '@/features/guardados/Guardados'
import { Casa } from '@/features/casa/Casa'
import { Nos } from '@/features/nos/Nos'
import { Definicoes } from '@/features/definicoes/Definicoes'
import { Demo } from '@/features/demo/Demo'
import { Partilhar } from '@/features/partilhar/Partilhar'
import { OPCIONAIS } from '@/core/funcionalidades'
import { TratarAutocolante } from '@/features/nfc/TratarAutocolante'

export const router = createBrowserRouter([
  { path: '/entrar', element: <Entrar /> },
  {
    element: <Layout />,
    children: [
      { index: true, element: <Hoje /> },
      { path: 'tarefas', element: <Tarefas /> },
      { path: 'compras', element: <Compras /> },
      { path: 'agenda', element: <Agenda /> },
      { path: 'mais', element: <Mais /> },
      { path: 'receitas', element: <Receitas /> },
      { path: 'bebe', element: <Bebe /> },
      { path: 'ferias', element: <Ferias /> },
      { path: 'guardados', element: <Guardados /> },
      { path: 'casa', element: <Casa /> },
      { path: 'nos', element: <Nos /> },
      { path: 'definicoes', element: <Definicoes /> },
      // Partilha do telemóvel (Web Share Target, ver vite.config.ts).
      { path: 'partilhar', element: <Partilhar /> },
      // Autocolantes NFC (forma B): opcional após rollout, ver src/core/funcionalidades.ts.
      ...(OPCIONAIS.nfc ? [{ path: 't/:slug', element: <TratarAutocolante /> }] : []),
      // Demonstração com dados fictícios durante o sprint; sai no Dia 7.
      { path: 'demo', element: <Demo /> },
      { path: '*', element: <Hoje /> },
    ],
  },
])
