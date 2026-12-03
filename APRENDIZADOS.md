# Aprendizados — Gerador de Orçamentos

Diário técnico **recente**: cada entrega anexa aqui **Causa / Feito / Validação / Gotchas**. Topo = mais recente.

**Como ler (agente novo):** leia só as **5 primeiras entradas** abaixo. O que vale sempre (armadilhas, medidas, regras) está
resumido no [`AGENTS.md`](AGENTS.md) §2 — não precisa ler o diário todo.

**Enxugar (regra):** este arquivo guarda **no máximo ~10 entradas** (≤ 700 linhas; o `tests/docs_padrao.test.ts` avisa).
Ao anexar a entrada nova e passar disso, **mova as mais antigas** (texto e `<a id>` intactos + a linha do índice) para o
arquivo da faixa em [`docs/aprendizados/`](docs/aprendizados/) — topo do arquivo = mais recente. Não apague entrada.
Antes de arquivar, passe o que ainda vale para o `AGENTS.md` §2.

**Histórico (só consulta, enxugado em 2026-12-02):**
[`v0.200–v0.235`](docs/aprendizados/v0.200-v0.235.md) · [`v0.100–v0.199`](docs/aprendizados/v0.100-v0.199.md) · [`v0.0–v0.99`](docs/aprendizados/v0.000-v0.099.md)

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

