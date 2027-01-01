# AGENTS — Gerador de Orçamentos (Toyota Weiand Lajeado) — porta de entrada: regras + estado + referência

**Este é o ÚNICO arquivo de entrada do projeto.** O `CLAUDE.md` da raiz só aponta para cá. Não existe
`INICIO.md` (nunca existiu aqui). Padronizado em 2026-12-02 pelo molde do Primeiras Palavras
(`/root/PROMPT_PADRAO_PROJETOS.md`); a numeração dos `§` mudou nessa data — **citações antigas de
"AGENTS §N" no diário (`APRENDIZADOS.md` e `docs/aprendizados/`) falam do arquivo antigo** (preservado em
[`docs/AGENTS-legado-v0.204.md`](docs/AGENTS-legado-v0.204.md) até a v0.204).

App **local** (um único `.html`, que funciona inteiro sem internet) para gerar orçamentos de oficina em PNG. Em volta dele há duas
peças opcionais: a **extensão do Chrome** e a **ponte com o chat**, que usa um servidor nosso (§6). Mapa deste arquivo: §0 ordem de leitura · §1 regras de ouro · §2 convenções · §3 verificação ·
§4 versão/release · §5 Definition of Done · §6 canal externo · **§7 estado atual** · **§8 o projeto (referência)**.

## 0. Ordem de leitura (sempre)
1. **Este `AGENTS.md` inteiro** (§0–§8) — regras, estado atual (§7) e o que é o app (§8).
2. `git pull` e as **5 primeiras entradas** do [`APRENDIZADOS.md`](APRENDIZADOS.md) (só tem as versões recentes;
   o histórico está em [`docs/aprendizados/`](docs/aprendizados/) — não precisa ler) — **mais de uma IA trabalha
   aqui**; outra sessão pode ter publicado (em 2026-12-01 o app saltou da v0.236 para a v0.241 entre sessões).
3. [`PROTOCOLO_VPS.md`](PROTOCOLO_VPS.md) — antes de rodar `typecheck`/`test`/`build`/navegador: a VPS é
   compartilhada, um comando por vez, sem sub-agentes.
4. [`OPERACAO.md`](OPERACAO.md) — publicar, **voltar versão (rollback)**, o que fazer em erro, limites do ambiente.
5. [`.claude/skills/`](.claude/skills/) — **ler a descrição das 4 skills antes de agir** (tabela abaixo).
6. [`DECISOES.md`](DECISOES.md) (o que o usuário decidiu e continua valendo) e [`PENDENCIAS.md`](PENDENCIAS.md).
7. O código da aba que vai tocar: **§8.4 diz em que arquivo mexer e que teste rodar** para cada tipo de mudança.

**Papéis dos docs:** `AGENTS.md` (regras + estado + referência) · `OPERACAO` (publicar/rollback/erros) ·
`DECISOES` (decisões do usuário que valem hoje, 1 linha cada; as revogadas ficam no fim) · `PENDENCIAS`
(em aberto/fechadas) · `APRENDIZADOS` (diário técnico **recente**, ≤ ~10 entradas, topo = mais recente; o
que passa disso vai para `docs/aprendizados/`) · `PROTOCOLO_VPS` (como rodar na VPS) ·
`docs/` (consulta). Sem `ATUALIZACOES.md` por decisão do usuário (2026-12-02): as notas de cada Release
e o `APRENDIZADOS` cumprem esse papel.

**Skills do projeto** (use-as — não refaça à mão; se uma skill divergir deste arquivo, **vale este
arquivo** e a skill deve ser corrigida na hora):

| Skill | Por que existe | Quando usar | Como operar (resumo) | Fonte da verdade |
|---|---|---|---|---|
| [`publicar-orcamento`](.claude/skills/publicar-orcamento/SKILL.md) | Publicar custa caro se errar (link fixo do usuário, dados no navegador dele) e a ordem importa | Só com o **"pode executar"** do usuário para aquela versão | 1) cópia da versão anterior em `/root/backups/` 2) typecheck → lint → suíte 1× 3) versão nos 2 lugares + build autocontido + docs 4) commit+push, `gh release create` com os 2 html + a extensão, HTTP 200 + selo no arquivo servido | §4, `OPERACAO.md` §1 |
| [`medir-layout`](.claude/skills/medir-layout/SKILL.md) | Todo pedido de largura/altura exige medir no Chrome (jsdom não mede) e há armadilhas já vistas | "reduza a coluna", "cabe em 1280?", "sem rolagem", capturas antes/depois | 1) `free -h` 2) `vite` na porta 5199 em segundo plano, guardando o número do processo 3) `scripts/capturar.mjs` em 1280 (com barra), 1366, 1920 4) medir (zoom 0,75) 5) parar só esse processo, num comando separado | §3, `PROTOCOLO_VPS.md`, `OPERACAO.md` §4 |
| [`reproduzir-relato`](.claude/skills/reproduzir-relato/SKILL.md) | O relato chega como print/frase e corrigir "no olho" já errou o diagnóstico (v0.248, v0.249) | Usuário relata erro na geração, na lista do CLAUDE ou no histórico | 1) transcrever com dados **fictícios**, mesma forma (TAB, R$, pontos) 2) `LISTA_ARQ=… npx vitest run tests/diagnostico_lista.test.ts` — e na versão dele via `git show` 3) teste que falha → corrigir → lição em 1 linha no §2 | §2, §5 |
| [`ponte-orcamento`](.claude/skills/ponte-orcamento/SKILL.md) | O dono pergunta e pede mudanças pelo chat; contatado não é agendado | "quem foi contatado?", "quem não agendou?", lembretes, histórico com valores, tirar de contatados | 1) `orc.py` em `/opt/orcamento-ponte` consulta ou pede 2) o app aberto aplica em até 1 min 3) conferir `resultados` antes de dizer "feito" | [`ponte/LEIA-ME.md`](ponte/LEIA-ME.md) |

