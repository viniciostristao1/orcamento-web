# Gerador de Orçamentos — Toyota Weiand Lajeado

App local (arquivo `.html` único, que funciona sem internet) para gerar orçamentos de oficina, flyers de promoção de pneus, acompanhar contatos de WhatsApp e tabelas de apoio.
O resultado é exportado como **PNG** e enviado ao cliente pelo WhatsApp.

> **Comece por [`AGENTS.md`](AGENTS.md)** (único arquivo de entrada: regras, estado atual §7, mapa do código).
> [`CLAUDE.md`](CLAUDE.md) — resumo carregado sozinho pelo Claude Code.
> [`OPERACAO.md`](OPERACAO.md) — publicar, voltar versão e o que fazer em erro.
> [`PROTOCOLO_VPS.md`](PROTOCOLO_VPS.md) — como rodar as checagens sem derrubar a VPS compartilhada.
> [`DECISOES.md`](DECISOES.md) · [`PENDENCIAS.md`](PENDENCIAS.md) · [`APRENDIZADOS.md`](APRENDIZADOS.md) (diário das versões recentes; histórico em [`docs/aprendizados/`](docs/aprendizados/)).
> Skills do projeto em `.claude/skills/` (tabela no `AGENTS.md` §0); scripts em `scripts/`.

## Abas

- **Orçamentos** — cola a descrição do reparo + os dados do orçamento, aplica desconto em
  peças, parcela, exporta o PNG e guarda no histórico (placa, telefone e cor do cliente).
- **Tire Flyer** — cola a tabela de pneus e gera o flyer de promoção (Vitrine da loja) em PNG.
- **Dados** — tabelas e notas de apoio (peças, O.S's etc.).
- **Revisões** — projeta a próxima revisão a partir das passagens do portal Toyota.
- **Calendário** — os lembretes dos históricos num calendário do mês.

**Peças opcionais em volta do app:** [`extensao/`](extensao/LEIA-ME.md) (extensão do Chrome que traz o orçamento do Átria e o cliente do HSV) e
[`ponte/`](ponte/LEIA-ME.md) (o dono pergunta e pede mudanças pelo chat; usa um servidor próprio e nasce desligada).

## Comandos

```bash
npm ci               # dependências, nas versões do package-lock (Node 20)
npm run dev          # servidor de desenvolvimento
npm run typecheck    # tsc -b (src/ e tests/)
npm run lint         # oxlint
npm test             # vitest run (suíte inteira 5 a 10 min; ver PROTOCOLO_VPS.md)
npm run build        # gera dist/index.html (arquivo único entregue ao usuário)
```

## Entrega

Cada versão sai em `Orcamento-vX.Y.Z.html` + cópia estável `Orcamento.html` na
[página de releases](https://github.com/viniciostristao1/orcamento-web/releases/latest).
Link fixo do usuário:
`https://github.com/viniciostristao1/orcamento-web/releases/latest/download/Orcamento.html`
(baixar e substituir o arquivo **na mesma pasta**, para manter o `localStorage`).
