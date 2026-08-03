import Cabecalho from '@/components/Cabecalho'
import Rodape from '@/components/Rodape'

export default function LayoutSite({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a className="pular" href="#conteudo">
        Pular para o conteúdo
      </a>
      <Cabecalho />
      <main id="conteudo">{children}</main>
      <Rodape />
    </>
  )
}