## 1. Regras de ouro (NÃO violar)
- **Projeto isolado.** Só `/root/orcamento-web/` (e `/root/backups/` para as cópias de versão). NUNCA tocar em
  `/root/trading*` nem em outro app.
- **Publicar (Release) só com o "pode executar" do usuário, a cada versão** — a autorização vale para aquela
  publicação; a próxima pede de novo. Antes: cópia da versão anterior em `/root/backups/`. **Sem rebase.**
  Sem a ordem: commit **local** e parar. (Substitui a regra antiga "publicar sem perguntar".)
- **Não mudar cálculo de dinheiro sem avisar antes**; o PNG fica bruto (§2).
- **Repo PÚBLICO — dado de cliente nunca vai ao git**: nem PDF/print/PNG, nem nome/CPF/e-mail/telefone real
  em teste, captura, documento ou script. Só dados fictícios. Amostras reais ficam em `amostras/` (ignorada).
- **Sem segredo em arquivo, commit ou texto** (chaves, tokens, senhas). O único é o código da ponte (§6): só no `.env` da VPS e no navegador dele.
- **Verificação local segue o [`PROTOCOLO_VPS.md`](PROTOCOLO_VPS.md)**: um comando pesado por vez, sem
  sub-agentes, sem rodar o servidor de teste junto com a suíte.
- **CSS compartilhado** (`src/index.css`, componentes usados por mais de uma aba): só mexer **avisando** o usuário
  (as regras de cada pedido costumam limitar a mudança às abas indicadas).
- **Usar as skills** da tabela do §0.
- **Público do app = o consultor da oficina** (usuário leigo): texto e botões simples, tudo em português.

## 2. Convenções de código
- **Português (pt-BR)** em todo texto de UI e nos docs.
- **TypeScript + React 19 + Tailwind v4**; `npm run typecheck` (`tsc -b`) cobre `src/` **e** `tests/`.
  Lint = `oxlint` (só ERROS bloqueiam; warnings `set-state-in-effect` e `no-unused-vars` já existem).
- **Lógica pura em `src/utils/` (e `calendario.ts`, `parseRevisoes.ts`, `extracao.ts`)**, sem React e sem
  localStorage fora dos módulos de histórico/rascunho — é o que se testa sem tela.
- **Testes** em `tests/`: arquivos de tela têm `// @vitest-environment jsdom` na 1ª linha; consultar por
  `getByRole('button', { name })` → ícone-only precisa de `aria-label` + `title`. Quando um botão existe em
  2 cards (ex.: **Histórico**), usar `getAllByRole(...)[0]`.
- **Dados de teste e de captura: só fictícios** (ex.: `TST1A23`, `CLIENTE TESTE`).
- Regras duras do produto e armadilhas conhecidas: abaixo (detalhes por versão no `APRENDIZADOS`).

### Regras duras (não quebrar)

- **Nunca apagar/sobrescrever dados do usuário** (localStorage). Migrações leem o formato antigo.
- **Arquivo único e offline**: nada de CDN, fonte externa, imagem remota ou `fetch` em runtime. Única exceção, a pedido do dono:
  a ponte com o chat (`src/utils/ponte.ts`, §6), desligada até ele colar o código; sem ela o app funciona inteiro sem internet.
  Fontes = `@fontsource/*` (embutidas em base64).
- **O PNG do cliente é contrato**: `#printable-quote` com layout travado em 896px; nada de `zoom`
  em `body`/`main`; `zoom: .75` só por seção (`.ui-compacta`); prévia usa `transform: scale`,
  **nunca** `zoom`.
- **Tema não vaza para as saídas**: `#printable-quote` e `[data-saida='flyer']` resetam todos os
  `--tema-*` e as fontes no `index.css`. Token novo usado na saída → adicionar no bloco de reset.
- **Item desmarcado aparece riscado** no PNG (nunca `opacity` na `<tr>`); só a caixinha some
  (`data-ui` + filtro do export + `@media print`).
- **Dados do cliente (placa, nome, chassi, telefone) ficam só no histórico** — não vão para o PNG.
- **Flyer** = 750px, export `pixelRatio: 2`; um layout só, a **Vitrine da loja** (v0.260); o visual dela é contrato.
- **Botões ícone-only têm `aria-label` + `title`** (testes usam `getByRole('button', {name})`).
- **Repo é PÚBLICO**: nunca commitar PDF, print ou PNG de cliente real, nem colar nome/CPF/
  e-mail/telefone real em teste ou documento — usar dados fictícios. Amostras ficam em
  `amostras/` (ignorada pelo git).

### Lógica da geração (como o orçamento nasce e muda)
- **Caminho:** lista do CLAUDE (texto `nº ⇥ descrição ⇥ valor`) → **Gerar** → prévia/PNG. A prévia editável é OUTRA fonte:
  Gerar de novo refaz a prévia a partir da lista (edição feita no PNG e item apagado pelo × se perdem).
