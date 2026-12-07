/** Etiqueta pequena (Conta, Débito direto, NFC, Em pausa). */
export function Etiqueta({ children }: { children: string }) {
  return (
    <span className="bg-soft text-ink rounded-full px-2 py-0.5 text-xs font-semibold">
      {children}
    </span>
  )
}
