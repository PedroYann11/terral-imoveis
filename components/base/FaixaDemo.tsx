/**
 * A faixa do topo. Fica em toda página, pública e do painel.
 *
 * Não é enfeite: quem abrir o link precisa saber, na primeira linha, que
 * os imóveis, os nomes e os valores são inventados.
 */
export default function FaixaDemo() {
  return (
    <div className="faixa-demo">
      <b aria-hidden="true" />
      Demonstração · imóveis, pessoas e valores fictícios
    </div>
  )
}
