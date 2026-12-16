import '../site.css'
import Rodape from '@/components/site/Rodape'

/**
 * A moldura do site público. O cabeçalho não entra aqui: a capa precisa
 * dele transparente e as outras páginas, sólido — quem decide é cada
 * página, com a propriedade `sobreposto`.
 */
export default function LayoutSite({ children }: { children: React.ReactNode }) {
  return (
    <div className="site">
      {children}
      <Rodape />
    </div>
  )
}