- **Linha com problema** (`parseListaItens`) pede confirmação mostrando o trecho; OK = gera SEM aquela linha. Desconto ou
  valor negativo na lista é linha com problema (desconto só pelo campo ou pelo AJUSTE); total/soma é ignorado e listado em âmbar.
- **Nº × quantidade** no começo da linha: é o nº do item se for a posição esperada, tiver marcador ("1." "2)"), TAB depois,
  "3 - …" ou a lista toda for numerada (começa em 1 com saltos ≤ 3, ou em 2–3 contínua); senão é quantidade ("2 Pneus").
- **Valores:** ponto = milhar ("1.600" = 1.600,00), vírgula = centavos; "R$" e espaços saem (`parseBrazilianNumber`; guarda
  `tests/contrato_dinheiro.test.ts`).
- **Gerar de novo com orçamento aberto SOBRESCREVE o registro** em qualquer ajuste (`mesmoOrcamentoAberto`, v0.250); o id
  fica. Mudou lista/valores/ajuste/desconto/parcelas = **versão nova**: data de AGORA no documento (`atualizadoEm`; a validade
  de 10 dias conta dela), o registro sobe ao topo e aprovação V/P/X e itens não realizados são limpos; só identificação
  (nome/telefone…) mantém a data. Exceção: Nº já usado por OUTRO registro → junta nele (Nº = chave única) com a data do PNG.
  v0.252: depois de sobrescrever, **10 s de "Desfazer"** (registro e tela voltam) **ou "Salvar como novo"**; PNG editado
  (≠ 1ª versão e ≠ o que a lista vai gerar) pergunta antes; reabrir o app religa o registro do último documento (não duplica).
- **Registro novo só** com o botão **"+"** (limpa tudo, menos desconto e parcelas) ou **PDF/print novo** anexado
  (`proximoEhNovoRef`), ou **Ctrl+Shift+Enter / "Salvar como novo"** (Nº de outro registro sai da cópia). O "+" pendente
  sobrevive a fechar o app (`novoPendente` no `orcamento_ultimo_v1`). "Novo orçamento manual" cria registro vazio que o 1º
  Gerar preenche no lugar.
- **"Voltar ao último"** reabre o topo do histórico; V/P/X marcam o registro que está na tela.
- **Histórico:** 500 registros (o do Tire Flyer também; `limiteHistorico.ts`); lembrete/aprovação/cor só saem acima de 800;
  corte e memória cheia avisam na tela (`AvisosArmazenamento`).

### Armadilhas que valem hoje
(Resumo do que custou caro; detalhes por versão no `APRENDIZADOS.md` e em `docs/aprendizados/`. **Erro novo vira 1 linha
aqui no mesmo commit da correção** — é assim que ele só acontece uma vez.)
- **Medir layout só no Chrome** (jsdom não mede largura) → skill `medir-layout`. Em **1280 simule a barra de rolagem do
  Windows** (`document.body.style.paddingRight='17px'`); o headless não a desenha e sem ela tudo "cabe" (v0.233).
- **`.ui-compacta` = `zoom: .75`** (todas as abas menos Orçamentos, que não tem zoom desde 23/12/2026): `getBoundingClientRect()/zoom` = px CSS; `vh` ali dentro rende 75% → `calc(100vh/0.75)`.
- **Impressão × layout:** `min-height` de caixa vazia gera folha em branco antes da imagem, e `color-scheme: dark` pinta a margem da folha de preto. Mexeu no layout → conferir com `Page.printToPDF` nos 2 temas (1 página) e comparar o PNG com o da versão anterior (relógio congelado) pixel a pixel.
- **Regra CSS com `:not(#printable-quote *)`** ganha peso de ID: para vencê-la, a regra mais específica precisa do mesmo `:not`.
- **Texto num `<input>`: meça no próprio campo** (`style.width='1px'`, valor, `scrollWidth`); um `<span>` dá ~16px a menos.
  Coluna `auto` de grade com `<input type=number w-full>` não obedece ao rótulo — usar largura fixa (v0.234, v0.236).
- **Fonte por tema:** títulos em Fraunces (serifada, dígitos old-style, sem `lnum`/`tnum`) × conteúdo/números em Inter; medir nos 2 temas e usar a fonte de conteúdo em números (v0.237).
- **Prévia do orçamento:** `escala` (QuoteTable) e `.preview-orcamento` (index.css) mudam **juntos**; o documento interno
  fica travado em 896px — é o que mantém o PNG igual. Não aumentar a prévia sem o usuário pedir (v0.238 → v0.239).
- **PNG:** `html-to-image` reduz `font-size` 0,1px no clone → `exportarPng` usa `toSvg` + restaura fontes + espera
  `document.fonts.ready` (v0.3.2, v0.226). Modais ficam **fora** do `.ui-compacta` (senão zoom duplo).
- **Tema:** classes Tailwind não remapeadas pelo `@theme inline` não seguem o modo claro; acento claro (bege/cobre…) exige
  texto escuro em `.bg-blue-600.text-white`. Tema claro: cor LITERAL clara some no branco (`text-white` do nome na lista da
  Revisões, `text-amber-400` dos avisos; ganchos `data-veiculo-previsao`/`data-aviso-ambar`) → ver Revisões, Calendário e
  lembretes no Chrome nos 2 temas. Ajuste de tema numa tela só = gancho `data-*` (`data-dados-tabela`; `data-botao-escuro` =
  botões do Calendário; trava `tests/temas_ganchos.test.tsx`). Na tabela de Dados o campo e o grifo da busca mudam JUNTOS (v0.254).
