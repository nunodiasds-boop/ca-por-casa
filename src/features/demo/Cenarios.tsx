import { Cartao, Seccao } from '@/components/Pagina'
import {
  adiar,
  dataLocal as dl,
  desfazer,
  diaMes,
  estado,
  horaEmLisboa,
  instanteEmLisboa,
  lerRegra,
  proximaOcorrencia,
  tratar,
  type DataLocal,
  type ItemMotor,
} from '@/core/recorrencia'

const base: ItemMotor = {
  tipo: 'tarefa',
  quem: 'qualquer',
  proximo_quem: null,
  essencial: false,
  periodicidade: 'mensal',
  rrule: 'FREQ=MONTHLY;BYMONTHDAY=6',
  modo: 'fixa',
  janela_dias: 3,
  data_inicio: null,
  proxima_data: '2027-01-06',
  adiado_para: null,
  debito_direto: false,
}
const em = (d: string, h = '10:00') => instanteEmLisboa(dl(d), h)
const fmt = (d: DataLocal | null) => (d ? diaMes(d) + ' ' + d.slice(0, 4) : 'nenhuma')

function serie(rrule: string, desde: string, n: number) {
  const r = lerRegra(rrule)
  const out: DataLocal[] = []
  let a = dl(desde)
  for (let i = 0; i < n; i++) out.push((a = proximaOcorrencia(r, a, dl(desde))))
  return out.map((d) => diaMes(d)).join(', ')
}

/** Os casos da secção 5.4, calculados ao vivo pelo motor. */
function cenarios(): { titulo: string; resultado: string }[] {
  const alterna = {
    ...base,
    quem: 'alternar' as const,
    proximo_quem: 'nuno' as const,
    adiado_para: '2027-01-07',
  }
  const tratada = tratar(alterna, { quem: 'nuno', agora: em('2027-01-07') })
  const reposta = desfazer({ ...tratada.conclusao, desfeita: false })
  const pausa = [{ inicio: '2027-01-20', fim: '2027-03-20', ativa: true }]
  const adiada = { ...base, ...adiar(base, 7, dl('2027-01-06')) }

  return [
    {
      titulo: 'Mensal no dia 31, a partir de 31 jan 2027',
      resultado: serie('FREQ=MONTHLY;BYMONTHDAY=31', '2027-01-31', 4),
    },
    {
      titulo: 'Mensal no dia 31 em 2028 (bissexto)',
      resultado: serie('FREQ=MONTHLY;BYMONTHDAY=31', '2028-01-31', 2),
    },
    {
      titulo: 'Data fixa (dia 6) tratada a 10 jan',
      resultado:
        'próxima ' + fmt(tratar(base, { quem: 'nuno', agora: em('2027-01-10') }).item.proxima_data),
    },
    {
      titulo: 'Depois de feita (mensal) tratada a 10 jan',
      resultado:
        'próxima ' +
        fmt(
          tratar(
            { ...base, modo: 'depois_feita', rrule: 'FREQ=MONTHLY' },
            { quem: 'nuno', agora: em('2027-01-10') },
          ).item.proxima_data,
        ),
    },
    {
      titulo: 'Conta de 6 nov tratada em atraso a 10 jan',
      resultado:
        'próxima ' +
        fmt(
          tratar(
            { ...base, tipo: 'conta', proxima_data: '2026-11-06' },
            { quem: 'nuno', agora: em('2027-01-10') },
          ).item.proxima_data,
        ) +
        ' (cada fatura conta)',
    },
    {
      titulo: 'Tarefa às 01:30 no domingo 28 mar 2027 (hora não existe)',
      resultado: 'toca às ' + horaEmLisboa(em('2027-03-28', '01:30')),
    },
    {
      titulo: 'Tarefa às 01:30 no domingo 31 out 2027 (hora repetida)',
      resultado:
        em('2027-10-31', '01:30').toISOString().slice(11, 16) +
        ' UTC (a primeira, ainda hora de verão)',
    },
    {
      titulo: 'Semestral abril e outubro, a partir de 15 jan 2027',
      resultado: serie('FREQ=YEARLY;BYMONTH=4,10;BYMONTHDAY=1', '2027-01-15', 3),
    },
    {
      titulo: 'Alternar: vez do Nuno, adiada, tratada pelo Nuno',
      resultado: `vez passa à ${tratada.item.proximo_quem === 'rita' ? 'Rita' : 'Nuno'}; desfazer repõe ${fmt(reposta.proxima_data)}, adiada para ${fmt(reposta.adiado_para)}, vez do ${reposta.proximo_quem === 'nuno' ? 'Nuno' : '?'}`,
    },
    {
      titulo: 'Pausa 20 jan–20 mar; tarefa de 6 fev, vista a 21 mar',
      resultado: `${estado({ ...base, proxima_data: '2027-02-06' }, dl('2027-03-21'), pausa).estado === 'hoje' ? 'Hoje' : '?'}; tratada salta para ${fmt(tratar({ ...base, proxima_data: '2027-02-06' }, { quem: 'nuno', agora: em('2027-03-21') }).item.proxima_data)}`,
    },
    {
      titulo: 'Janela de 3 dias para 1 fev, vista a 29 jan',
      resultado:
        estado({ ...base, proxima_data: '2027-02-01' }, dl('2027-01-29')).estado === 'em_breve'
          ? 'Em breve'
          : '?',
    },
    {
      titulo: 'Janela de 7 dias para 5 jan 2028, vista a 29 dez 2027',
      resultado:
        estado({ ...base, proxima_data: '2028-01-05', janela_dias: 7 }, dl('2027-12-29')).estado ===
        'em_breve'
          ? 'Em breve'
          : '?',
    },
    {
      titulo: 'Data fixa dia 6 adiada 1 semana e tratada a 13 jan',
      resultado: `adiada para ${fmt(dl(adiada.adiado_para))}; próxima continua ${fmt(tratar(adiada, { quem: 'nuno', agora: em('2027-01-13') }).item.proxima_data)}`,
    },
  ]
}

export function Cenarios() {
  return (
    <Seccao titulo="Casos da secção 5.4 (calculados agora)">
      <Cartao>
        <dl className="flex flex-col gap-3">
          {cenarios().map((c) => (
            <div key={c.titulo}>
              <dt className="text-muted text-sm">{c.titulo}</dt>
              <dd className="font-semibold">{c.resultado}</dd>
            </div>
          ))}
        </dl>
      </Cartao>
    </Seccao>
  )
}
