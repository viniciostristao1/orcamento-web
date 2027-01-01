# Aprendizados — Gerador de Orçamentos

Diário técnico **recente**: cada entrega anexa aqui **Causa / Feito / Validação / Gotchas**. Topo = mais recente.

**Como ler (agente novo):** leia só as **5 primeiras entradas** abaixo. O que vale sempre (armadilhas, medidas, regras) está
resumido no [`AGENTS.md`](AGENTS.md) §2 — não precisa ler o diário todo.

**Enxugar (regra):** este arquivo guarda **no máximo ~10 entradas** (≤ 700 linhas; o `tests/docs_padrao.test.ts` avisa).
Ao anexar a entrada nova e passar disso, **mova as mais antigas** (texto e `<a id>` intactos + a linha do índice) para o
arquivo da faixa em [`docs/aprendizados/`](docs/aprendizados/) — topo do arquivo = mais recente. Não apague entrada.
**Regra de lição aplicada:** ao escrever a entrada (não só ao arquivar), a armadilha vira 1 linha curta no `AGENTS.md` §2.

**Histórico (só consulta, enxugado em 2026-12-02 e 2026-12-09):**
[`v0.242–v0.244`](docs/aprendizados/v0.242-v0.244.md) · [`v0.239–v0.241`](docs/aprendizados/v0.239-v0.241.md) · [`v0.236–v0.238`](docs/aprendizados/v0.236-v0.238.md) · [`v0.200–v0.235`](docs/aprendizados/v0.200-v0.235.md) · [`v0.100–v0.199`](docs/aprendizados/v0.100-v0.199.md) · [`v0.0–v0.99`](docs/aprendizados/v0.000-v0.099.md)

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

