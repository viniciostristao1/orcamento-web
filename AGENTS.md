# AGENTS — Gerador de Orçamentos (Toyota Weiand Lajeado)

> **Leia este arquivo primeiro** em toda tarefa deste projeto. Ele diz o que vale **hoje**.
> Mapa dos outros documentos:
>
> | Arquivo | Para quê |
> |---|---|
> | [`OPERACAO.md`](OPERACAO.md) | Publicar, **voltar versão (rollback)**, o que fazer em erro, limites do ambiente |
> | [`DECISOES.md`](DECISOES.md) | Decisões do usuário que **continuam valendo** (1 linha cada) |
> | [`PENDENCIAS.md`](PENDENCIAS.md) | O que está em aberto |
> | [`APRENDIZADOS.md`](APRENDIZADOS.md) | Diário técnico de **cada versão** (anexar a cada entrega) |
> | [`docs/AGENTS-legado-v0.204.md`](docs/AGENTS-legado-v0.204.md) | AGENTS antigo (changelog detalhado até a v0.204) — só consulta |
> | `.claude/skills/publicar-orcamento/` | Skill **só do Claude Code** que executa o `OPERACAO.md` §1 com as checagens |
>
> **Mais de uma IA trabalha neste projeto.** O procedimento oficial de entrega é o
> **`OPERACAO.md`** — vale para qualquer agente. A skill é um atalho do Claude Code e espelha o
> `OPERACAO.md`: quem mudar o procedimento atualiza **os dois** no mesmo commit. Antes de começar,
> rodar `git pull` e ler as últimas entradas do `APRENDIZADOS.md` (outro agente pode ter publicado).

Versão atual: ver `package.json` (`version`) = `src/utils/versao.ts` (`VERSAO`).
Este arquivo foi revisado na **v0.226.0** (auditoria de estrutura, 30/11/2026).

---

## 1. O que é

App **local** (um único arquivo `.html`, aberto com duplo clique no Chrome, **sem servidor,
sem internet, sem IA**) para o consultor da oficina gerar **orçamentos** em PNG e mandar ao
cliente pelo WhatsApp. Origem: app do Google AI Studio migrado para Vite (o **layout de saída**
original é contrato).

**Abas** (`src/App.tsx` — todas montadas, a inativa com `hidden`, para não perder o digitado):

