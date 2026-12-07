/** "data fixa" / "depois de feita" */
export const textoModo = (modo: 'fixa' | 'depois_feita') =>
  modo === 'fixa' ? 'data fixa' : 'depois de feita'

/** "MB · Ent. 21212 · Ref. 123 456 789" */
export const textoMb = (entidade: string | null, referencia: string) =>
  `MB · Ent. ${entidade ?? '—'} · Ref. ${referencia.replace(/(\d{3})(?=\d)/g, '$1 ')}`