- [v0.265.0](#v26500) — 2026-12-31 — A ponte alcança o que ele faz à mão (v0.265.0)
- [v0.264.0](#v26400) — 2026-12-31 — Ponte com o chat do Claude (v0.264.0)
- [v0.263.1](#v26301) — 2026-12-30 — Contatado conclui o lembrete de Revisão (v0.263.1)
- [v0.263.0](#v26300) — 2026-12-29 — Prospectar no HSV em um clique (extensão 0.2.0) (v0.263.0)
- [v0.262.0](#v26200) — 2026-12-29 — Lembrete de Revisão com WhatsApp e mensagem pronta (v0.262.0)
- [v0.261.1](#v26101) — 2026-12-29 — Orçamento do Átria sem o alarme falso da conta e sem o aviso da revisão (v0.261.1)
- [v0.261.0](#v26100) — 2026-12-29 — Orçamento direto do Átria (extensão), Enviar no WhatsApp com a imagem copiada, larguras (v0.261.0)
- [v0.260.0](#v26000) — 2026-12-23 — Menu na lateral, só Duna e Noite, botões com nome, copiar imagem do flyer, flyer só com a Vitrine da loja (v0.260.0)
- [v0.259.1](#v25901) — 2026-12-21 — Duna claro: veículo da lista de previsões e aviso de chassi repetido legíveis (v0.259.1)
- [v0.259.0](#v25900) — 2026-12-15 — Temas Latte e Verde WhatsApp removidos (salvos → Azul) (v0.259.0)
- [v0.258.0](#v25800) — 2026-12-14 — Dados: células sem negrito também em Cobre, Dark e Verde WhatsApp (v0.258.0)
- [v0.257.0](#v25700) — 2026-12-12 — Revisões: a data ao lado da lupa não filtra mais (só anotação); busca acha em toda a aba (v0.257.0)
- [v0.256.0](#v25600) — 2026-12-11 — Temas Papel e Grafite removidos (salvos → Azul) (v0.256.0)
- [v0.255.0](#v25500) — 2026-12-11 — Duna claro: nome do cliente, faixa APROVADO, botões + e topo, Calendário em azul-marinho; tema Creme removido (v0.255.0)
- [v0.254.0](#v25400) — 2026-12-10 — Colheita: botões pretos (topo e CLAUDE), tabelas de Dados sem negrito, Calendário escuro; COPIAR PNEUS recolhível (v0.254.0)
- [v0.253.0](#v25300) — 2026-12-10 — Tema Colheita (claro), estilo Getharvest: creme, cartões brancos e um laranja (v0.253.0)
- [v0.252.0](#v25200) — 2026-12-09 — Atalhos, Copiar imagem, Desfazer do Gerar de novo, PNG editado → lista, lembrete em 1 clique, itens frequentes (v0.252.0)
- [v0.251.0](#v25100) — 2026-12-09 — "1.600" = mil e seiscentos, total/desconto na lista, data nova ao regerar, histórico de 500 com proteção (v0.251.0)
- [v0.250.0](#v25000) — 2026-12-06 — Gerar de novo sobrescreve em QUALQUER ajuste (inclusive trocar nome/telefone) (v0.250.0)
- [v0.249.0](#v24900) — 2026-12-06 — Botão + limpa tudo (orçamento novo); Gerar de novo atualiza o orçamento aberto no lugar (v0.249.0)
- [v0.248.0](#v24800) — 2026-12-05 — Lista do CLAUDE com TAB misturado a espaço não rejeita mais a linha; aviso mostra o trecho (v0.248.0)
- [v0.247.0](#v24700) — 2026-12-03 — Aviso de chassi repetido só na hora do play (v0.247.0)
- [v0.246.0](#v24600) — 2026-12-03 — Adição mais recente certa, chassi repetido avisa, Copiar como texto, estado V/P/X bem visível (v0.246.0)
- [v0.245.0](#v24500) — 2026-12-03 — Botão Voltar ao último orçamento; Revisões: Adicionar à lista não "some" mais (v0.245.0)
<!-- INDICE-VERSOES-FIM -->

<a id="v26500"></a>
## 2026-12-31 — A ponte alcança o que ele faz à mão (v0.265.0)

**Pedido:** conferir o que ele ainda faz à mão e pôr na ponte (lista aprovada inteira, com o excluir).
**Feito:** `src/utils/pontePedidos.ts` (foto e pedidos saíram do `ponte.ts`): aprovação por item, nome, chassi, cor, data prevista, cliente
novo, última pesquisa, Notas, Dados e excluir com cópia (`ponte_lixeira_v1`). O que fala de senha vai oculto na foto.
**Validação:** `tests/ponte_pedidos.test.tsx`; `scripts/prova-ponte.mjs` (18 provas no Chrome).
**Gotchas:** Dados, Notas e as janelas de histórico guardavam cópia na memória, e a edição seguinte apagaria o pedido do chat →
`MUDOU_POR_FORA_EVENTO`. Linha de tabela se acha pelo conteúdo lido, não pelo número (a tela reordena). Cliente posto à mão não tem
passagens: a mensagem do WhatsApp falava em "0 km".

<a id="v26400"></a>
## 2026-12-31 — Ponte com o chat do Claude (v0.264.0)

**Pedido:** perguntar no chat por contatados, lembretes e histórico com valores, tirar alguém de contatados e criar lembretes.
**Feito:** `src/utils/ponte.ts` + Configurações → Ponte com o Claude; caixa na VPS (`ponte/`), no molde da do Calis Timer. Diferenças:
o app troca sozinho enquanto está aberto (lá é manual), libera CORS (arquivo local = origem "null") e aceita um navegador por vez.
`chamadoEm` guarda o dia do contato; "Agendado…" na 1ª linha da nota separa quem agendou, sem campo novo na tela.
**Validação:** `tests/ponte.test.tsx`; `scripts/prova-ponte.mjs` (Chrome abrindo o arquivo do disco + caixa de verdade, 10 provas).
**Gotchas:** os históricos engolem erro de gravação (memória cheia): a ponte relê antes de responder "feito". Lembrete rápido usava a
hora em ms como id: dois pedidos no mesmo instante se confundiam; a ponte passa id próprio.

<a id="v26301"></a>
## 2026-12-30 — Contatado conclui o lembrete de Revisão (v0.263.1)

**Causa:** marcar a caixinha OK só gravava `chamado`; o lembrete seguia no alto, no sino e no calendário.
**Feito:** `atualizarChamadoRevisao` tira o `lembreteEm` e o guarda em `lembreteGuardado` (desmarcar devolve) e avisa as telas.
`limparLembretesDeContatados` roda uma vez na abertura: conclui os vencidos já contatados cuja data é a da previsão.
**Validação:** `tests/revisoes_contatado_lembrete.test.tsx` (falhava antes) e a suíte inteira.
**Ajuste (v0.263.2):** o clique na caixinha do alto também concluía; em Revisão agora só leva ao cliente. Orçamento e flyer seguem concluindo.
**Gotcha:** não filtrar lembrete por `chamado`: recolar o chassi mantém `chamado`, e o lembrete da próxima revisão sumiria calado.

<a id="v26300"></a>
## 2026-12-29 — Prospectar no HSV em um clique (v0.263.0, extensão 0.2.0)

**Causa:** NBS → copiar chassi → HSV → copiar passagens → Revisões → voltar ao NBS pelo nome e telefone → salvar → WhatsApp.
**Feito:** `hsv.js` põe o botão no HSV; `prospeccao.ts` calcula, acha o contato pelo chassi (Previsões, depois orçamentos), salva e
responde; o usuário não sai do HSV. A conversa abre pela página do HSV (https), onde o Chrome oferece "sempre permitir". Vencida não
deixa lembrete atrasado e guarda `mensagemEm`, que avisa antes de repetir. O ícone da extensão tira a foto original do NBS
(`activeTab`: o endereço do NBS não entra no repositório, que é público).
**Validação:** `tests/prospeccao.test.tsx` e `prova-extensao.mjs` (8 provas). Falta conferir no HSV e no NBS de verdade.
**Ajuste 30/12 (extensão 0.2.1):** funcionou no HSV de verdade, mas o usuário achou o botão grande e não viu resposta ao salvar. Botão
virou "+" de 40px; caixinha verde "Salvo na Lista de Previsões" e ✓ no botão; "Salvando…" durante a espera; o HSV redesenhar o mesmo
veículo não fecha mais a caixinha (causa provável, não confirmada no HSV real). O app não mudou.
**Extensão 0.2.2 (30/12):** confirmação vista por ele no HSV real; botão de 32px com o sinal desenhado (centrado), janelas menores e com ×,
a verde some em 3 s e fica o ✓ (com o botão do WhatsApp ou um "confira", espera ele fechar). Na prova, a pergunta "Abrir o WhatsApp?" sem
resposta segura os cliques da aba: usar aba nova.
**Gotcha:** o NBS é tela remota (imagem). Tesseract errou chassi e telefone no print; as letras são de fonte fixa, dá para comparar.

<a id="v26200"></a>
## 2026-12-29 — Lembrete de Revisão com WhatsApp e mensagem pronta (v0.262.0)

**Causa:** o usuário escrevia à mão a mensagem de prospecção de cada cliente que aparecia nos lembretes.
**Feito:** botão do WhatsApp na caixinha (só origem Revisão), igual ao relógio; `mensagemRevisao.ts` monta o texto com o modelo e o
km alvo da previsão (ou 1 ano da última revisão, quando é "pelo limite"); `telefone.ts` aceita `texto`. Sem telefone o botão fica apagado e o clique explica; editar nome ou telefone na
lista avisa a caixinha na hora (`avisarLembretesMudaram`).
**Validação:** `tests/mensagem_revisao.test.tsx`; Chrome nos 2 temas: mesmo tamanho e cor do relógio; link `whatsapp://` do Windows
com o texto inteiro. Falta o usuário confirmar no WhatsApp dele.

<a id="v26101"></a>
## 2026-12-29 — Átria: sem alarme falso e sem aviso da revisão (v0.261.1)

**Causa:** a conferência usava "total geral − orçamento inicial" do PDF, e o inicial vem errado do NBS: num PDF real deu total
negativo e o orçamento certo não foi gerado. O aviso "Falta a revisão aprovada" sobrava, porque o cursor já cai no campo.
**Feito:** saíram as duas coisas. A conferência agora é de estrutura: toda linha de total impressa tem de pertencer a um serviço
lido, e nenhum serviço pode ficar sem total. Aviso só para serviço que faltou, telefone de outro cliente ou PDF ilegível.
**Validação:** 4 PDFs reais (locais) sem problema; testes novos dos dois lados; `prova-extensao.mjs` com total menor que a revisão.

<a id="v26100"></a>
## 2026-12-29 — Orçamento direto do Átria, em 5 etapas (v0.261.0)

**Causa:** o caminho Átria → PDF → Claude Chat → app → WhatsApp tinha etapas demais; o usuário pediu no máximo 5, sem crédito
pago de IA. O vídeo dele mostrou que o Claude só copiava título + "Total do Serviço" e padronizava nomes.
**Feito:** `extensao/` (Chrome, sem compactação) põe "Gerar orçamento" na ficha, baixa o PDF e entrega por `postMessage`;
`atria.ts` lê e confere com o total impresso; `regrasNomes.ts` = regras do projeto "Orçamentos" do Claude (retífica soma no eixo);
problema na conta ou telefone diferente = preenche e não gera. Revisão aprovada sempre à mão (o Átria não traz o valor certo
do NBS): cursor já no campo, aviso clicável, Enter refaz. "Enviar no WhatsApp" copia a imagem e abre a conversa. Tire Flyer:
tabela larga e flyer a 0,7; Orçamentos: coluna de até 720px e topo sem o nome.
**Validação:** 4 PDFs reais (locais) fecham no centavo; `scripts/prova-extensao.mjs` num Chrome de verdade; usuário confirmou no
Átria real; PNG do orçamento e do flyer idênticos aos da v0.260.0; impressão em 1 página.
**Gotchas:** a 1ª extensão recusou o endereço do botão do Átria (só aceitava https) → aceitar http e, na dúvida, apertar o botão
dele e pegar o pedido por `webRequest` (`tabs.onUpdated` não mostra o endereço do PDF).

<a id="v26000"></a>
## 2026-12-23 — Menu na lateral, só Duna e Noite, flyer só Vitrine (v0.260.0)

**Causa:** o usuário pediu layout novo do app (lugares dos botões, mais intuitivo, cores legíveis no claro) e escolheu a ideia 2
de 8 mockups (`/root/backups/mockups_orcamentos_2026-12-23/`), com só dois temas.
**Feito:** menu lateral no `App.tsx`; aba Orçamentos em 2 colunas (montar | enviar) sem zoom; SISTEMA virou o lado "PDF do
sistema" do cartão Itens; botões com nome (`.bt`); prévia rola por dentro com os botões fixos embaixo; mesma ordem no Tire
Flyer, mais Copiar imagem; lembretes em faixa no alto; temas Azul, Meia-noite, Cobre, Dark e Colheita removidos; Noite novo;
letra miúda de 8px → ~10px nas outras abas. Flyer: ficou só a Vitrine da loja (os outros 6 layouts e o seletor saíram; a
chave `flyer_layout_v1` não é mais lida nem gravada).
**Validação:** PNG do orçamento e do flyer idênticos pixel a pixel aos da v0.259.1 nos 2 temas; impressão em 1 página; sem
rolagem horizontal em 1280, 1366 e 1920.
**Gotchas:** a impressão saiu com folha em branco (`min-height` da mesa da prévia) e margem preta no Noite (`color-scheme`): só
o `Page.printToPDF` mostrou. Os lembretes flutuantes cobriam os botões de enviar.

<a id="v25901"></a>
## 2026-12-21 — Duna claro: amarelo ilegível nas Revisões (v0.259.1)

**Causa:** `text-amber-400` (veículo na lista de previsões) e `text-amber-200` sobre `bg-amber-500/15` (aviso "Este chassi já está na lista"; também o `text-amber-300` das linhas ignoradas) são cores literais claras: no fundo bege do Duna quase somem.
**Feito:** ganchos `data-veiculo-previsao` e `data-aviso-ambar` (+ o `data-chassi-repetido` que já existia) em `RevisoesApp.tsx`; regras só do Duna em `index.css` (veículo `#7A4F00`, avisos `#5C3B00`, fundo do aviso `#F6E3B4`, borda `#B7791F`). Outros temas intactos. Trava em `tests/temas_ganchos.test.tsx`.
**Validação:** typecheck, lint, suíte inteira (636 verdes, 1 pulado) e build autocontido. Cor não conferida em tela real (headless sem o Duna aberto): o usuário confere no Chrome.

<a id="v25900"></a>
## 2026-12-15 — Temas Latte e Verde WhatsApp removidos (v0.259.0)

**Causa:** pedido do usuário ("Temas Latte e Verde whatsapp pode excluir"), depois de Creme, Papel e Grafite.
**Feito:** `latte` e `whatsapp` saíram de `Tema`, `TEMAS_VALIDOS`, `OPCOES`, `App.tsx` (cores da aba ativa/normal só para
Duna e Colheita) e do CSS (definições, chapado, campos/histórico/relatório do Latte, menu-dados, células sem negrito).
Quem tinha um deles salvo cai no **Azul** pela validação. Sobram 6 temas: azul, dark, meianoite, cobre, duna, colheita.
Testes: o de troca de temas usa Dark e Duna; o de removidos cobre creme/papel/grafite/latte/whatsapp.
**Validação:** typecheck, lint, suíte inteira (635 verdes, 1 pulado) e build autocontido.

<a id="v25800"></a>
## 2026-12-14 — Dados: células sem negrito em Cobre, Dark e WhatsApp (v0.258.0)

**Causa:** pedido do usuário (print no Grafite & Cobre): conteúdo das células da aba Dados sem negrito, só os títulos das colunas.
**Feito:** uma regra no `index.css` com `:is([data-tema='cobre'], [data-tema='dark'], [data-tema='whatsapp']) tbody td
:is(input[type='text'], [data-grifo])` → `font-weight: 400` (campo e grifo da busca juntos, como no Azul/Meia-noite/Colheita);
trava em `tests/temas_css.test.ts`. Latte e Duna seguem com negrito (não foram pedidos).
**Validação:** typecheck, lint, suíte inteira (637 verdes, 1 pulado) e build autocontido.

<a id="v25700"></a>
## 2026-12-12 — Revisões: a data do campo não filtra; busca em toda a aba (v0.257.0)

**Causa:** relato do usuário: "Contatados (32)" com 3 linhas na tela e cliente chamado no WhatsApp não achado na busca. A data ao
lado da lupa (DATA INICIAL = 10/12/2026) filtrava a lista e a busca só olhava o que ela deixava passar; o contador da sub-aba
contava todas. Depois o usuário esclareceu: a data é só a anotação da última pesquisa dele no sistema da empresa, **não** filtro.
**Feito:** `RevisoesApp.tsx` sem `filtrarPorPeriodo`: a lista mostra tudo da sub-aba; a busca procura em toda a aba e a mensagem
de vazio diz se o nome está na outra (`achadosNaOutraAba`); campo renomeado `aria-label` "Data da última pesquisa" (dica: só
anotação); saíram o aviso "fora da DATA INICIAL" e "Nenhuma previsão a partir de…". Reproduzido ANTES com teste que falhava
(`tests/revisoes_busca_data.test.tsx`); 5 testes antigos que supunham o filtro foram reescritos.
**Validação:** typecheck, lint, suíte inteira (636 verdes, 1 pulado) e build autocontido.

<a id="v25600"></a>
## 2026-12-11 — Temas Papel e Grafite removidos (v0.256.0)

**Causa:** pedido do usuário ("Tema grafite pode remover. Tema papel pode remover.") logo depois do Creme.
**Feito:** `papel` e `grafite` saíram de `Tema`, `TEMAS_VALIDOS`, `OPCOES`, `App.tsx` e do CSS (blocos, histórico/relatório,
chapado, menu-dados). A regra `thead th` do Meia-noite dividia seletor com o Grafite → ficou própria. Quem tinha
`creme`/`papel`/`grafite` salvo cai no **Azul** (validação de `TEMAS_VALIDOS`; o `LEGADO` do `creme→papel` saiu).
**Validação:** typecheck, lint, suíte inteira (633 verdes, 1 pulado) e build autocontido.

<a id="v25500"></a>
## 2026-12-11 — Duna claro em azul-marinho; tema Creme removido (v0.255.0)

**Causa:** prints do usuário no Duna Claro: nome do cliente (`text-white`) e letra da faixa APROVADO (`text-green-300`) sumiam no
bege; pediu os botões "+" do CLAUDE, os do topo ao lado da versão e as setas/"Hoje"/dias do Calendário no azul-marinho do
play (`#1B2033`); e a remoção do tema Creme.
**Feito:** CSS só do Duna no `index.css`: `input.bg-transparent.text-white` → marinho; `[data-aprovacao=…]` com letra escura
(verde/âmbar/vermelho); `[data-botao-escuro]:is([data-calendario] *, header *, .bg-violet-600)` → `#1B2033`, letra `#F6F1E7`,
hover `#2A3350` (o aberto — `bg-blue-600`/âmbar — e os botões bege do CLAUDE ficam como estavam); gancho novo
`data-dia-calendario` nas células dos dias (fundo marinho, número claro, "hoje" em bege). Creme: saiu de `Tema`,
`TEMAS_VALIDOS`, `OPCOES`, `App.tsx` e de todo o CSS; quem tinha `creme` salvo vai para **Papel** (`LEGADO`).
**Validação:** typecheck, lint, suíte inteira (635 verdes, 1 pulado) e build autocontido.

<a id="v25400"></a>
## 2026-12-10 — Colheita: botões pretos, tabelas de Dados sem negrito, Calendário escuro; COPIAR PNEUS recolhível (v0.254.0)

**Causa:** pedidos do usuário depois de usar o Colheita (v0.253.0): (1) células das tabelas da aba Dados sem negrito;
(2) setas e "Hoje" do Calendário com a cor escura do tema (= fundo do MENU DADOS); (3) campos do CLAUDE sem negrito →
"negrito bem discreto" → "prefiro mais grosso como estava antes" (ficou o 900 original); (4) botões do cabeçalho do CLAUDE
"dois meio iguais e os outros sem cor" (2 roxos + 3 bege) e os do topo, ao lado da versão, "pretos, daquela cor mais escura
do tema"; (5) COPIAR PNEUS com "um botão para minimizar, como uma seta".
**Feito:** CSS só do Colheita no `index.css`, por ganchos `data-*`: `[data-dados-tabela] tbody :is(input[type='text'],
[data-grifo])` com peso 400 (campo e grifo da busca juntos; títulos das colunas seguem 900); `data-botao-escuro`
(Calendário, cadeado/sino/notas/engrenagem e os 5 do CLAUDE; substitui o `data-cal-nav`) com
`:is(.bg-slate-800, .bg-violet-600)` → `#1D1E1C` e ícone creme `#FFF8F1`, hover `#3A3B38`, foco laranja — o aberto
(laranja/dourado) e o vermelho da borracha (`.hover\:bg-red-600:hover`) continuam. `BotaoHistorico` e `ClearButton`
ganharam a prop opcional `escuro` (o Histórico do SISTEMA não muda). COPIAR PNEUS: `NeonCard` recolhível controlado +
`src/tire/utils/copiarPneus.ts` (`flyer_copiar_recolhido_v1`, no `CHAVES_BACKUP`); recolhido, o copiar fica no cabeçalho
(copia do estado, não do `<pre>`).
**Validação:** `tests/temas_ganchos.test.tsx` (2: regras no CSS, os 12 botões marcados, só 1 Histórico escuro, gancho da
tabela) e `tests/copiar_pneus_recolher.test.tsx` (2: recolhe/mostra, lembra ao reabrir, padrão aberto, no backup); suíte
inteira verde na 1ª rodada (número no §7 do AGENTS). Chrome headless, dados fictícios: os 12 botões `rgb(29,30,28)` com
letra `rgb(255,248,241)`, engrenagem aberta laranja, notas abertas douradas, Histórico do SISTEMA bege; células de Dados
400 e títulos 900; saídas iguais (234 elementos, hash `462dd2fc`).
**Arquivo:** v0.244 movida para `docs/aprendizados/v0.242-v0.244.md` (regra das ~10 entradas).
**Gotchas:** a Inter embutida só tem 400/700/900 — o "negrito discreto" (600) precisou de `@font-face` com nome próprio
para não mudar todo `font-semibold`, inclusive nas saídas (revertido a pedido; regra no AGENTS §2). O recolher do COPIAR
PNEUS tem chave própria: a `orcamento_colapsados_v1` é regravada inteira pela aba Orçamentos e uma aba apagaria a escolha
da outra.

<a id="v25300"></a>
## 2026-12-10 — Tema Colheita (claro), estilo Getharvest: creme, cartões brancos e um laranja (v0.253.0)

**Causa:** pedido do usuário: tema novo a partir do estilo "Getharvest" do catálogo Refero Styles (fundo creme em vez de
branco, cartões brancos "flutuando", laranja só de destaque, títulos serifados e texto sem serifa), para ver se ficava
parecido com o Duna. A prévia com fotos Duna × Colheita foi aprovada ("Sim. Execute.").
**Feito:** slug `colheita` em `tema.ts` (`TEMAS_VALIDOS` passou a ser exportado), `OPCOES` em `ConfiguracoesTema.tsx`,
`claro` e cores das abas no `App.tsx`; bloco `[data-tema='colheita']` no `index.css` com as 27 variáveis — creme `#FFF8F1`,
painel e campo `#FFFFFF`, acento `#FA5D00` (texto laranja `#C24A00`, que lê no creme), âmbar = dourado `#FAA600` (lembretes e
Pneus), Fraunces + Inter. Cartão (`[data-neon-box]`) branco com sombra pergaminho + brilho dourado; o brilho neon some; traço
da aba ativa laranja; campos com borda `#C0BBB6` e foco laranja. As cores literais claras que sumiam no branco (nome
`text-white` e veículo `text-amber-400` na lista da Revisões, avisos âmbar, vermelho/verde de erro e confirmação, chip
"Parcial") ganham versão escura só no Colheita, sempre com `:not(#printable-quote *, [data-saida='flyer'] *)`.
**Validação:** trava nova `tests/temas_css.test.ts` (14: todo tema define todas as `--tema-*`, o reset das saídas cobre
todas, as regras globais do Colheita excluem as saídas) + troca de tema no `app_smoke`; suíte inteira verde (número no §7
do AGENTS). Chrome headless: os 234 elementos do `#printable-quote` saem com o mesmo estilo do Duna (o único ≠ do Azul é o
"+" de `data-ui`, que não vai para o PNG — igual no Duna) e o flyer é idêntico nos 3 temas; o `dist` final bate pixel a
pixel com a prévia (Revisões).
**Gotchas:** com acento = âmbar, o Calendário pintava Orçamento e Pneus do mesmo laranja → âmbar dourado. No Duna (e nos
outros claros) o nome da lista da Revisões já some e os amarelos ficam fracos — pendência aberta, sem mexer sem o OK do
usuário. As fontes da Harvest são pagas: ficaram a Fraunces e a Inter, já embutidas.

<a id="v25200"></a>
## 2026-12-09 — Atalhos, Copiar imagem, Desfazer do Gerar de novo, PNG editado → lista, lembrete em 1 clique, itens frequentes (v0.252.0)

**Causa:** funções sugeridas na revisão e aprovadas pelo usuário ("pode fazer todas as recomendações"): atalhos de teclado;
copiar o PNG para colar no WhatsApp Web; rede de segurança no Gerar de novo (que sobrescreve desde a v0.250); edição feita
direto no PNG que se perdia ao regerar; lembrete sem digitar data; itens que se repetem. Na revisão do código apareceram 2
falhas antigas: (a) `lerUltimoOrcamento` gravava a prévia e **nunca a lia** (desde a v0.208) — ao reabrir o app, linha
excluída sumia e o "Voltar à versão original" apontava para a versão editada; (b) ao reabrir, o vínculo com o registro do
documento se perdia — o próximo Gerar **duplicava** em vez de sobrescrever, e o "+" apertado antes de fechar era esquecido.
**Feito:** (1) Atalhos — `OrcamentosApp` ganha a prop `ativa` (aba Orçamentos e sem cadeado): Ctrl+Enter gera,
Ctrl+Shift+Enter salva como novo, Alt+N = "+" (virou a função `novoOrcamento`), Alt+V volta ao último, Alt+H abre/fecha o
histórico; no documento (`QuoteTable`, prop `atalhos`): Ctrl+S baixa, Alt+C copia a imagem, Alt+T copia o texto, Alt+W
WhatsApp; Esc fecha os históricos (`HistoricoBase`: num campo, o 1º Esc só sai dele; com outra janela por cima, não fecha).
`src/utils/atalhos.ts`: `janelaAberta` (qualquer `.fixed.inset-0` fora de aba escondida = atalhos quietos) e `soAlt` (AltGr =
Ctrl+Alt fica de fora); `e.code`, sem `e.repeat`; o handler mora numa ref atualizada a cada render (ouvinte ligado 1 vez).
(2) Copiar imagem — 9º botão (`Images`, teal): `navigator.clipboard.write([new ClipboardItem({'image/png': promessa})])`
com a PROMESSA do `exportarPng` (o navegador mantém a permissão do clique enquanto a imagem é gerada) + `dataUrlParaBlob`;
sem `ClipboardItem` → alerta "use Baixar imagem". Fileira `p-4 gap-3` → `p-[14px] gap-2`. (3) Gerar de novo que sobrescreve
mostra 10 s "Orçamento de X atualizado · Desfazer · Salvar como novo": Desfazer = `restaurarRegistroHistorico(reg, índice)` +
tela de antes (documento, prévia, marcação, voto, desconto calculado, vínculo e textos), campos ficam como estão; Salvar como
novo = o anterior volta e o estado atual do registro (`conteudoSemMarcacoes`) vira outro, com a data de agora; Nº de outro
registro sai da cópia (Nº = chave única). Ctrl+Shift+Enter faz o mesmo direto (`forcarNovo`). (4) PNG editado —
`previasIguais` (itens que valem, descrição normalizada, centavos + revisão): aviso âmbar sob a lista com "Trazer as mudanças
do PNG para a lista" (`itensParaLista` + revisão no campo; confirma se a lista tem mudança não gerada); Gerar que sobrescreveria
pergunta antes, só se o PNG difere da 1ª versão E do que a lista vai gerar. (5) Lembrete em 1 clique no `EditorLembrete`
(compartilhado: vale nos 3 históricos) — `lembreteRapido(dias)`. (6) Itens frequentes — `src/utils/frequentes.ts` (itens em
2+ orçamentos, preço do mais recente, calcula ao abrir o `<details>`); o clique acrescenta `DESC ⇥ R$ VALOR` no fim.
(7) Falhas antigas: `lerUltimoOrcamento` devolve `previa` e `novoPendente`; ao montar, o registro do último documento é
religado (`baseDoRegistro`); `idNovo` evita 2 registros com o mesmo id no mesmo milissegundo.
**Medidas (Chrome headless, 1280 com barra, 1366 e 1920):** 9 botões de 52 px numa linha só, 532 px usados de 539 (antes:
8 de 56 px, os mesmos 532); sem rolagem horizontal.
**Validação:** suíte inteira verde (número no §7 do AGENTS). Novos: `novidades_v252_logica` (9), `novidades_v252` (12, tela:
atalhos, AltGr, Esc, Desfazer, Salvar como novo, PNG editado, reabrir sem duplicar, "+" pendente, lembrete, frequentes) e
`copiar_imagem` (2, com `exportarPng` e área de transferência simulados).
**Gotchas:** a leitura da lista põe a descrição em MAIÚSCULAS (frequentes e "Trazer" saem assim); no jsdom `window.confirm`
não existe e conta como Cancelar — teste que regera com o PNG editado precisa do `vi.spyOn(window, 'confirm')`; dois avisos no
mesmo lugar (`bottom-6`): apagar linha fecha o Desfazer do Gerar. A cópia de imagem não é testável no headless (só no Chrome
do usuário).

<a id="v25100"></a>
## 2026-12-09 — Dinheiro com ponto de milhar, total/desconto na lista, data nova ao regerar, histórico de 500 (v0.251.0)

**Causa:** revisão pedida pelo usuário ("releia e veja melhorias"; "pode fazer todas as recomendações"), com cada caso
confirmado em teste na v0.250: (1) `parseBrazilianNumber` lia "1.600" como 1,60 (ponto sem vírgula = decimal) e
"R$ 1.766,23" colado num campo virava 0; (2) na lista do CLAUDE, "Valor total"/"Soma" entravam como item (total dobrado),
"Desconto -R$ 50" somava 50 a MAIS ou sumia em silêncio, e sobras iam ao PNG ("1. FILTRO", "- FILTRO", "FILTRO:",
"3 ALINHAMENTO" depois de apagar a linha 2); (3) regerar um orçamento reaberto mantinha a data de criação: o PNG podia sair
com a validade de 10 dias já vencida (regressão minha da v0.249/v0.250); (4) o histórico de 100 cortava o mais antigo em
silêncio (com lembrete e tudo) e engolia a falha de memória cheia; (5) desconto apagado = "NaN" no GERAR.
**Feito:** (1) `parseBrazilianNumber` tira "R$"/espaços, entende "1,799.75" e lê milhar com ponto só no padrão
`1.600`/`12.345.678` ("45.90", "1.5", "0.500" seguem decimais) + teste-guarda `tests/contrato_dinheiro.test.ts`.
(2) `parseListaItens`: total/soma ignorados e listados em âmbar com o trecho (`ignoradasLinhas`); DESCONTO com número ou
valor negativo = linha com problema (confirmação do Gerar); `limparDescricao` (R$ solto, "1.Filtro", marcadores,
separadores); `ehListaNumerada` (começa em 1 com saltos ≤ 3, ou em 2–3 contínua). (3) `atualizadoEm`: conteúdo novo = data
de agora e o registro sobe ao topo; só identificação mantém; reabrir e o caminho do chassi usam `atualizadoEm ?? criadoEm`;
`adicionarAoHistorico(…, dataDocumento)` e o manual vazio preenchido gravam a data do PNG; cartão "· atualizado dd/mm".
(4) `src/utils/limiteHistorico.ts`: orçamentos e Tire Flyer guardam 500; lembrete/aprovação/cor só saem acima de 800;
eventos `historico-cortado`/`historico-falhou` → `AvisosArmazenamento` (montado no App). (5) `descontoValido` (vazio = 0%);
registro antigo com `null` não conta como mudança. Também: skill `reproduzir-relato` + `tests/diagnostico_lista.test.ts`.
**Validação:** suíte inteira verde (número no §7 do AGENTS). Novos: `contrato_dinheiro` (29), `historico_limite` (8),
`avisos_armazenamento` (2) e casos em `lista_itens`, `lista_aviso_linha`, `gerar_atualiza_no_lugar`, `historico`. O
diagnóstico da mesma lista fictícia na v0.250.0 × v0.251.0 confirmou: 1,60 → 1.600,00; "VALOR TOTAL" item → ignorada;
"- PALHETA:" → "PALHETA".
**Gotchas:** "Filtro / 2 Palhetas" ainda perde o 2 (coincide com a posição da linha, regra antiga); linha que começa com
"Total" é total mesmo se for marca ("Total Quartz"), mas agora aparece em âmbar; `npm run typecheck | tail` escondeu
erros (ver o código de saída); teste com `node:fs` pede `// @ts-ignore` + `declare const process`.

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