| Aba | Pasta | O que faz |
|---|---|---|
| **Orçamentos** | `src/components/OrcamentosApp.tsx` + `src/sistema/` | Lista de itens colada (card **CLAUDE**) ou PDF/print do sistema (card **SISTEMA**, pdf.js + OCR) → soma, desconto em peças, parcelas → prévia → **PNG** + histórico |
| **Tire Flyer** | `src/tire/` | Tabela de pneus colada (TAB) → flyer de promoção 750px (7 layouts) → PNG; a borracha do DADOS DA TABELA limpa tabela + CONTATO, nunca o histórico (v0.236) |
| **Dados** | `src/dados/` | Tabelas e notas de apoio em sub-abas (peças, O.S's…), com busca |
| **Revisões** | `src/revisoes/` | Passagens do HSV (portal Toyota; coluna esquerda: **HSV → PRÓXIMA REVISÃO → PASSAGENS**) → projeção da próxima revisão (10 mil km / 12 meses) + lista com lembrete e WhatsApp |
| **Calendário** | `src/calendario/` | Grade do mês com os lembretes dos 3 históricos (só leitura, v0.199); legenda com a contagem do mês por tipo (v0.235); etiqueta mostra só o nome, a hora fica no tooltip (v0.236) |

Lista das abas = `ABAS` em `src/App.tsx` (rótulos renomeáveis com duplo clique, `rotulos_v1`).

Header: logo, selo `vX.Y.Z`, notas gerais, sino de lembretes, cadeado (senha local),
engrenagem (tema + backup). Lateral esquerda: **MENU DADOS** (atalhos para as sub-abas de Dados).

**Layout atual da aba Orçamentos** (v0.220–0.238): grade `124px | centro | 404px` no desktop (menu 170px até a v0.237; direita 386px até a v0.235, 404px desde a v0.236; a v0.238 tentou 457px e foi desfeita na v0.239). MENU DADOS (`MenuDados.tsx`) só existe nesta aba.
Centro: **CLAUDE** no topo (cabeçalho: + e novo manual roxos, **Histórico** — `BotaoHistorico`, o mesmo do SISTEMA, v0.235 —, borracha; WhatsApp do cliente + Revisão aprovada + Parcelas numa fileira só — v0.236 (Desconto saiu na v0.240), colunas
`minmax(212px,1.3fr) | minmax(164px,1fr) | 88px`, 2 por linha abaixo de `md`; lista colada), depois o **RESUMO LÍQUIDO** (v0.241: entre o CLAUDE e o SISTEMA, na coluna do centro; TOTAL PEÇAS, TOTAL SERVIÇOS, DESC. e VALOR LÍQUIDO numa linha — `sm:grid-cols-4`) e o **SISTEMA** abaixo. **Peças na Revisão** fica no card RESUMO LÍQUIDO
(1º item, com o **Desconto em Peças (%)** estreito à direita na mesma linha — v0.240; Peças recalcula na hora — `trocarPecasDaRevisao`, v0.232).
**DESC. e VALOR LÍQUIDO só aparecem depois do play** "Calcular desconto" (abaixo dos cartões; traço "—" antes; esmaecidos +
"Desatualizado — recalcular" quando peças/itens/revisão/% mudam; `descCalc` + `calcularDesconto` no OrcamentosApp). O play aplica o
% no resumo e no registro da tela (`atualizarDescontoHistorico`); a fórmula é a de sempre (`recalcularComSelecao`). TOTAL PEÇAS/SERVIÇOS são ao vivo.
O campo de desconto só existe com documento na tela (como Peças na Revisão). Direita: fileira de botões + **prévia** do
documento (escala 0,45 — `escala` no QuoteTable **e** `.preview-orcamento` no index.css, mudar
juntos; o documento interno é travado em **896px** para o PNG não mudar) + **AJUSTE (ID VALOR)** (o RESUMO LÍQUIDO saiu daqui na v0.241).
O card "APROVADO E DESCONTO" **não existe mais** (v0.224).

## 2. Glossário

| Termo | Significado |
|---|---|
| **Fonte de título × conteúdo** | `--tema-fonte-titulo` (classe `.titulo-tema`, só títulos; Fraunces nos temas serifados — dígitos old-style, sem lnum/tnum na versão embutida) × `--tema-fonte-conteudo` (texto, campos e **números**: `font-[family-name:var(--tema-fonte-conteudo)]`, v0.237). Definidas por tema em `src/index.css`. |
| **Altura dos botões de gerar** | `src/components/alturaBotoes.ts` → `ALTURA_BOTAO_GERAR` (`h-12`), usada no "GERAR ORÇAMENTO" e no play do Tire Flyer (v0.238). |
| **CLAUDE** (card) | Nome do card da aba Orçamentos onde se cola a lista de itens. **Não tem relação com o assistente Claude** — é só o rótulo que o usuário escolheu. |
| **SISTEMA** (card) | Card que lê o PDF/print do orçamento do sistema da concessionária (`src/sistema/`). |
| **Complementar** | Layout novo de PDF ("Orçamento de serviços complementares"), botão + azul do SISTEMA. Extração em `extrairComplementar`. |
| **Adicional** | O orçamento de itens extras (o que vai na tabela do PNG). |
| **Revisão aprovada** | Valor da revisão já aprovada pelo cliente; soma no resumo financeiro. |
| **Prévia** | Miniatura interativa do documento na tela (editar/excluir/adicionar linha). |
| **Gêmeo off-screen** | Clone do documento fora da tela, usado só para gerar o PNG compacto (v0.213). |
| **V / P / X** | Aprovado / Parcial / Não aprovado — marcação no documento e no histórico. |
| **OXI** | Item de higienização; desde a v0.223 fica literal nos registros novos (`oxiLiteral`). |
| **Cor do cliente** | Verde = quer fazer; vermelho = só pesquisou (marcada no histórico). |
| **Saída** | O que o cliente recebe: `#printable-quote` (orçamento) e `[data-saida='flyer']`. |
| **HSV** | Sistema da Toyota de onde o usuário copia o histórico de passagens do veículo; nome do card de colar da aba Revisões (era "COLAR PASSAGENS" até a v0.232). |
| **Borracha** | Botão de limpar de cada card (cada uma limpa um conjunto específico de campos). |

## 3. Mapa do código

```
src/
  App.tsx, main.tsx, index.css   shell das abas · entrada · Tailwind + temas + reset das saídas
  types.ts                       tipos do orçamento
  components/                    telas e peças compartilhadas (OrcamentosApp, QuoteTable = documento
                                 de saída, HistoryModal/HistoricoBase, RelatorioModal, MenuDados,
                                 SinoLembretes, NotasGerais, Bloqueio, ConfiguracoesTema, NeonCard…)
  utils/                         LÓGICA PURA + localStorage:
                                 quoteLogic (parse/soma/desconto) · historico · relatorio · backup ·
                                 exportImage (PNG) · tema · versao · telefone · lembretes ·
                                 rascunho · ultimoOrcamento · colapsados · rotulos · bloqueio · busca
  sistema/                       PDF (pdf.js) + OCR (tesseract, idioma por.traineddata.gz embutido)
                                 + extracao.ts (puro: layouts Toyota e complementar)
  tire/                          Tire Flyer (Flyer.tsx = dispatcher de layout; assets/ = logos/fotos)
  dados/                         aba Dados (tabelas.ts = modelo puro)
  revisoes/                      aba Revisões (parseRevisoes.ts = puro)
  calendario/                    aba Calendário (calendario.ts = puro; lê os lembretes existentes)
tests/                           vitest (lógica pura + telas em jsdom)
ideias/                          mockups PNG + .md das galerias de design já escolhidas (histórico de design)
docs/                            documentos de consulta (AGENTS antigo)
amostras/                        PDFs/PNGs REAIS de clientes — LOCAL, fora do git (.gitignore)
dist/index.html                  build único (~17 MB, fora do git) — é o que vai para o Release
```

**Chaves do localStorage** (todas com sufixo `_v1`; o backup geral cobre as listadas em
`CHAVES_BACKUP` de `src/utils/backup.ts`): `orcamentos_historico`, `orcamento_ultimo`,
`orcamento_rascunho`, `orcamento_colapsados`, `orcamentos_tema`, `flyer_historico`,
`flyer_layout`, `dados_tabelas`, `rotulos`, `lembretes_rapidos`, `notas_gerais`,
`revisoes_historico`, `revisoes_ordem_lista`, `revisoes_texto`, `revisoes_ultima_busca`,
`app_bloqueio_senha`, `backup_ultimo`, `zap_*` (legado da aba Whats, só para restaurar backup antigo).

**Temas** (10, `src/utils/tema.ts` → `TEMAS_VALIDOS`): azul (padrão), papel, whatsapp, grafite,
meianoite, cobre, latte, creme, dark, duna. Adicionar tema = slug no `tema.ts` + bloco
`[data-tema='x']` no `index.css` + entrada `OPCOES` em `ConfiguracoesTema.tsx`.

## 4. Comandos

```bash
npm install          # dependências
npm run dev          # servidor de desenvolvimento
npm run typecheck    # tsc -b (cobre src/ E tests/ — tsconfig.app.json "include")
npm run lint         # oxlint — só ERROS bloqueiam; warnings set-state-in-effect são aceitos
npm test             # vitest run --testTimeout=20000 (~100 s; 1 teste de tela às vezes falha por carga)
npm run build        # vite build → dist/index.html único
```

`npm run build` é só `vite build` de propósito (o typecheck roda separado).

## 5. Fluxo de trabalho (vale para toda sessão)

**Regra do usuário:** toda entrega de mudança no app termina em **commit + push + Release +
link**, **sem perguntar** (só segurar se ele pedir para esperar). Mudança grande de layout:
mostrar preview/mockup e esperar OK **antes** de implementar.

1. **Plano** — entender o pedido; se mexe em layout grande ou em dado do usuário, mostrar antes.
2. **Implementação** — respeitar as regras duras (§6).
3. **Teste** — typecheck → lint → test → build (um de cada vez; a VPS é compartilhada).
4. **Registro** — entrada nova no `APRENDIZADOS.md` (Causa / Feito / Validação) + índice no topo;
   se for decisão nova do usuário, 1 linha no `DECISOES.md`; se fechar/abrir pendência, `PENDENCIAS.md`;
   se mudar estrutura, comando ou fluxo, atualizar este arquivo.
5. **Versão** — `package.json` **e** `src/utils/versao.ts` iguais (`tests/versao.test.ts` trava).
6. **Commit + push + Release + link** — passo a passo em [`OPERACAO.md`](OPERACAO.md), ou rodar a
   skill **`publicar-orcamento`**.

Mudança só de documentação: commit + push, **sem** versão nova e **sem** Release.

## 6. Regras duras (não quebrar)

- **Nunca apagar/sobrescrever dados do usuário** (localStorage). Migrações leem o formato antigo.
- **Arquivo único e offline**: nada de CDN, fonte externa, imagem remota ou `fetch` em runtime.
  Fontes = `@fontsource/*` (embutidas em base64).
- **O PNG do cliente é contrato**: `#printable-quote` com layout travado em 896px; nada de `zoom`
  em `body`/`main`; `zoom: .75` só por seção (`.ui-compacta`); prévia usa `transform: scale`,
  **nunca** `zoom`.
- **Tema não vaza para as saídas**: `#printable-quote` e `[data-saida='flyer']` resetam todos os
  `--tema-*` e as fontes no `index.css`. Token novo usado na saída → adicionar no bloco de reset.
- **Item desmarcado aparece riscado** no PNG (nunca `opacity` na `<tr>`); só a caixinha some
  (`data-ui` + filtro do export + `@media print`).
- **Dados do cliente (placa, nome, chassi, telefone) ficam só no histórico** — não vão para o PNG.
- **Flyer** = 750px, export `pixelRatio: 2`; o layout clássico (`atual`) não muda.
- **Botões ícone-only têm `aria-label` + `title`** (testes usam `getByRole('button', {name})`).
- **Repo é PÚBLICO**: nunca commitar PDF, print ou PNG de cliente real, nem colar nome/CPF/
  e-mail/telefone real em teste ou documento — usar dados fictícios. Amostras ficam em
  `amostras/` (ignorada pelo git).

## 7. Armadilhas conhecidas (detalhes no APRENDIZADOS)

- `html-to-image` reduz `font-size` 0,1px no clone → `exportarPng` usa `toSvg` + restaura fontes
  + espera `document.fonts.ready` (v0.3.2, v0.226).
- Modais ficam **fora** do `.ui-compacta` (senão zoom duplo).
- Modo claro: classes Tailwind não remapeadas pelo `@theme inline` não seguem o tema.
- Acento claro (bege/cobre…) exige texto escuro no botão primário `.bg-blue-600.text-white`.
- jsdom ignora `display:none` das abas inativas → nomes acessíveis precisam ser únicos.
- Headless Linux usa fontes de sistema diferentes (DejaVu) — artefato do ambiente, não do código.
