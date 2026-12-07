/** Paletas da secção 12 da especificação. Fonte única de verdade para os temas. */
export const CHAVES_COR = [
  'bg',
  'surf',
  'ink',
  'muted',
  'acc',
  'onAcc',
  'soft',
  'line',
  'warn',
] as const
export type ChaveCor = (typeof CHAVES_COR)[number]
export type Paleta = Record<ChaveCor, string>

export const TEMAS = {
  salvia: {
    nome: 'Sálvia',
    cores: {
      bg: '#F4F6F1',
      surf: '#FFFFFF',
      ink: '#1E2A22',
      muted: '#56655A',
      acc: '#2F6B4C',
      onAcc: '#FFFFFF',
      soft: '#E2EEE6',
      line: '#DCE3DA',
      warn: '#B0412A',
    },
  },
  oceano: {
    nome: 'Oceano',
    cores: {
      bg: '#F2F5FA',
      surf: '#FFFFFF',
      ink: '#13203B',
      muted: '#4E5B75',
      acc: '#1F5FD6',
      onAcc: '#FFFFFF',
      soft: '#E1EAFB',
      line: '#D8DFEB',
      warn: '#B3372B',
    },
  },
  terracota: {
    nome: 'Terracota',
    cores: {
      bg: '#FAF5F0',
      surf: '#FFFFFF',
      ink: '#2B1D16',
      muted: '#6B5548',
      acc: '#A9441F',
      onAcc: '#FFFFFF',
      soft: '#F5E2D6',
      line: '#EADCD0',
      warn: '#9E2B2B',
    },
  },
  lavanda: {
    nome: 'Lavanda',
    cores: {
      bg: '#F6F4FB',
      surf: '#FFFFFF',
      ink: '#221A38',
      muted: '#5D5577',
      acc: '#5B3FD9',
      onAcc: '#FFFFFF',
      soft: '#E8E2FF',
      line: '#E1DCEF',
      warn: '#B3372B',
    },
  },
  sol: {
    nome: 'Sol',
    cores: {
      bg: '#FFFAEC',
      surf: '#FFFFFF',
      ink: '#2A2312',
      muted: '#675C40',
      acc: '#8A5A0B',
      onAcc: '#FFFFFF',
      soft: '#FCEBC2',
      line: '#EEE3C6',
      warn: '#A8322A',
    },
  },
  grafite: {
    nome: 'Grafite',
    cores: {
      bg: '#F4F4F2',
      surf: '#FFFFFF',
      ink: '#161616',
      muted: '#585858',
      acc: '#161616',
      onAcc: '#FFFFFF',
      soft: '#E6E6E3',
      line: '#DDDDDA',
      warn: '#B3372B',
    },
  },
  rosa: {
    nome: 'Rosa',
    cores: {
      bg: '#FCF4F6',
      surf: '#FFFFFF',
      ink: '#2E1520',
      muted: '#6E4E5B',
      acc: '#B4285E',
      onAcc: '#FFFFFF',
      soft: '#F8DDE7',
      line: '#EFDCE3',
      warn: '#9E2B2B',
    },
  },
  noite: {
    nome: 'Noite',
    cores: {
      bg: '#111318',
      surf: '#1B1E26',
      ink: '#ECEEF3',
      muted: '#A3A9B7',
      acc: '#7FD1A8',
      onAcc: '#0E1A14',
      soft: '#1F3A2D',
      line: '#2B2F3A',
      warn: '#F08A7A',
    },
  },
} as const satisfies Record<string, { nome: string; cores: Paleta }>

export type IdTema = keyof typeof TEMAS
export const IDS_TEMA = Object.keys(TEMAS) as IdTema[]
export const TEMA_POR_DEFEITO: IdTema = 'salvia'
export const TEMA_ESCURO: IdTema = 'noite'

export type Modo = 'claro' | 'escuro' | 'auto'

/** Nome da variável CSS de uma cor: onAcc -> --on-acc */
export const varCss = (k: ChaveCor) => `--${k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}`

/** Tema efetivo: no modo escuro (ou automático com o sistema escuro) usa sempre «Noite». */
export function temaEfetivo(tema: IdTema, modo: Modo, sistemaEscuro: boolean): IdTema {
  if (modo === 'escuro' || (modo === 'auto' && sistemaEscuro)) return TEMA_ESCURO
  return tema
}

/** Razão de contraste WCAG 2.x entre duas cores #RRGGBB. */
export function contraste(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    }) as [number, number, number]
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [x, y] = [lum(a), lum(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}
