# Aprendizados — Gerador de Orçamentos

Diário técnico **recente**: cada entrega anexa aqui **Causa / Feito / Validação / Gotchas**. Topo = mais recente.

**Como ler (agente novo):** leia só as **5 primeiras entradas** abaixo. O que vale sempre (armadilhas, medidas, regras) está
resumido no [`AGENTS.md`](AGENTS.md) §2 — não precisa ler o diário todo.

**Enxugar (regra):** este arquivo guarda **no máximo ~10 entradas** (≤ 700 linhas; o `tests/docs_padrao.test.ts` avisa).
Ao anexar a entrada nova e passar disso, **mova as mais antigas** (texto e `<a id>` intactos + a linha do índice) para o
arquivo da faixa em [`docs/aprendizados/`](docs/aprendizados/) — topo do arquivo = mais recente. Não apague entrada.
**Regra de lição aplicada:** ao escrever a entrada (não só ao arquivar), a armadilha vira 1 linha curta no `AGENTS.md` §2.

**Histórico (só consulta, enxugado em 2026-12-02):**
[`v0.236–v0.238`](docs/aprendizados/v0.236-v0.238.md) · [`v0.200–v0.235`](docs/aprendizados/v0.200-v0.235.md) · [`v0.100–v0.199`](docs/aprendizados/v0.100-v0.199.md) · [`v0.0–v0.99`](docs/aprendizados/v0.000-v0.099.md)