- **Revisões · a data do campo NÃO é filtro:** é a anotação do usuário da última pesquisa que ele fez no sistema da empresa (decisão de 11/12/2026). Ela chegou a esconder previsões antigas ("Contatados (32)" com 3 na tela) e a busca só olhava o que a data deixava passar → cliente contatado "sumia". Hoje a lista mostra TUDO da sub-aba, a busca acha em toda a aba (e diz se o nome está na outra); `aria-label` "Data da última pesquisa"; guarda `tests/revisoes_busca_data.test.tsx`.
- **Revisões · contatado × lembrete:** só marcar OK conclui o lembrete (clicar na caixinha do alto não; guardado em `lembreteGuardado`); ao listar, NUNCA filtrar por `chamado`: lembrete marcado depois num contatado tem que aparecer (v0.263.1).
- **Pesos da fonte:** a Inter embutida só tem 400/700/900 — `font-semibold` cai no 700 e `font-medium` no 400. Peso novo =
  `@font-face` com NOME PRÓPRIO, usado só onde se quer (o 600 foi testado assim nos campos do CLAUDE e o usuário preferiu o
  900 original, 2026-12-10); importar o peso na família `'Inter'` mudaria todo `font-semibold`, inclusive nas saídas.
  Conferir no build que o `src` do `@font-face` virou `data:`.
- **Testes de tela:** `display:none` das abas → botão que existe em 2 cards (Histórico, Novo orçamento manual) pede `getAllByRole(...)[0]`.
- **Dados de captura semeados no localStorage precisam do formato completo** (registro de revisão sem `telefone`/etc. derruba
  a aba Revisões e a página fica em branco).
- **Shell:** `pkill -f`/`pgrep -f` ou `grep "[v]ite --port"` no MESMO comando que iniciou o vite casa com o próprio shell e o
  mata (exit 144) → parar o servidor num comando separado.
- **Skills:** num `SKILL.md`, cifrão + número (ex.: a coluna do `awk`) vira o argumento quando a skill é carregada e o comando
  muda sem aviso (com `xargs kill`, mata o processo errado) → `cut` ou `$NF`, e parar processo pelo número guardado ao iniciar; `grep -n '\$[0-9]' .claude/skills/*/SKILL.md` tem de dar vazio (2026-12-08).
- **Janelas dos Históricos** (`HistoricoBase.tsx`, `.ui-compacta`): altura = `max-h-[calc((100vh-4rem)/0.75)]` — `vh` dentro do zoom .75 rende só 75%, por isso o `/0.75` (v0.243). Cartão do histórico: o nome (ou "(sem nome)") é botão que abre o editor, sem mudar a data. Captura com `scripts/capturar.mjs`: limpar `orcamentos_historico_v1` antes (o registro `o1` semeado é incompleto e derruba o modal).
- **Revisões · Adicionar à lista** (`RevisoesApp.tsx`): o item gravado entra na lista mesmo fora da DATA INICIAL/aba (estado `recente`) — a DATA INICIAL é **gravada no navegador** e já escondeu itens novos; `gravar()` de `historicoRevisoes.ts` engole erro de cota, por isso a tela confere em `localStorage` depois de gravar (v0.245).
- **Lista do CLAUDE:** TAB misturado a espaço (ex.: `4⇥ Bucha R$ 713,00`) fazia o número virar a descrição e a linha ser
  descartada. Modo colunas só com ≥3 colunas ou última coluna = valor; número colado a TAB é o nº do item (v0.248).
- **Aviso que depende de "já está na lista?"** decide-se no EVENTO (play/colar), nunca no render depois de gravar — o item
  recém-gravado vira o "repetido" (v0.247).
- **Limpar/novo:** todo botão que começa orçamento novo tem de zerar Nº/placa/chassi/nome também — Nº que sobra fazia o novo
  SOBRESCREVER o anterior (histórico junta por Nº) (v0.249).
- **Falso timeout em teste de tela:** `npx vitest run <arquivo>` usava o limite padrão de 5 s (só o `npm test` tinha 20 s) e
  eu o rodei sem o `--testTimeout` na v0.249 — desde 09/12 o `vite.config.ts` fixa 20 s para tudo. Com a VPS apertada, rodar
  os arquivos pesados em série (`--no-file-parallelism`) antes de concluir que é bug.
- **`DECISOES.md`:** decisão nova vai na seção do tema; o FIM do arquivo é a seção "Revogadas" (v0.249 errou isso).
- **Átria:** a revisão aprovada do PDF está errada (não vem certa do NBS): nunca preencher sozinha nem
  conferir a conta com o total geral do PDF (alarme falso, total negativo, v0.261.1). Mudou a extensão → subir a
  versão no `manifest.json`, rodar `scripts/prova-extensao.mjs` e mandar o zip novo ao usuário (ele carrega à mão) (v0.261).
- **Dinheiro:** "1.600" era lido 1,60 (ponto sem vírgula = decimal) e "R$ 1.766,23" colado virava 0 → `parseBrazilianNumber`;
  o guarda `tests/contrato_dinheiro.test.ts` trava — número dele que precisar mudar = avisar o usuário ANTES (v0.251).
- **Data do documento:** regerar mantinha a data de criação e o PNG saía com a validade vencida → `atualizadoEm` (v0.251).
- **Typecheck:** `npm run typecheck | tail` escondeu erros — ver o código de saída; teste com `node:fs` pede `// @ts-ignore`
  e `declare const process` (o tsconfig do app não tem os tipos do Node) (v0.251).