- [v0.244.0](#v24400) — 2026-12-03 — Coluna do centro a 85% da largura e conjunto centralizado (v0.244.0)
- [v0.243.0](#v24300) — 2026-12-03 — Nome editável no histórico e janelas dos Históricos mais altas (v0.243.0)
- [v0.242.0](#v24200) — 2026-12-03 — Coluna do centro a 90% e campo Nome do cliente no CLAUDE (v0.242.0)
- [padronizacao-2026-12-02](#padronizacao-2026-12-02) — 2026-12-02 — Padronização de AGENTS/CLAUDE/PROTOCOLO_VPS/skills pelo molde do Primeiras Palavras (sem versão)
- [v0.241.0](#v24100) — 2026-12-01 — RESUMO LÍQUIDO sobe para o centro, 4 cartões numa linha (v0.241.0)
- [v0.240.0](#v24000) — 2026-12-01 — Desconto em Peças vai para o RESUMO LÍQUIDO, com play que calcula (v0.240.0)
- [v0.239.0](#v23900) — 2026-12-01 — Prévia do orçamento volta a 404px (v0.239.0)
- [v0.238.0](#v23800) — 2026-12-01 — Play do Tire Flyer na altura do GERAR, MENU DADOS estreito, prévia maior (v0.238.0)
- [v0.237.0](#v23700) — 2026-12-01 — Números dos cartões sem serifa e com algarismos alinhados (v0.237.0)
- [v0.236.0](#v23600) — 2026-12-01 — Borracha do Tire Flyer limpa o CONTATO, calendário sem hora, CLAUDE numa fileira (v0.236.0)
<!-- INDICE-VERSOES-FIM -->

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

<a id="v23800"></a>
## 2026-12-01 — Play do Tire Flyer na altura do GERAR, MENU DADOS estreito, prévia maior (v0.238.0)

**Causa:** (1) play do Tire Flyer (`py-5` + ícone 28 = 68px CSS / 51px na tela) mais alto que o
"GERAR ORÇAMENTO" (`py-3` + linha 24 = 48 / 36); (2) MENU DADOS com 170px e itens curtos — vazio à
direita.
**Feito:** (1) `src/components/alturaBotoes.ts` → `ALTURA_BOTAO_GERAR = 'h-12'`, usada nos dois
(`py-*` removido) → 48/36 em ambos. Play do HSV continua `h-11` = 44/33 = "Adicionar à lista"
(não mexido). (2) MenuDados é usado só em `OrcamentosApp` → mudança só na grade da aba:
`xl:grid-cols-[170px_…_404px]` → `[124px_…_457px]`. Maior item = BUSCAR + lupa: 69 de texto +
12 de gap + 14 da lupa + 28 de padding = 123 CSS; nav com p-3 + borda = 149 CSS (~112 reais) →
124 reais (165 CSS, ~16 de respiro). Itens com 40–44px de altura (iguais). A sobra (46px) + 7px
da coluna do CLAUDE (550 → **543** em 1280 com barra; mínimo medido ~533) foram para a direita:
404 → **457px**, escala da prévia 0,45 → **0,51** (896 × 0,51 = 457) no QuoteTable e no
`.preview-orcamento` + seletor de impressão do index.css (regras só desta aba). PNG igual
(documento travado em 896px).
**Validação:** Chrome headless 1280 (barra simulada)/1366/1920: sem rolagem horizontal; menu
124px, nenhum rótulo cortado (PEÇAS, O.S'S, SENHAS, MEMÓRIA, CASOS, E-MAILS, SERVIÇOS — massa
fictícia); campo de busca aberto 128px CSS; CLAUDE 543/646/695px com os 4 campos numa linha
(220/169/172/88 em 1280); prévia 457px; GERAR e play do flyer 36px na tela. 1 teste caiu
na 1ª rodada dos arquivos afetados e passou ao repetir. **Causa:** esses arquivos foram rodados
com `npx vitest run` (limite padrão de 5 s), não com o `npm test` (`--testTimeout=20000`) — um
teste pesado de tela passou de 5 s com a VPS carregada (relógio, não estado nem ordem). Antes de
publicar, a suíte completa rodou **3 vezes seguidas: 499/499 nas 3** (282 s, 264 s, 270 s).
Regra nova no OPERACAO §3.

<a id="v23700"></a>
## 2026-12-01 — Números dos cartões sem serifa e com algarismos alinhados (v0.237.0)

**Causa:** nos temas serifados (Dark, Meia-noite, Latte, Creme, Duna) os valores dos cartões do
RESUMO LÍQUIDO e da PRÓXIMA REVISÃO usavam `.titulo-tema` (`font-family: var(--tema-fonte-titulo)`,
`src/index.css`), que nesses temas é **Fraunces** — desenhada com algarismos **old-style** por
padrão. A Fraunces embutida (@fontsource, subconjunto latin) só tem as features `liga`/`rvrn`:
**não tem `lnum` nem `tnum`**, então `font-variant-numeric: lining-nums` não teria efeito.
(Campo PEÇAS NA REVISÃO já era Inter: `input` usa `--tema-fonte-conteudo`.)
**Feito:** nos 8 valores, `titulo-tema` → `font-[family-name:var(--tema-fonte-conteudo)]
lining-nums` (Inter; Plus Jakarta Sans no Meia-noite) — classes Tailwind no próprio elemento,
sem CSS compartilhado. RESUMO LÍQUIDO + `tabular-nums` (muda enquanto se digita Peças, e tem
folga: cartões de 237px). PRÓXIMA REVISÃO **sem** tabular: na Inter 900 os tabulares alargam
~8px por valor ("112,2 km/dia" 115 → 123px) e a linha dos 4 cartões estourou 17px em 1280 com
barra (518 em 501) — inclusive no tema Azul, que antes cabia exato. Títulos dos cards seguem
em `.titulo-tema`.
**Validação:** Chrome headless, temas Dark/Meia-noite/Azul × 1280 (barra simulada)/1366/1920,
valores de pior caso: sem rolagem horizontal; PRÓXIMA 501/501 em 1280, cartões 79px (Dark era
94 com a linha pequena quebrando; Meia-noite 94 = antes); RESUMO 64–65px; fileira do CLAUDE
igual à v0.236 (225/173/172/88 em 1280). Testes: classes dos valores nas duas áreas e título
ainda em `.titulo-tema`.
**Varredura (não mudado, pendência):** outros números em `.titulo-tema` = mês do Calendário
("DEZEMBRO 2026"), "PASSAGENS (ÚLTIMAS 3 DE N)" e "LISTA DE PREVISÕES (N)".

<a id="v23600"></a>
## 2026-12-01 — Borracha do Tire Flyer limpa o CONTATO, calendário sem hora, CLAUDE numa fileira (v0.236.0)

**Causa:** 4 pedidos do usuário: (1) borracha do DADOS DA TABELA limpar também o CONTATO, sem
tocar no histórico; (2) etiqueta do calendário sem "09:00 ·"; (3) WhatsApp + Revisão aprovada +
Desconto + Parcelas numa fileira no CLAUDE; (4) coluna do CLAUDE um pouco mais estreita, largura
para a direita.
**Feito:** (1) `TireFlyerApp.handleClear` zera `contato`/`telefone` além do texto (nada de
confirmação/desfazer — a borracha nunca teve); rótulo "Limpar tabela e contato"; histórico
(`flyer_historico_v1`) não é lido nem gravado. (2) `CalendarioApp`: o texto da etiqueta é
`l.rotulo`; o `title` continua "Tipo — hh:mm · nome". (3) uma grade só:
`grid-cols-2 md:grid-cols-[minmax(212px,1.3fr)_minmax(164px,1fr)_172px_88px]`, rótulos
`whitespace-nowrap`; o aviso "Telefone incompleto" saiu da célula (fica abaixo da fileira, senão
quebraria em várias linhas na coluna estreita). Placeholder do WhatsApp "Cole o número: 51
99999-9999" (precisava de ~360px) → "51 99999-9999" (188px). (4) grade `170 | 1fr | 386` →
`170 | 1fr | 404`; pilha e holder da prévia 404px; escala da prévia 0,43 → **0,45** (896 × 0,45 =
403) no QuoteTable e no `.preview-orcamento` do index.css (+ seletor de impressão
`.xl\:w-\[404px\]`) — regras só da aba Orçamentos. O PNG não muda (documento travado em 896px;
transform não afeta o nó exportado).
**Medidas (CSS px, dentro do zoom 0,75, medidas no próprio campo):** "(51) 99999-0000" pede 209,
"51 99999-0000" 193, "12.345,67" + borracha 161; rótulos: WhatsApp 156, Revisão 139, "DESCONTO EM
PEÇAS (%)" **170** (quem prende a 3ª coluna), Parcelas 70. Mínimo da fileira 660 + 50 de padding
do card = **710 CSS = ~533px reais** de coluna. Em 1280 com barra a coluna do CLAUDE ficou em
**550px** (era 568) → sobram ~17px; o limite de redução total é ~35px.
**Gotcha:** coluna `auto` com `<input type=number w-full>` não fica na largura do rótulo (o input
tem largura mínima própria, deu 195px) — por isso Desconto/Parcelas têm largura fixa.
**Validação:** Chrome headless 1280 (barra simulada)/1366/1920: sem rolagem horizontal, os 4
campos na mesma altura, card CLAUDE 609 → **515** CSS px, ITENS DO ADICIONAL 683/820/885px; prévia
403px. Tire Flyer: depois de processar e limpar, os 3 campos vazios e o histórico idêntico
(mesma string). Calendário: 25 etiquetas, nenhuma com hora no texto. Testes novos:
`flyer_limpar.test.tsx`, etiqueta sem hora, fileira única/404px.
