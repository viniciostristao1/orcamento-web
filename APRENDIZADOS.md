# Aprendizados — Gerador de Orçamentos

Diário técnico **recente**: cada entrega anexa aqui **Causa / Feito / Validação / Gotchas**. Topo = mais recente.

**Como ler (agente novo):** leia só as **5 primeiras entradas** abaixo. O que vale sempre (armadilhas, medidas, regras) está
resumido no [`AGENTS.md`](AGENTS.md) §2 — não precisa ler o diário todo.

**Enxugar (regra):** este arquivo guarda **no máximo ~10 entradas** (≤ 700 linhas; o `tests/docs_padrao.test.ts` avisa).
Ao anexar a entrada nova e passar disso, **mova as mais antigas** (texto e `<a id>` intactos + a linha do índice) para o
arquivo da faixa em [`docs/aprendizados/`](docs/aprendizados/) — topo do arquivo = mais recente. Não apague entrada.
**Regra de lição aplicada:** ao escrever a entrada (não só ao arquivar), a armadilha vira 1 linha curta no `AGENTS.md` §2.

**Histórico (só consulta, enxugado em 2026-12-02 e 2026-12-09):**
[`v0.245–v0.258`](docs/aprendizados/v0.245-v0.258.md) · [`v0.242–v0.244`](docs/aprendizados/v0.242-v0.244.md) · [`v0.239–v0.241`](docs/aprendizados/v0.239-v0.241.md) · [`v0.236–v0.238`](docs/aprendizados/v0.236-v0.238.md) · [`v0.200–v0.235`](docs/aprendizados/v0.200-v0.235.md) · [`v0.100–v0.199`](docs/aprendizados/v0.100-v0.199.md) · [`v0.0–v0.99`](docs/aprendizados/v0.000-v0.099.md)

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

- [docs-2027-01-01](#docs-2027-01-01) — 2027-01-01 — Revisão da documentação, com prova num clone limpo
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
<!-- INDICE-VERSOES-FIM -->

<a id="docs-2027-01-01"></a>
## 2027-01-01 — Revisão da documentação, com prova num clone limpo

**Pedido:** atualizar tudo e ver se outra IA conseguiria entender e modificar o projeto.
**Causa:** os documentos ainda diziam "sem servidor e sem internet" (há a ponte), 7 layouts de flyer e 639 testes; 14 decisões vencidas pelo
menu na lateral e pelos dois temas apareciam como atuais; chaves e pastas novas fora do mapa; §7 repetia o histórico inteiro.
**Feito:** `AGENTS.md` §8.4 (o que mudar → arquivo → teste), §7 curto, mapa e chaves completos; decisões vencidas em "Revogadas"; "Deu
problema" e instalação do zero no manual da ponte; publicar com `git add` por nome e com o zip da extensão; v0.245–v0.258 arquivadas.
**Validação:** clone limpo do GitHub + `npm ci` → tipos, lint e build certos, e `dist/index.html` idêntico ao publicado. `tests/docs_padrao.test.ts`
agora reprova chave do localStorage fora do AGENTS, teste inexistente no §8.4, versão velha no §7 e link quebrado em todos os documentos vivos.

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
