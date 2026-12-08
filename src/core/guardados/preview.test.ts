import { describe, expect, it } from 'vitest'
import { lerPartilha, lerPreview, urlPublico } from './preview'

describe('pré-visualização de links', () => {
  it('Open Graph, com entidades e imagem relativa', () => {
    const html = `<html><head>
      <title>Ignorado</title>
      <meta property="og:title" content="Caril de grão &amp; espinafres">
      <meta content="/img/caril.jpg" property="og:image" />
      <meta property="og:site_name" content='Receitas da Ana'>
      <meta name="description" content="Rápido   e bom.">
    </head></html>`
    expect(lerPreview(html, 'https://receitas.pt/caril')).toEqual({
      titulo: 'Caril de grão & espinafres',
      imagem: 'https://receitas.pt/img/caril.jpg',
      descricao: 'Rápido e bom.',
      site: 'Receitas da Ana',
    })
  })

  it('sem Open Graph: <title> e o domínio', () => {
    const p = lerPreview('<title> Loja &#8211; Berço </title>', 'https://www.loja.pt/x')
    expect(p.titulo).toBe('Loja – Berço')
    expect(p.site).toBe('loja.pt')
    expect(p.imagem).toBeNull()
  })

  it('só endereços públicos (sem localhost nem redes privadas)', () => {
    expect(urlPublico('https://www.ikea.com/pt/pt/')).not.toBeNull()
    for (const u of [
      'http://localhost:54321',
      'http://127.0.0.1/',
      'http://192.168.1.1/',
      'http://10.0.0.2/',
      'http://169.254.169.254/latest',
      'file:///etc/passwd',
      'https://user:pw@x.pt/',
      'http://[::1]/',
      'nada',
    ])
      expect(urlPublico(u)).toBeNull()
  })
})

describe('partilha do telemóvel (Web Share Target)', () => {
  it('link no url', () => {
    expect(lerPartilha({ title: 'Berço', url: 'https://loja.pt/berco' })).toEqual({
      link: 'https://loja.pt/berco',
      titulo: 'Berço',
    })
  })
  it('link no texto (Instagram, Safari)', () => {
    expect(
      lerPartilha({ text: 'Vê esta receita https://www.instagram.com/p/abc/?igsh=1.' }),
    ).toEqual({ link: 'https://www.instagram.com/p/abc/?igsh=1', titulo: 'Vê esta receita' })
  })
  it('só texto (uma ideia)', () => {
    expect(lerPartilha({ text: 'Comprar prateleira' })).toEqual({
      link: null,
      titulo: 'Comprar prateleira',
    })
  })
})