- **Último documento ao reabrir:** `lerUltimoOrcamento` gravava a prévia e nunca a lia (v0.208→v0.251) e o vínculo com o
  registro se perdia → Gerar depois de reabrir duplicava. Campo novo no `orcamento_ultimo_v1` = ler de volta em
  `lerUltimoOrcamento` + teste de ida e volta (v0.252).
- **Atalhos:** `e.code` (vale no teclado ABNT), Alt só com `soAlt` (o AltGr chega como Ctrl+Alt), quietos com janela aberta
  (`janelaAberta`), handler numa ref; no jsdom `window.confirm` não existe e conta como Cancelar → `vi.spyOn` (v0.252).
- **Aprovação fora da tela:** refazer a conta de registro antigo pode dar 0 (texto que o leitor de hoje não entende) e zeraria o valor
  guardado → só gravar totais se a conta refeita bate com o `totalGeral` do registro (`pontePedidos.ts`, v0.265).
- Headless Linux usa fontes de sistema diferentes (DejaVu) — artefato do ambiente, não do código; data sai mm/dd (en-US).

## 3. Verificação local (obrigatória — ver [`PROTOCOLO_VPS.md`](PROTOCOLO_VPS.md))
Um de cada vez, na pasta do projeto:
```bash
free -h                  # ~2 GB livres antes de começar
npm run typecheck        # tsc -b (src/ E tests/) — zero erro
npm run lint             # oxlint — zero ERRO (warnings existentes são aceitos)
npm test                 # vitest run --testTimeout=20000; suíte inteira 5 a 10 min, conforme a carga da VPS
npm run build            # vite build → dist/index.html único (~17 MB, fora do git)
grep -c '<script[^>]*src=' dist/index.html && grep -c '<link[^>]*rel="stylesheet"' dist/index.html   # as duas dão 0
```
- Durante o trabalho: só os testes afetados, `npx vitest run <arquivos>` (o limite de 20 s vem do `vite.config.ts`;
  VPS apertada → `--no-file-parallelism`). Suíte inteira **uma vez** ao fim, em segundo plano com log.
- Se 1 teste de tela cair por tempo, rodar a suíte de novo **uma** vez; falhou de novo = bug (`OPERACAO.md` §3).
- Mexeu na extensão: `scripts/prova-extensao.mjs`. Mexeu na ponte: `scripts/prova-ponte.mjs`. As duas pedem o build pronto e abrem
  um Chrome de verdade, com dados inventados (comandos no `OPERACAO.md` §4).
- `npm run dev` não é verificação: para ver o app de verdade use a skill `medir-layout`.
- Falta de memória/OOM: **parar e relatar**, não tentar de novo.

## 4. Fluxo de versão/release
- **Versão** em dois lugares **iguais**: `package.json` (`version`) e `src/utils/versao.ts` (`VERSAO`) — o
  `tests/versao.test.ts` trava. Layout/funcionalidade = minor (0.242.0); correção = patch (0.241.1).
- **Sem CI**: build à mão. Entrega = **Release** do GitHub com `Orcamento-vX.Y.Z.html` **e** a cópia estável
  `Orcamento.html`. Link fixo do usuário (sempre a Release *latest*):
  `https://github.com/viniciostristao1/orcamento-web/releases/latest/download/Orcamento.html` — o usuário baixa
  e **substitui o arquivo na mesma pasta** (senão perde o localStorage).
- **Ordem de uma entrega** (passo a passo e comandos: [`OPERACAO.md`](OPERACAO.md) §1 ou a skill
  `publicar-orcamento`): 1) autorização "pode executar" 2) cópia da versão anterior em `/root/backups/`
  3) checagens (§3) 4) versão + build 5) registro (`APRENDIZADOS` + índice — e arquivar o excedente —, lição nova em 1 linha no §2, `DECISOES`, `PENDENCIAS`, este
  arquivo se mudou estrutura) 6) commit + push (sem rebase) 7) `gh release create` 8) HTTP 200 no link fixo **e**
  selo `vX.Y.Z` no arquivo servido 9) mandar ao usuário versão, link, onde ficou a cópia e o que testar.
- Mudança **só de documentação/skills/scripts**: commit + push, **sem** versão nova e **sem** Release.
- **Rollback**: `OPERACAO.md` §2 (`gh release edit vBOA --latest`; nunca `reset --hard` em commit publicado).
- Cópias locais das versões antigas: `/root/backups/Orcamento-vX.Y.Z.html` (`OPERACAO.md` §2).

## 5. Definition of Done (checklist)
- [ ] Pedido atendido **só nas abas indicadas**; CSS compartilhado só com aviso (§1).
- [ ] Testes novos/ajustados + os afetados passam; **suíte inteira 1×** antes de publicar (§3).
- [ ] `typecheck` e `lint` sem erro; build autocontido (0 `<script src>`, 0 `<link stylesheet>`).
- [ ] Versão nos 2 lugares (se for entrega) e `APRENDIZADOS` com entrada + índice; passou de ~10 entradas/700 linhas → arquivar as mais antigas em `docs/aprendizados/`.
- [ ] **Lição aplicada:** erro/armadilha nova → 1 linha curta no §2 "Armadilhas" (e mudou a lógica da geração → §2
  "Lógica da geração") no MESMO commit; o diário guarda só o detalhe.
