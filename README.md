# Terral Imóveis

Site e painel administrativo de uma corretora de imóveis do Cariri cearense
(Juazeiro do Norte, Crato e Barbalha). É uma **demonstração**: imóveis,
pessoas, telefones e valores são inventados, e não há banco de dados — tudo
nasce em `lib/dados/exemplos/` e fica no `localStorage` do navegador, na chave
`terral:v2`.

Next.js 16 · React 19 · TypeScript · CSS puro com variáveis · Motion · Leaflet.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # produção
```

---

## As duas metades

**O site** (`/`) é da corretora: capa com os imóveis em destaque, busca,
lista com filtros no endereço, ficha com galeria e mapa, e visita marcada na
hora.

**O painel** (`/painel`) é o trabalho do dia: imóveis e fotos, pessoas,
agenda de visitas, funil de venda, locação com carnê e repasse, financeiro
mês a mês, aparência do site e equipe.

Os dois são a mesma base. Visita pedida no site aparece na agenda do painel
antes de a página terminar de rolar; cor trocada no painel muda o site no
mesmo segundo.

---

## Roteiro de teste

1. **Capa** — a foto grande troca sozinha a cada 7 segundos; a tira embaixo
   escolhe qual. Passe o mouse e ela para.
2. **Marcar visita** — abra um imóvel, escolha dia e hora, preencha nome e
   WhatsApp, peça a visita. Depois abra `/painel/visitas`: ela está lá.
3. **Vender** — em `/painel/negocios`, abra um negócio em proposta e registre
   a venda. O imóvel vira "vendido" em `/painel/imoveis` e a comissão entra em
   `/painel/financeiro`.
4. **Carnê** — em `/painel/locacao`, abra um contrato, aba Carnê, dê baixa numa
   parcela: nasce o repasse ao proprietário, que aparece no financeiro. O botão
   de imprimir gera um carnê A4 limpo.
5. **Trocar de papel** — a pílula escura no canto troca quem está olhando.
   Como **corretor**, só a carteira dele; como **atendimento**, nenhum valor.
   Tente abrir `/painel/financeiro` pelo endereço: o painel recusa.
6. **Aparência** — em `/painel/aparencia`, mude a cor de destaque e o nome, e
   salve. Volte para o site.
7. **Celular** — tudo isso a 390 px de largura.

Para voltar à demonstração original, limpe o `localStorage` do site.

---

## Onde fica cada coisa

```
app/
  layout.tsx                  fontes, provedores, tema
  globals.css                 o sistema visual: cor, espaço, forma, movimento
  site.css · painel.css       o site público e o painel
  (site)/                     capa, lista, ficha do imóvel, contato
  painel/                     início, imóveis, pessoas, visitas, negócios,
                              locação, financeiro, aparência, equipe

components/
  base/                       peças dos dois lados (folha, abas, ícones,
                              gráficos, mapa, tema)
  painel/                     barra lateral, telas e fichas do painel
  site/                       cabeçalho, herói, busca, cartão, marcar visita

lib/
  tipos.ts                    o vocabulário inteiro
  acesso.ts                   permissão num lugar só
  agenda.ts                   horário de visita num lugar só
  vitrine.ts                  o que o site público pode ver
  mensagens.ts                catálogo de textos de WhatsApp
  consultas.ts · formato.ts   contas e formatação
  fotos.ts · imagem.ts        acervo de fotos e corte no navegador
  dados/
    armazem.tsx               os dados e as ações
    sessao.tsx                quem está olhando
    painel.ts                 o que as telas do painel usam
    exemplos/                 a demonstração
```

---

## As quatro decisões que sustentam o resto

**Duas portas.** Nenhuma tela conversa com dado cru: tudo passa por
`lib/dados/armazem.tsx` (dados) e `lib/dados/sessao.tsx` (quem está logado).
Trocar a demonstração por Supabase é trocar esses dois arquivos, sem tocar em
tela nenhuma.

**Permissão num lugar só.** `lib/acesso.ts` decide o que cada nível (dono,
corretor, atendimento) vê, e cada tela recebe os dados **já cortados**.
Filtrar no navegador não é segurança — quando o banco entrar, a RLS repete
exatamente estas regras, e ela é que vale.

**A agenda num lugar só.** `lib/agenda.ts` desenha os horários livres e recusa
a gravação. A mesma função serve o painel e o site, então horário que some de
um some do outro.

**A vitrine é uma lista branca.** `lib/vitrine.ts` recorta o que vai para a
rua: sem proprietário, sem corretor, sem contrato, sem comissão, e o endereço
vira bairro e cidade. Com banco, isso vira uma função `SECURITY DEFINER` com
as mesmas colunas.

---

## Fotos

72 fotos livres do Unsplash em `public/fotos/acervo/`, separadas por cena
(fachada, sala, quarto, cozinha, banheiro, comercial, rural, terreno) e
distribuídas por um roteiro de cada tipo de imóvel. Cada uma tem uma redução
de 560 px em `acervo/p/`, que é a que entra nas listas. A origem de cada
arquivo está em `public/fotos/CREDITOS.md`. **Nenhuma é de imóvel real de
terceiros.**

---

## Limites conscientes

- Sem banco e sem autenticação: `/painel` é público, é uma demonstração. A
  recusa por nível existe e funciona, mas é no navegador.
- Foto enviada pelo painel é reduzida no navegador e guardada como data-URI.
  Cabem algumas dezenas; passou disso, o navegador recusa.
- O sistema **nunca envia** mensagem: abre o WhatsApp com o texto digitado e
  quem decide mandar é a pessoa.
- Datas contam no fuso de Fortaleza.

---

## Se o contrato fechar

Banco no projeto Supabase existente, em schema próprio (`imoveis`), com
`tenant_id` em toda tabela e RLS por `is_member(tenant_id)`. Fotos em bucket
privado no Cloudflare R2, com link assinado — trocando só `caminhoDaFoto()`
em `lib/fotos.ts`.
