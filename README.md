# Terral Imóveis

Site + painel administrativo de uma imobiliária fictícia do Cariri cearense
(Juazeiro do Norte, Crato e Barbalha). **Projeto de portfólio**: não existe
backend. Os dados nascem em `lib/store.ts` e persistem no `localStorage` do
navegador — o que você fizer no painel aparece no site na hora e continua lá
depois de recarregar.

Next.js 14 (App Router) · TypeScript · CSS puro com variáveis · Leaflet.

---

## Rodar

```bash
npm install
npm run dev      # http://localhost:3000
```

Para gerar a versão de produção:

```bash
npm run build
npm start
```

> Durante o build, o Next tenta otimizar a folha de estilo do Google Fonts.
> Sem internet ele apenas avisa e segue — as famílias de reserva declaradas em
> `globals.css` seguram o layout. Para rodar 100% offline, apague o `<link>`
> do Google Fonts em `app/layout.tsx`.

---

## Onde fica cada coisa

```
app/
  layout.tsx              fontes, <Loja /> (hidrata localStorage + tema), <Aviso />
  globals.css             TODO o sistema visual: tokens, componentes, animação do herói
  icon.svg                favicon
  (site)/
    layout.tsx            cabeçalho + rodapé do site público
    page.tsx              home: herói, destaques, mapa, passo a passo
    imoveis/page.tsx      busca com filtros e alternância lista/mapa
    imoveis/[id]/page.tsx galeria, ficha, mapa do endereço e marcação de visita
  admin/
    layout.tsx            estrutura do painel
    page.tsx              resumo: KPIs, gráficos, mais procurados, próximas visitas
    imoveis/page.tsx      CRUD da carteira
    visitas/page.tsx      agenda, agrupada por dia
    aparencia/page.tsx    cores da marca, dias de atendimento, datas bloqueadas

components/
  PlantaViva.tsx          a casa que se monta em camadas (elemento assinatura)
  Parallax.tsx            translateY no scroll, respeitando prefers-reduced-motion
  Revelar.tsx             revelação por IntersectionObserver
  Cabecalho.tsx / Rodape.tsx
  CartaoImovel.tsx        cartão reaproveitado em home, busca e painel
  Mapa.tsx                Leaflet cru, carregado só no navegador
  MapaImoveis.tsx         lista + mapa sincronizados nos dois sentidos
  AgendarVisita.tsx       agenda, validação e confirmação com o gradiente da marca
  Aviso.tsx               aviso flutuante único, chamável de qualquer lugar
  painel/
    BarraLateral.tsx      sidebar no desktop, barra inferior no celular
    Graficos.tsx          rosca e linha com área, SVG à mão
    EditorImovel.tsx      formulário inline com upload de fotos

lib/
  store.ts                estado, seed do Cariri e todas as ações
  useLoja.tsx             hook (useSyncExternalStore) + aplicação do tema
  tipos.ts                Imovel, Visita, Disponibilidade, Tema
  masks.ts                telefone, moeda, datas
  agenda.ts               horários livres de um dia
  imagem.ts               corte 4:3 e redimensionamento em canvas
  fotos.ts                fotos de demonstração geradas em SVG
```

---

## Padrões do manual, e onde eles estão

| Padrão | Adaptação |
|---|---|
| 1 — Hero SVG animado | Uma casa em traço de prancheta se levanta em 8 camadas (terreno → laje → alvenaria → cobertura → esquadrias → luz → vegetação → cotas), ciclo de 14 s, e se desmonta na mesma ordem. Parallax de 0,06 no scroll. |
| 2 — Tema por variáveis CSS | Tudo em `:root`. O painel escreve `--primaria` e `--destaque` com `setProperty` e o site inteiro muda em tempo real. |
| 3 — Sidebar responsiva | Um componente só. Abaixo de 720 px vira `position: fixed; bottom: 0`, só ícones. |
| 4 — CRUD | Foto + título + preço, toggle "No ar / Reservado" em um clique, editar expande formulário inline, upload corta em 4:3 no canvas, arquivar é `ativo: false` (nunca apaga). |
| 5 — Dashboard SVG | Rosca com `stroke-dasharray`/`stroke-dashoffset`; linha com área em `<linearGradient>`. KPI da carteira em gradiente. |
| 6 — Agendamento | Disponibilidade por dia da semana + bloqueio de datas específicas. Quando não há horário, a tela explica o motivo e oferece o próximo dia com vaga. |
| 7 — Máscaras | `(88) 9 9271-7158` reaproveitada tal e qual, mais moeda e datas. |
| 8 — Confirmação | Visita marcada devolve cartão no gradiente da marca com número de protocolo. |
| 9 — Fallback | `FOTO_RESERVA`, centro do mapa de reserva, `?? padrão` em toda leitura do store. |

---

## Adaptar para outro negócio

1. **Cores:** troque os hex em `:root` (`app/globals.css`) e em `TEMA_PADRAO`
   (`lib/store.ts`). Nada de cor solta em componente.
2. **Marca:** o SVG da casinha aparece em `Cabecalho.tsx`, `BarraLateral.tsx` e
   `app/icon.svg`.
3. **Elemento do herói:** reescreva `PlantaViva.tsx` mantendo a estrutura — cada
   `<g className="camada">` é uma etapa, e o CSS já escalona os atrasos até 8.
4. **Dados:** `IMOVEIS_INICIAIS` e `VISITAS_INICIAIS` em `lib/store.ts`.
5. **Fotos:** troque `lib/fotos.ts` por imagens em `public/` se quiser fotos
   reais. Elas são SVG gerado em código de propósito — abrem offline e nunca
   dependem de link de CDN que expira.

---

## Limites conscientes

- Sem banco, sem autenticação: `/admin` é público, é uma demonstração.
- As fotos ficam no `localStorage` como data-URI. Cabem umas dezenas; passou
  disso, o navegador recusa e o app segue só com a memória da sessão.
- WhatsApp e e-mail do rodapé simulam o envio com um aviso, sem integração.
- Datas e horários usam o fuso do navegador.