- [ ] `DECISOES`/`PENDENCIAS`/`OPERACAO` atualizados quando o pedido os afeta (decisão nova na seção do tema, não no fim).
- [ ] **§7 Estado atual atualizado** (data, versão, nº de testes, pendências).
- [ ] Nenhum dado real de cliente no diff (`git diff | grep -nE '[0-9]{3}\.[0-9]{3}\.[0-9]{3}-[0-9]{2}|@(gmail|hotmail|yahoo|outlook)'` vazio).
- [ ] `git status` limpo no fim; nenhum servidor/navegador de teste ficou rodando.
- [ ] `tests/docs_padrao.test.ts` verde (CLAUDE.md, links, skills × tabela do §0).

## 6. Canal externo / ponte
- **Extensão do Átria e do HSV** ([`extensao/`](extensao/LEIA-ME.md)): roda no Chrome do usuário; nada passa por servidor.
- **Ponte com o chat do Claude** ([`ponte/`](ponte/LEIA-ME.md), v0.264): o app manda à VPS a foto dos históricos e lembretes e aplica os
  pedidos do chat. Dado de cliente real fica só em `/var/lib/orcamento-ponte/`. Campo novo num registro que interesse ao chat = `montarFoto`
  (`src/utils/pontePedidos.ts`). Tela que guarda dados na memória relê no `MUDOU_POR_FORA_EVENTO` (Dados, Notas, históricos).

Sem ponte com a Muse; a "memória" entre sessões é o
`git log` + `APRENDIZADOS.md` (+ a ficha do projeto na memória do Claude Code).

## 7. Estado atual (atualizar a cada versão — item do §5)
_Só fatos conferidos._
- **Data:** 2027-01-01.
- **Versão:** v0.265.0 (`package.json` = `src/utils/versao.ts`; Release *latest* = v0.265.0 — conferir com `gh release list`).
- **Testes:** 731 testes em 68 arquivos: 730 verdes e 1 pulado de propósito (o diagnóstico sob demanda) — `npm test` em 2026-12-31.
- **Publicado:** v0.265.0 (31/12/2026): a ponte alcança aprovação, cor, data prevista, cliente novo, Notas, Dados e excluir com cópia.
  Versão anterior guardada em `/root/backups/Orcamento-v0.264.0.html`. O que cada versão trouxe: índice do [`APRENDIZADOS.md`](APRENDIZADOS.md).
- **Extensão do Chrome:** 0.2.2 (`extensao/manifest.json`), em uso no PC do dono.
- **Ponte com o chat:** no ar na VPS; `/opt/orcamento-ponte/orc.py info` diz se ele já conectou.
- **Orçamento do Átria (29/12/2026):** extensão do Chrome ([`extensao/`](extensao/LEIA-ME.md)) entrega o PDF da ficha + telefone por `postMessage` → `src/sistema/atria.ts` lê e confere a conta → `regrasNomes.ts` nomeia → `OrcamentosApp` gera. "Enviar no WhatsApp" copia a imagem e abre a conversa.
- **Pendências e decisões em aberto:** só em [`PENDENCIAS.md`](PENDENCIAS.md) (não repetir aqui — evita divergência).
- **Não conferido:** "Copiar imagem" (Alt+C) colando no WhatsApp Web — o Chrome headless não testa a área de transferência;
  confirmar com o usuário no Chrome dele.

## 8. O projeto — referência
### 8.1 O que é

App **local** (um único arquivo `.html`, aberto com duplo clique no Chrome; gera orçamento **sem
internet e sem IA**) para o consultor da oficina gerar **orçamentos** em PNG e mandar ao
cliente pelo WhatsApp. Origem: app do Google AI Studio migrado para Vite (o **layout de saída**
original é contrato).

**Abas** (`src/App.tsx` — todas montadas, a inativa com `hidden`, para não perder o digitado):

