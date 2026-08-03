/**
 * Corta e redimensiona a foto no próprio navegador (canvas, sem lib) antes
 * de guardar. Sem isso, uma foto de celular de 6 MB estoura o localStorage
 * na segunda tentativa.
 */
export async function prepararFoto(arquivo: File, largura = 1000, proporcao = 4 / 3): Promise<string> {
  const fonte = await lerComoDataURL(arquivo)
  const img = await carregarImagem(fonte)

  const altura = Math.round(largura / proporcao)
  const tela = document.createElement('canvas')
  tela.width = largura
  tela.height = altura
  const ctx = tela.getContext('2d')
  if (!ctx) return fonte

  // corte central mantendo a proporção
  const escala = Math.max(largura / img.width, altura / img.height)
  const l = img.width * escala
  const a = img.height * escala
  ctx.drawImage(img, (largura - l) / 2, (altura - a) / 2, l, a)

  return tela.toDataURL('image/jpeg', 0.82)
}

function lerComoDataURL(arquivo: File): Promise<string> {
  return new Promise((resolver, rejeitar) => {
    const leitor = new FileReader()
    leitor.onload = () => resolver(String(leitor.result ?? ''))
    leitor.onerror = () => rejeitar(new Error('Não foi possível ler o arquivo.'))
    leitor.readAsDataURL(arquivo)
  })
}

function carregarImagem(src: string): Promise<HTMLImageElement> {
  return new Promise((resolver, rejeitar) => {
    const img = new Image()
    img.onload = () => resolver(img)
    img.onerror = () => rejeitar(new Error('Imagem inválida.'))
    img.src = src
  })
}