**Entradas antigas que ainda valem a pena (arquivadas):**
- [v0.226.0](docs/aprendizados/v0.200-v0.235.md#v22600) — PNG: resumo financeiro anti-sobreposição (nowrap + leading + fonts.ready)
- [v0.223.0](docs/aprendizados/v0.200-v0.235.md#v22300) — OXI literal nos registros novos
- [v0.213.0](docs/aprendizados/v0.200-v0.235.md#v21300) — PNG compacto: gêmeo off-screen
- [auditoria-2026-11-30](docs/aprendizados/v0.200-v0.235.md#auditoria-2026-11-30) — auditoria de estrutura + limpeza de dados de clientes do histórico do git
- [v0.3.2](docs/aprendizados/v0.000-v0.099.md#v00302) — html-to-image: reduz font-size 0,1px no clone → exportarPng com toSvg

---
<!-- INDICE-VERSOES-INICIO -->
<a id="indice-de-versoes"></a>

## Índice de versões (recentes)

- [v0.250.0](#v25000) — 2026-12-06 — Gerar de novo sobrescreve em QUALQUER ajuste (inclusive trocar nome/telefone) (v0.250.0)
- [v0.249.0](#v24900) — 2026-12-06 — Botão + limpa tudo (orçamento novo); Gerar de novo atualiza o orçamento aberto no lugar (v0.249.0)
- [v0.248.0](#v24800) — 2026-12-05 — Lista do CLAUDE com TAB misturado a espaço não rejeita mais a linha; aviso mostra o trecho (v0.248.0)
- [v0.247.0](#v24700) — 2026-12-03 — Aviso de chassi repetido só na hora do play (v0.247.0)
- [v0.246.0](#v24600) — 2026-12-03 — Adição mais recente certa, chassi repetido avisa, Copiar como texto, estado V/P/X bem visível (v0.246.0)
- [v0.245.0](#v24500) — 2026-12-03 — Botão Voltar ao último orçamento; Revisões: Adicionar à lista não "some" mais (v0.245.0)
- [v0.244.0](#v24400) — 2026-12-03 — Coluna do centro a 85% da largura e conjunto centralizado (v0.244.0)
- [v0.243.0](#v24300) — 2026-12-03 — Nome editável no histórico e janelas dos Históricos mais altas (v0.243.0)
- [v0.242.0](#v24200) — 2026-12-03 — Coluna do centro a 90% e campo Nome do cliente no CLAUDE (v0.242.0)
- [padronizacao-2026-12-02](#padronizacao-2026-12-02) — 2026-12-02 — Padronização de AGENTS/CLAUDE/PROTOCOLO_VPS/skills pelo molde do Primeiras Palavras (sem versão)
- [v0.241.0](#v24100) — 2026-12-01 — RESUMO LÍQUIDO sobe para o centro, 4 cartões numa linha (v0.241.0)
- [v0.240.0](#v24000) — 2026-12-01 — Desconto em Peças vai para o RESUMO LÍQUIDO, com play que calcula (v0.240.0)
- [v0.239.0](#v23900) — 2026-12-01 — Prévia do orçamento volta a 404px (v0.239.0)
<!-- INDICE-VERSOES-FIM -->

<a id="v25000"></a>
## 2026-12-06 — Gerar de novo sobrescreve em qualquer ajuste (v0.250.0)

**Causa:** na v0.249 `mesmoOrcamentoAberto` ainda exigia nome/telefone/placa/chassi iguais ou vazios; trocar um nome/telefone por OUTRO (corrigir digitação) criava registro novo. O usuário pediu: "em qualquer ajuste, gerar de novo sobrescreve, sem duplicar".
**Feito:** `mesmoOrcamentoAberto` só recusa quando o Nº novo já é de OUTRO registro (a regra do Nº junta nele). Nome apagado de propósito fica vazio; nome vazio que nem foi mexido preserva o dado no histórico (`aberto.base.nome`). Registro novo só com o `+` ou PDF/print novo (`proximoEhNovoRef`).
**Validação:** `tests/gerar_atualiza_no_lugar.test.tsx` (trocar nome/telefone = 1 registro; apagar nome = vazio).
**Gotcha:** digitar outro cliente por cima, sem `+`, sobrescreve o anterior (pedido do usuário). Rodar arquivos de tela pesados em paralelo na VPS dá falso timeout: usar `--no-file-parallelism`.

<a id="v24900"></a>
## 2026-12-06 — "+" limpa tudo e Gerar atualiza no lugar (v0.249.0)

**Causa:** (1) o "+" do CLAUDE limpava só lista/revisão/WhatsApp; nome, Nº, placa, chassi e data sobravam. Com o Nº igual, o orçamento novo SOBRESCREVIA o anterior no histórico (o histórico junta por Nº). (2) Cada Gerar com qualquer mudança (nome, telefone, revisão, lista) criava um registro novo: 5 ajustes = 5 registros do mesmo orçamento.
**Feito:** `+` limpa lista, revisão aprovada/peças, ajuste, nome, WhatsApp, placa, chassi, Nº, data e a extração pendente (revDesc/revDados); desconto e parcelas ficam; marca `proximoEhNovoRef` (o próximo Gerar cria registro novo, e o doc em tela segue votável). Gerar de novo com o registro aberto atualiza no lugar (`mesmoOrcamentoAberto` em `historico.ts`: nome/telefone/placa/chassi/Nº iguais OU vazios de um lado; Nº de outro registro não vale). Mantém id, data (a do registro), cor/chamado/lembrete; se a lista/valores/ajuste/desconto/parcelas mudaram, limpa a aprovação V/P/X e os itens não realizados; nome dado no histórico não é apagado. Cliente diferente = registro novo.
**Validação:** `tests/novo_orcamento_limpa.test.tsx` (4) e `tests/gerar_atualiza_no_lugar.test.tsx` (4); o teste "orçamento novo não sobrescreve o anterior" e o "5 ajustes = 1 registro" falhavam antes.
**Também:** anexar PDF/print novo (`onExtraido`) marca `proximoEhNovoRef` — documento novo sempre vira registro novo, mesmo sem Nº/cliente extraído. Testes antigos que esperavam registro novo ao regerar foram ajustados (`colar_itens`, `voto_registro` usa o `+`).
**Gotcha:** a versão antiga NÃO fica mais guardada ao regerar (decisão do usuário, 06/12). A data do documento é a de criação do registro.

<a id="v24800"></a>
## 2026-12-05 — Lista do CLAUDE: TAB misturado a espaço (v0.248.0)

**Causa:** relato do usuário (2×): "Linha N: sem descrição (só número e valor)" em linha que parecia normal; OK no confirm do Gerar descartava a linha em silêncio.
`parseListaItens` tratava qualquer TAB como "modo colunas"; linha com TAB só depois do número (`1⇥ Descrição R$ 247,00`) virava 2 colunas e o número virava a descrição.
O inverso (TAB só antes do valor) deixava o número dentro da descrição.
**Feito:** modo colunas só com ≥3 colunas ou última coluna = valor; senão modo espaço, e o número colado a um TAB conta como número do item mesmo se não for a posição esperada. O aviso (resumo e confirm) mostra o trecho da linha (`Linha 4: motivo — “trecho”`).
**Validação:** `tests/lista_itens.test.ts` (+5) e `tests/lista_aviso_linha.test.tsx` (+1); 3 falham no código antigo.
**Gotcha:** a lista de texto e o PNG são fontes separadas — Gerar refaz o PNG a partir do texto (edições no PNG e itens apagados pelo × voltam/somem).

<a id="v24700"></a>
## 2026-12-03 — Aviso de chassi repetido só na hora do play (v0.247.0)

**Causa:** relato do usuário: colava um chassi NOVO, adicionava, e uns segundos depois aparecia "chassi repetido" — o próprio item recém-incluído.
O aviso da v0.246 comparava o chassi do HSV com a lista AO VIVO; ao gravar, o chassi passava a estar na lista e, quando o "Salvo…" do botão
sumia (3,5 s), o aviso aparecia.
**Feito (`RevisoesApp.tsx`):** `repetidoId` (estado) é decidido SÓ no play (`processar`) e ao colar texto novo com o cartão já processado
(`acharRepetido`); zera ao adicionar e em "Limpar passagens". Banner e rótulo "Atualizar na lista" leem esse id, não a lista ao vivo.
**Validação:** `tests/novidades_v246.test.tsx` (+1, com relógio falso: novo chassi → sem aviso mesmo após 6 s; play de novo no mesmo chassi → avisa). Falhava antes.
**Gotcha:** aviso que depende de "existe na lista?" nunca pode ser calculado durante o render depois de gravar — o item gravado SE TORNA o repetido.

<a id="v24600"></a>
## 2026-12-03 — Adição mais recente certa, chassi repetido avisa, Copiar como texto, estado V/P/X bem visível (v0.246.0)

**Causa:** pedidos do usuário: (1) "Adição mais recente" deveria pôr em cima o último adicionado; (2) aviso de chassi repetido nas
Revisões; (3) botão "Copiar como texto" do orçamento; (4) indicativo mais visível de aprovado/parcial/reprovado.
**Feito:** (1) `RevisaoAgendada.adicionadoEm` (ms; renovado a cada Adicionar, inclusive no mesmo chassi, que antes mantinha a ordem pelo
`criadoEm`); a ordenação usa `adicionadoEm ?? criadoEm`. (2) `RevisoesApp.tsx`: caixa âmbar `data-chassi-repetido` antes do botão
(aba, previsão, nome) e rótulo "Atualizar na lista"; `processar()` e o texto colado limpam o "Salvo…" do botão. (3) `src/utils/textoOrcamento.ts`
(`montarTextoOrcamento`, pura; espelha o PNG: itens marcados numerados como na tela, Valor Total Adicional, Resumo Financeiro, bloco
"Itens não aprovados" + Total Geral, data/validade; **sem nome/telefone/placa**) + botão `ClipboardCopy` em `QuoteTable.tsx` (lê o estado
depois do blur da célula em edição; cai em `execCommand('copy')` se o navegador negar); gap da fileira 16→12px para caber 8 botões em 404px.
(4) `ESTILO_APROVACAO` (QuoteTable): faixa `role=status data-aprovacao` sobre a prévia ("Parcial · X de Y itens") + anel colorido no holder
(`data-ui`, fora do `#printable-quote` e do PNG); no Histórico, etiqueta com o estado + listra lateral (`shadow-[inset_6px_0_0_0_…]`).
**Medidas (Chrome, 1280 com barra):** os 8 botões na mesma linha (topos iguais), sem rolagem horizontal.
**Validação:** `tests/texto_orcamento.test.ts` (3), `tests/novidades_v246.test.tsx` (4), `tests/revisoes_adicionar.test.tsx` (+1: ordem); suíte 527 verdes.
**Gotchas:** `fireEvent.change` com o mesmo valor não dispara `onChange` (por isso `processar()` também limpa o "Salvo…"); eventos `storage` em teste
pedem `act` + `waitFor`; a suíte inteira passou de 590 s numa VPS ocupada (rodar em segundo plano, sem `timeout` curto).

<a id="v24500"></a>
## 2026-12-03 — Botão Voltar ao último orçamento; Revisões: Adicionar à lista não "some" mais (v0.245.0)

**Causa (1):** pedido do usuário: botão (ícone voltar) no CLAUDE para recuperar os dados do último orçamento.
**Causa (2):** relato "contato sem nome/número não vai para a lista e depois, com nome e telefone, também não". Reproduzido em
`tests/revisoes_adicionar.test.tsx`. Achados reais: (a) colar o texto do cliente seguinte SEM apertar o ▶ mantinha `dados`
(chassi) do anterior → o Adicionar regravava o veículo antigo com o nome/telefone novos e o novo nunca entrava; (b) o item entra
mesmo sem nome/telefone, mas fica ESCONDIDO quando a **DATA INICIAL** (gravada no navegador) é maior que a previsão, ou quando o
chassi já estava em **CONTATADOS** (o Adicionar preserva `chamado`) — parecia "não salvou"; (c) `gravar()` engolia erro de
cota do localStorage e o botão dizia "Salvo na lista!" mesmo sem gravar. O passo a passo do usuário (borracha → colar → ▶ → nome
e telefone) NÃO cai em (a); (b)/(c) são as hipóteses que dependem dos dados dele — não deu para confirmar qual foi.
**Feito:** (1) `voltarAoUltimo` em `OrcamentosApp.tsx`: reabre `listarHistorico()[0]` via `abrirDoHistorico` (sem registro novo); se há
lista digitada que não é a do registro na tela, `confirm` antes de descartar; sem histórico, aviso. Ícone `Undo2` entre Histórico e
a borracha. (2) `RevisoesApp.tsx`: texto colado re-processa o cartão enquanto já há dados (a); após gravar, o item vai para a aba
dele, limpa a busca e fica na lista **mesmo fora da data/aba** (estado `recente`, linha em âmbar, rola até ela; solta ao mudar
data/aba/busca) (b); confere em `localStorage` se gravou e, se não, `alert` "NÃO foi possível gravar… memória cheia" com o uso
aproximado (c). O botão agora diz: "Salvo na lista!", "Atualizado na lista!", "Atualizado — está em CONTATADOS" ou "Salvo — fora da
DATA INICIAL (mostrado em âmbar)".
**Não mudei:** Adicionar com nome e telefone vazios continua entrando (decisão do usuário pendente).
**Validação:** `tests/voltar_ultimo.test.tsx` (4) e `tests/revisoes_adicionar.test.tsx` (6, 2 deles falhavam antes).
**Arquivo:** v0.236–v0.238 movidas para `docs/aprendizados/v0.236-v0.238.md` (regra das ~10 entradas).
**Gotcha:** o aria-label "Nome do cliente" existe nas abas Orçamentos e Revisões ao mesmo tempo (a inativa fica `hidden` mas montada) —
em teste de Revisões usar o placeholder.

<a id="v24400"></a>
## 2026-12-03 — Coluna do centro a 85% da largura e conjunto centralizado (v0.244.0)

**Causa:** pedido do usuário: reduzir a LARGURA da coluna do centro (CLAUDE / RESUMO LÍQUIDO / SISTEMA) para ~85% da atual,
com as outras colunas iguais e a sobra de espaço nos dois lados da tela. (Diferente da v0.242, que reduziu o zoom.)
**Feito (`OrcamentosApp.tsx`):** grade `xl:grid-cols-[124px_minmax(0,.85fr)_404px] xl:justify-center`. Truque do CSS grid:
quando a soma das `fr` é < 1, as faixas `fr` pegam só essa fração do espaço livre — o centro fica com 85% do que tinha — e o
`justify-content:center` reparte a sobra entre esquerda e direita. Nada de largura em px nem `max-w` no centro.
**Medidas (px reais, com `.ui-compacta-centro` .675):** centro 596 → 507 (1280 com barra), ~594 (1366), ~636 (1920); sem rolagem
horizontal; fileira Nome|WhatsApp|Revisão|Parcelas 212/212/164/88 em 1280; 4 cartões do RESUMO a 169 (1280), sem corte
(pior caso "88.888,88 / 51.526,79"); margem esquerda ≈ direita.
**Validação:** `tests/voto_registro.test.tsx` (classe da grade); captura no Chrome em 1280/1366/1920.
**Gotcha:** o caminho `w-[85%]` no próprio centro deixava a sobra só à direita — o pedido era centralizar o conjunto.

<a id="v24300"></a>
## 2026-12-03 — Nome editável no histórico e janelas dos Históricos mais altas (v0.243.0)

**Causa:** pedido do usuário: (1) poder adicionar o nome depois, no histórico, em orçamento gerado sem nome; (2) janela do
Histórico "um pouco pequena" — depois pediu o mesmo no Histórico do Tire Flyer.
**Feito:** (1) `atualizarNomeHistorico(id, nome)` em `historico.ts` (só troca `nome`: maiúsculo, espaços colapsados, 60 chars;
`id`/`criadoEm` intactos). Em `HistoryModal.tsx` o "(sem nome)" do cartão virou botão (editor com Enter/✓/Esc, mesmo padrão do
chassi); nome existente também é clicável para corrigir; apagar volta a "(sem nome)". A placa passou a aparecer na 2ª linha
mesmo sem nome. (2) `HistoricoBase.tsx` (casca dos dois históricos): `max-h-[93vh]` → `max-h-[calc((100vh-4rem)/0.75)]`.
**Por quê:** a casca é `.ui-compacta` (zoom .75); o `93vh` entra DENTRO do zoom e rendia ≈70% da tela. Dividir por 0,75
compensa; `4rem` = o respiro `sm:p-8` do overlay.
**Medidas (Chrome, viewport 1366×900):** janela 836px (topo 32, base 868) nos dois históricos (antes ≈70% da tela).
**Validação:** `tests/nome_cliente_claude.test.tsx` (adicionar, corrigir, apagar nome no histórico; mesmo `id`/`criadoEm`; 1 registro).
**Gotchas:** o registro de teste semeado por `scripts/capturar.mjs` (`o1`) é incompleto e derruba o Histórico — limpar
`orcamentos_historico_v1` antes de abrir o modal numa captura. Regerar na tela um registro cujo nome foi editado no histórico
não duplica (a comparação `soChassi` ignora a diferença que vem do histórico).

<a id="v24200"></a>
## 2026-12-03 — Coluna do centro a 90% e campo Nome do cliente no CLAUDE (v0.242.0)

**Causa:** pedido do usuário: (1) coluna do centro (CLAUDE / RESUMO LÍQUIDO / SISTEMA) a 90% do tamanho; (2) campo
**Nome do cliente** antes do WhatsApp, porque todo orçamento feito pelo CLAUDE aparecia como "(sem nome)" no histórico.
**Feito:** (1) classe nova `.ui-compacta-centro { zoom: .675 }` (= .75 × .9) só na coluna do centro de `OrcamentosApp.tsx`;
MENU DADOS e coluna da direita seguem em `.ui-compacta` (.75). (2) O estado `nome` já existia (era do card SISTEMA e já ia
para o registro/histórico); só faltava o campo no CLAUDE — mesmo estado, então os dois cards mostram o mesmo nome.
Fileira do CLAUDE agora `minmax(150px,1.3fr) | minmax(212px,1.3fr) | minmax(164px,1fr) | 88px` (abaixo de `md`, o Nome ocupa as 2 colunas).
Nome vira maiúsculo, `maxLength` 60, não sai no PNG.
**Medidas (1280 com barra):** grade `124 | 596 | 404`; campos Nome 260, WhatsApp 260, Revisão 200, Parcelas 88 (CSS px);
sem rolagem horizontal. Nome longo ("MARIA APARECIDA DA SILVA" pede 327) rola dentro do campo; o valor é gravado inteiro.
**Validação:** `tests/nome_cliente_claude.test.tsx` (nome antes do WhatsApp, vai ao histórico em maiúsculas, some o
"(sem nome)"); `voto_registro.test.tsx` atualizado para a fileira de 4 campos.
**Gotcha:** quem medir a coluna do centro usa zoom **0,675** (`getBoundingClientRect()/0.675`), não 0,75. Orçamentos antigos
gerados sem nome continuam "(sem nome)" (não há de onde tirar o nome).

<!-- v0.240.0 e v0.241.0 saíram juntas no Release v0.241.0 (a v0.240.0 não teve Release própria). -->
<a id="padronizacao-2026-12-02"></a>
## 2026-12-02 — Padronização de AGENTS/CLAUDE/PROTOCOLO_VPS/skills (sem versão)

**Causa:** pedido do usuário (`/root/PROMPT_PADRAO_PROJETOS.md`, molde = Primeiras Palavras): um único arquivo de
entrada com numeração fixa, `CLAUDE.md` curto, protocolo da VPS e skills com tabela. Diagnóstico: o `AGENTS.md`
mandava publicar "sem perguntar" (a regra real hoje é "pode executar" + cópia em `/root/backups/` + sem rebase),
não havia `CLAUDE.md`/`PROTOCOLO_VPS.md`, e só 1 skill (sem tabela). Links e `INICIO.md`: nada a corrigir
(`INICIO.md` nunca existiu aqui).
**Feito (só documentação/skills/scripts/teste-guarda; nenhuma versão, nenhum Release):**
`AGENTS.md` reorganizado em §0–§8 (conteúdo antigo preservado em §2/§8; **§N antigos do AGENTS citados neste diário
falam do arquivo antigo**) com a regra de publicar corrigida, tabela de skills, DoD e §7 Estado atual;
`CLAUDE.md` (12 linhas); `PROTOCOLO_VPS.md` (Node: 1 comando por vez, `timeout 590 npm test`, vite parado em
comando separado); `README.md`, `OPERACAO.md` (portão "pode executar", passo 0 de cópia, selo no arquivo servido) e
skill `publicar-orcamento` alinhados; **skill nova `medir-layout`** + `scripts/capturar.mjs` e `scripts/exemplos/`
(os scripts de captura viviam no scratchpad temporário); `tests/docs_padrao.test.ts` (teste-guarda).
**2ª etapa (mesmo dia, a pedido do usuário):** `APRENDIZADOS.md` enxugado de 6.594 para ~200 linhas — ficaram a
padronização e a v0.236–v0.241; o resto foi **movido sem alterar texto/âncoras** (conferido linha a linha) para
`docs/aprendizados/` em 3 faixas (v0.200–v0.235, v0.100–v0.199, v0.0–v0.99) e o topo lista 5 entradas antigas que ainda
valem. As armadilhas atuais viraram a seção "Armadilhas que valem hoje" do `AGENTS.md` §2; o parágrafo gigante do layout
de Orçamentos virou tabela no §8.1; o §7 só aponta para `PENDENCIAS.md`. `DECISOES.md`: decisões riscadas/revogadas foram
para a seção "Revogadas" e a regra velha "publicar sem perguntar" foi substituída pela do "pode executar". O guarda ganhou
2 checagens (APRENDIZADOS ≤ 700 linhas; sem decisão riscada fora de "Revogadas"). Não testado com um agente novo lendo do zero.
**Regra para não repetir:** mexeu em skill, §N ou link → rodar `tests/docs_padrao.test.ts`; ele reprova CLAUDE.md
longo, link/caminho quebrado, skill sem frontmatter/linha na tabela do §0 e `AGENTS §N` inexistente. Provado com
um projeto-exemplo ruim no próprio teste. Sem `ATUALIZACOES.md` (decisão do usuário).
**Validação:** typecheck sem erro; suíte inteira (ver nº no AGENTS §7); script de captura testado contra
`dist/index.html` em 1280 (Orçamentos e Calendário).

<a id="v24100"></a>
## 2026-12-01 — RESUMO LÍQUIDO sobe para o centro, 4 cartões numa linha (v0.241.0)

**Causa:** pedido do usuário: RESUMO LÍQUIDO acima do ORÇAMENTO DO SISTEMA, com TOTAL PEÇAS, TOTAL SERVIÇOS,
DESC. e VALOR LÍQUIDO na mesma linha.
**Feito (`OrcamentosApp.tsx`):** o bloco inteiro do card (Peças na Revisão + Desconto, cartões, aviso
"desatualizado", play) foi recortado da pilha da direita e colado entre o CLAUDE e o `<SistemaCard>` (coluna do
centro, também `ui-compacta` → mesma escala). Nada de estado/lógica mudou. As duas grades 2×1 dos cartões
viraram UMA `grid-cols-2 sm:grid-cols-4`. A coluna da direita fica com botões + prévia + AJUSTE (espaço vazio
embaixo é esperado; o SISTEMA desce ~230px).
**Medidas (1280 com barra / 1366 / 1920), pior caso "88.888,88 / 51.526,79 / - 4.444,44 / 135.971,23":** cartões
180/214/231 CSS de largura (valor mais largo ~120), mesma linha, 64px de altura (igual ao 2×2 de antes); card 795/932/997;
Peças 564/701/767 + Desconto 172; play 36px na tela; sem rolagem horizontal.
**Validação:** teste de posição (CLAUDE → RESUMO → SISTEMA; fora da coluna da direita; 4 cartões em ordem).

<a id="v24000"></a>
## 2026-12-01 — Desconto em Peças vai para o RESUMO LÍQUIDO, com play que calcula (v0.240.0)

**Causa:** pedido do usuário: tirar o Desconto em Peças (%) do CLAUDE, pô-lo no RESUMO LÍQUIDO (direita
da linha de Peças na Revisão) e só calcular DESC./VALOR LÍQUIDO ao clicar num play.
**Feito (`OrcamentosApp.tsx`, `historico.ts`):** campo no RESUMO: grade `[minmax(0,1fr)_172px]` (Peças 308 /
Desconto 172 CSS em 1280; alturas iguais, mesmo topo). CLAUDE: fileira de 3 (`212|164|88`).
**Estado `descCalc`** = snapshot do que o play calculou (percentual + totais usados + DESC. + LÍQUIDO).
Mostra "—" enquanto null; "desatualizado" é DERIVADO (percentual do campo ≠ snapshot, ou TOTAL PEÇAS/SERVIÇOS
atuais ≠ snapshot) — não precisa de gancho em cada handler (peças, itens da prévia, revisão, %). Zera em geração
nova, reabrir registro e novo manual; regerar o MESMO conteúdo (só-chassi) mantém. Valores esmaecidos mostram os
números ANTIGOS do snapshot + "Desatualizado — recalcular (play)".
**O play aplica o %** em `summary.descontoPercentual` e no registro da tela (`atualizarDescontoHistorico`:
`desconto` + totais; base do `registroAbertoRef` também) — senão relatório/histórico/voto ficariam com o % antigo
enquanto a tela mostrava o novo. Fórmula = `recalcularComSelecao` (a de sempre). Peças na Revisão segue gravando
totais ao vivo no registro (como antes); só a EXIBIÇÃO de DESC./LÍQUIDO é gated.
**Item 5 (rótulo "DESC. (N%)" × campo):** antes, o rótulo mostrava `summary.descontoPercentual` = % usado na
ÚLTIMA GERAÇÃO e o campo era livre (mudar não fazia nada até regerar) → podiam diferir ("4%" × 5). Sem
arredondamento: o número é impresso cru ("4.5%"). Agora o rótulo mostra o % do último cálculo e, se o campo
difere, o card fica esmaecido/"recalcular". Achado: campo vazio = NaN (pendência).
**Gotchas:** (a) o campo só existe com documento — testes que usavam o campo antes de gerar (parcelas_padrao) passaram
a gerar primeiro. (b) `play` com campo vazio fica desabilitado.
**Validação:** Chrome 1280 (barra)/1366/1920: sem rolagem horizontal; play 36px na tela (48 CSS) = GERAR; CLAUDE
em 362/278/88 (1280). Capturas: traço, calculado, desatualizado. Testes: resumo_bruto (campo na linha de Peças,
traço→play, stale, grava no registro, reabrir mantém %, vazio desabilita), voto_registro (3 campos), parcelas_padrao.
**Largura da coluna central (só medida, não mudada):** a fileira do CLAUDE agora pede ~530 CSS (~398 reais) — antes
533 reais. Mas a coluna também tem o SISTEMA (TELEFONE/NOME/CHASSI em 3 colunas; chassi de 17 letras largas pede
~235 CSS por campo → ~520–580 reais), então a folga real é só de ~50–70px.

<a id="v23900"></a>
## 2026-12-01 — Prévia do orçamento volta a 404px (v0.239.0)

**Causa:** na v0.238 repassei a largura do MENU DADOS à prévia (404 → 457px, escala 0,45 →
0,51). O usuário não queria a prévia maior: "quero o tamanho que estava antes, bem menor".
**Feito:** grade `124px | 1fr | 404px`, pilha e holder 404px, escala 0,45 (QuoteTable +
`.preview-orcamento` + seletor de impressão no index.css — as mesmas 3 trocas da v0.236, ao
contrário). Menu fica em 124px; a sobra vai para o centro. PNG igual (documento travado em
896px). **Lição:** "repasse à prévia" era uma sugestão do usuário com ressalva ("ou, se não
fizer sentido, me diga a sua sugestão"); mudar o TAMANHO VISÍVEL da prévia deve ser dito
antes, não só aplicado.
**Validação:** Chrome headless 1280 (barra simulada)/1366/1920: sem rolagem horizontal; centro
596/699/748px (ITENS DO ADICIONAL 744/881/947); 4 campos do CLAUDE em 260/200/172/88 (1280);
prévia 404px; menu 124px.