| Aba | Pasta | O que faz |
|---|---|---|
| **Orçamentos** | `src/components/OrcamentosApp.tsx` + `src/sistema/` | Lista de itens colada (card **CLAUDE**) ou PDF/print do sistema (card **SISTEMA**, pdf.js + OCR) → soma, desconto em peças, parcelas → prévia → **PNG** + histórico |
| **Tire Flyer** | `src/tire/` | Tabela de pneus colada (TAB) → flyer de promoção 750px (layout único: Vitrine da loja, foto + logos) → PNG; a borracha do DADOS DA TABELA limpa tabela + CONTATO, nunca o histórico (v0.236); COPIAR PNEUS recolhível pela seta (v0.254) |
| **Dados** | `src/dados/` | Tabelas e notas de apoio em sub-abas (peças, O.S's…), com busca |
| **Revisões** | `src/revisoes/` | Passagens do HSV (portal Toyota; coluna esquerda: **HSV → PRÓXIMA REVISÃO → PASSAGENS**) → projeção da próxima revisão (10 mil km / 12 meses) + lista com lembrete e WhatsApp |
| **Calendário** | `src/calendario/` | Grade do mês com os lembretes dos 3 históricos (só leitura, v0.199); legenda com a contagem do mês por tipo (v0.235); etiqueta mostra só o nome, a hora fica no tooltip (v0.236) |

Lista das abas = `ABAS` em `src/App.tsx` (rótulos renomeáveis com duplo clique, `rotulos_v1`).

**Menu lateral** (`src/App.tsx`, 204px, 23/12/2026; layout escolhido pelo usuário entre 8 mockups): logo e selo `vX.Y.Z`,
**Novo orçamento** (chama `acoes.current.novo()` da aba Orçamentos), as 5 abas com **MENU DADOS** (busca + sub-abas) logo
abaixo de Dados, e no pé Lembretes, Notas, Configurações (tema + backup + senha) e Bloquear. Abaixo de `lg` vira um bloco no
topo. Lembretes vencidos = faixa no alto da página (variável `--faixa` desconta a altura dela nas colunas de enviar).

**Layout da aba Orçamentos** (sem zoom; as outras abas seguem em `.ui-compacta`):

| Onde | O que mora | Detalhes que importam |
|---|---|---|
| Topo | Só Nº/placa/data, **sem o nome do cliente** (29/12/2026); **Em branco · Voltar ao último · Histórico · Limpar valores** | Um só botão Histórico na aba |
| Esquerda | Cliente (Nome, WhatsApp, Revisão aprovada, Parcelas) → **Itens** (**Colar lista** ou **PDF do sistema**) → **RESUMO LÍQUIDO** → **AJUSTE (ID VALOR)** | Os dois lados de Itens ficam montados (`hidden`); "Passar para a lista" volta para Colar lista. "Card CLAUDE" nos textos antigos = Cliente + Itens. DESC. e VALOR LÍQUIDO só depois de "Calcular desconto" (`descCalc`/`calcularDesconto`) |
| Direita, 446px | Prévia (404px, escala 0,45) → **Aprovou / Em parte / Não quis** → **Abrir WhatsApp** → Copiar, Baixar, Imprimir, Texto, Original | `sticky`, cabe na janela: a prévia rola por dentro (`.previa-mesa`) e os botões ficam sempre à vista |

**Peças do layout** (`index.css`, `@layer components`): `.cartao`, `.bt` (+ `-principal`, `-whats`, `-ok`, `-parcial`, `-nao`,
`-pilha`), `.caixa` (campo com rótulo dentro), `.segmentos`, `.item-lateral`. `--k` compensa o zoom .75: o tamanho sai igual
dentro e fora de `.ui-compacta`. Botão novo = `.bt` **com nome**.

**Sob a lista do CLAUDE (v0.252):** aviso âmbar "O PNG tem mudanças que a lista não tem" com **Trazer as mudanças do PNG para
a lista** (só quando o PNG foi editado e a lista ainda não reflete) e **Itens frequentes** (`<details>`, do histórico).
**Atalhos (v0.252; só com a aba na tela, sem cadeado e sem janela por cima):** Ctrl+Enter gerar · Ctrl+Shift+Enter salvar como
novo · Alt+N "+" · Alt+V voltar ao último · Alt+H histórico · Esc fecha o histórico · Ctrl+S baixar · Alt+C copiar imagem ·
Alt+T copiar texto · Alt+W WhatsApp (`OrcamentosApp`, `QuoteTable`, `HistoricoBase`; `src/utils/atalhos.ts`). Os títulos dos
botões mostram o atalho.


### 8.2 Glossário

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


### 8.3 Mapa do código

```
src/
  App.tsx, main.tsx, index.css   menu lateral e abas · entrada · Tailwind + temas + reset das saídas
  types.ts                       tipos do orçamento
  components/                    telas e peças compartilhadas (OrcamentosApp, QuoteTable = documento
                                 de saída, HistoryModal/HistoricoBase, RelatorioModal, MenuDados,
                                 SinoLembretes, LembreteRelogio, NotasGerais, Bloqueio, ConfiguracoesTema, PonteClaude,
                                 AvisosArmazenamento, NeonCard…)
  utils/                         LÓGICA PURA + localStorage:
                                 quoteLogic (parse/soma/desconto) · historico · limiteHistorico · relatorio · backup ·
                                 exportImage (PNG) · tema · versao · telefone · lembretes ·
                                 rascunho · ultimoOrcamento · colapsados · rotulos · bloqueio · busca ·
                                 atalhos (teclado) · frequentes (itens do histórico) · corCliente · textoOrcamento (Copiar
                                 como texto) · lembretesRapidos (avulsos do sino) · notasGerais ·
                                 ponte (conversa com o servidor) · pontePedidos (foto e pedidos do chat)
  sistema/                       PDF (pdf.js) + OCR (tesseract, idioma por.traineddata.gz embutido)
                                 + extracao.ts (puro: layouts Toyota e complementar) + atria.ts (PDF que a extensão
                                 entrega) + regrasNomes.ts (nome de cada item, pelas regras do dono)
  tire/                          Tire Flyer (Flyer.tsx = nó do PNG, FlyerVitrine.tsx = o layout; assets/ = logos/fotos)
  dados/                         aba Dados (tabelas.ts = modelo puro)
  revisoes/                      aba Revisões (parseRevisoes.ts = puro; historicoRevisoes.ts = a lista guardada;
                                 mensagemRevisao.ts = texto do WhatsApp; prospeccao.ts = botão + do HSV)
  calendario/                    aba Calendário (calendario.ts = puro; lê os lembretes existentes)
extensao/                        extensão do Chrome (Átria e HSV); o dono carrega a pasta à mão (LEIA-ME.md)
ponte/                           servidor.py e orc.py da ponte com o chat; em uso em /opt/orcamento-ponte (LEIA-ME.md)
scripts/                         capturar.mjs (medir e fotografar a tela), prova-extensao.mjs, prova-ponte.mjs
tests/                           vitest (lógica pura + telas em jsdom)
ideias/                          mockups PNG + .md das galerias de design já escolhidas (histórico de design)
docs/                            só consulta: AGENTS antigo e diário das versões passadas (aprendizados/)
amostras/                        PDFs/PNGs REAIS de clientes — LOCAL, fora do git (.gitignore)
dist/index.html                  build único (~17 MB, fora do git) — é o que vai para o Release
```

**Chaves do localStorage** (todas com sufixo `_v1`; o backup geral cobre as listadas em
`CHAVES_BACKUP` de `src/utils/backup.ts`): `orcamentos_historico`, `orcamento_ultimo`,
`orcamento_rascunho`, `orcamento_colapsados`, `orcamentos_tema`, `flyer_historico`,
`flyer_layout` (sem uso desde a v0.260, só p/ backup antigo), `flyer_copiar_recolhido` (COPIAR PNEUS recolhido; chave própria — a `orcamento_colapsados` é regravada
inteira pela aba Orçamentos), `dados_tabelas`, `rotulos`, `lembretes_rapidos`, `notas_gerais`,
`revisoes_historico`, `revisoes_ordem_lista`, `revisoes_texto`, `revisoes_ultima_busca`,
`app_bloqueio_senha`, `backup_ultimo`, `zap_contacts`, `zap_script_pneus`, `zap_script_revisao` e `zap_template` (legado da aba Whats, só para restaurar backup antigo;
`zap_contacts` e `zap_template` não têm o sufixo).
**Fora do backup, de propósito:** `ponte_conexao` (endereço e chave), `ponte_aplicados` (pedidos já feitos), `ponte_lixeira` (cópia dos
últimos 20 excluídos pelo chat) e `revisoes_contatados_limpos` (marca de acerto já rodado).

**Temas** (só 2, pedido de 23/12/2026; `src/utils/tema.ts`): **duna** (claro, padrão) e **noite** (escuro, marrom + laranja
`#FF7A2E`). Salvo antigo escuro (azul, meianoite, cobre, dark…) abre em Noite; claro ou desconhecido, em Duna. Token novo
`--tema-*` = no `:root`, nos 2 temas **e** no reset das saídas (`tests/temas_css.test.ts` confere).

**Ambiente:** Node 20, Vite 8, React 19, Tailwind 4, vitest 4 + jsdom, oxlint, TypeScript ~6.0; fontes
`@fontsource` embutidas. Headless Chrome para ver o app: ver `OPERACAO.md` §4 e a skill `medir-layout`.

### 8.4 Onde mexer (mudança → arquivo → teste)

| Quero mudar | Arquivo | Rodar durante o trabalho |
|---|---|---|
| Como a lista colada é lida, soma, desconto (**dinheiro: avisar antes**) | `src/utils/quoteLogic.ts` | `lista_itens`, `quote_logic`, `contrato_dinheiro` |
| Gerar, gerar de novo, "+", histórico do orçamento | `src/components/OrcamentosApp.tsx`, `src/utils/historico.ts` | `gerar_atualiza_no_lugar`, `novo_orcamento_limpa`, `historico`, `voto_registro` |
| O documento do cliente (PNG: **contrato, só a pedido**) | `src/components/QuoteTable.tsx`, `src/utils/exportImage.ts` | `previa`, `resumo_bruto`, `resumo_overlap`, `export_image` + comparar o PNG antes e depois |
| Leitura do PDF do sistema ou do Átria | `src/sistema/extracao.ts`, `src/sistema/atria.ts` | `sistema_extracao`, `atria`, `atria_tela` |
| Nome que um item ganha no orçamento do Átria | `src/sistema/regrasNomes.ts` (1 linha por regra) | `atria` |
| Conta da próxima revisão | `src/revisoes/utils/parseRevisoes.ts` | `revisoes` |
| Lista de Previsões, contatados, Adicionar à lista | `src/revisoes/RevisoesApp.tsx`, `src/revisoes/utils/historicoRevisoes.ts` | `revisoes_*` |
| Mensagem do WhatsApp da revisão; botão + do HSV | `src/revisoes/utils/mensagemRevisao.ts`; `prospeccao.ts` (mesma pasta) | `mensagem_revisao`, `prospeccao` |
| Lembretes, sino, calendário | `src/utils/lembretes.ts`, `src/components/SinoLembretes.tsx`, `src/calendario/` | `lembretes`, `lembretesRapidos`, `calendario` |
| Flyer de pneus | `src/tire/components/FlyerVitrine.tsx`, `src/tire/utils/parser.ts` | `tire_flyer`, `flyer_*` |
| Tabelas da aba Dados | `src/dados/utils/tabelas.ts`, `src/dados/DadosApp.tsx` | `dados` |
| Cor, fonte ou tema | `src/index.css` (**CSS compartilhado: avisar**) | `temas_css`, `temas_ganchos` + ver no Chrome nos 2 temas |
| Largura, altura, posição | a tela da aba | skill `medir-layout` |
| O que o chat vê ou consegue mudar | `src/utils/pontePedidos.ts` + `ponte/orc.py` | `ponte`, `ponte_pedidos`, `scripts/prova-ponte.mjs` |
| A extensão | `extensao/` (subir a versão no `manifest.json`) | `scripts/prova-extensao.mjs` |

**Campo novo num registro guardado:** pôr no tipo como opcional (registro antigo não o tem), ler e gravar no módulo do histórico e, se
interessar ao chat, pôr no `montarFoto`. **Chave nova no localStorage:** somar em `CHAVES_BACKUP` (ou dizer aqui por que fica fora) e na
lista do §8.3; o `tests/docs_padrao.test.ts` cobra a lista. `tests/app_smoke.test.tsx` percorre o app inteiro: rodar quando a mudança for de tela.
