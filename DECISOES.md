# DECISÕES do usuário que continuam valendo

> Uma linha por decisão, com a versão de origem. Detalhes e motivo: buscar a versão no
> [`APRENDIZADOS.md`](APRENDIZADOS.md) (ou em `docs/AGENTS-legado-v0.204.md`, §7).
> Quando uma decisão for revertida, **mover a linha para "Revogadas"** (no fim, sem apagar), com a versão que a
> revogou, e deixar na seção certa só o que vale hoje.

## Produto
- Lógica **pura e determinística** — sem IA, sem servidor, sem login, sem nuvem (v0.1). **Exceção pedida pelo dono em 31/12/2026 (v0.264):** a ponte com o chat do Claude, para perguntar por contatados, lembretes e histórico com valores e pedir mudanças; desligada até ele colar o código.
- **Contatado não é agendado** (31/12/2026): quem foi contatado e não agendou ele quer chamar de novo. A lista de contatados sai no chat, a pedido.
- **O que a ponte faz e o que fica só no app** (31/12/2026, v0.265): pelo chat, tudo o que ele marca ou anota, e excluir um por vez, com nome confirmado e cópia para desfazer. Só no app: gerar orçamento e flyer, preço e desconto, enviar WhatsApp, tema, senha, backup e "limpar tudo".
- Uso **local**: um `.html` único aberto no Chrome do PC, funcionando offline (v0.1).
- Saída para o cliente = **PNG** (é o que vai no WhatsApp); PDF/Excel não são necessários (v0.2).
- **Layout de saída do AI Studio é contrato** — tabela/resumo não mudam sem pedido (v0.2).
- Entrega pelo **Release do GitHub** com link fixo `latest/download/Orcamento.html` (v0.2).

## Orçamento
- Dados do cliente (placa, nome, chassi, telefone) ficam **só no histórico**, nunca no PNG (v0.2.3 → v0.223 tirou a última linha "Cliente:").
- Item desmarcado **aparece riscado** no PNG e entra em "Itens Não Aprovados" (v0.3.0).
- **Desconto em Peças (%) mora no RESUMO LÍQUIDO** (na linha de Peças na Revisão), não mais no CLAUDE. DESC. e VALOR LÍQUIDO só são calculados/mostrados ao clicar no play abaixo dos cartões ("—" antes; esmaecidos + "recalcular" se algo mudar depois); TOTAL PEÇAS/SERVIÇOS ao vivo; fórmula, rascunho/histórico/backup e padrão 5% iguais; o play grava o % no registro da tela; PNG bruto (v0.240, 01/12/2026).
- Desconto padrão **5%** em peças e **6x** de parcelas; **versão nova do app sempre abre em 6x** (o rascunho guarda a versão; v0.232, 01/12/2026); só o botão "Novo orçamento manual" restaura o padrão (v0.88; as borrachas e o "+" do CLAUDE limpam campos e mantêm desconto/parcelas, v0.228).
- **No máximo 5 etapas do Átria ao cliente** (29/12/2026): Átria → "Gerar orçamento" na ficha (extensão) → conferir → "Enviar no WhatsApp" → Ctrl+V e Enter. Imprimir continua com um clique. Sem crédito pago de IA: os nomes seguem as regras do projeto "Orçamentos" do Claude, copiadas em `src/sistema/regrasNomes.ts`; o Claude Chat fica para os casos estranhos.
- **Revisão aprovada do orçamento do Átria é sempre digitada** (o Átria não traz o valor certo do NBS): cursor já cai no campo, **sem aviso na tela**, e Enter refaz o documento (29/12/2026).
- Serviço do PDF que não deu para ler, ou telefone da ficha diferente do PDF: preenche e **não gera sozinho**. O total geral do PDF não serve para conferir, porque leva a revisão errada do NBS (29/12/2026).
- Botão WhatsApp da aba Orçamentos **copia a imagem e abre a conversa** (29/12/2026); nos históricos e no flyer abre **só a conversa** (`wa.me`, sem texto pronto) (v0.78); texto pronto só na caixinha do lembrete de Revisão.
- Cor do cliente: verde = quer fazer; vermelho = só pesquisou; marcada depois, no histórico (v0.79).
- V / P / X de aprovação salvam no histórico sem mudar a data do registro (v0.105–v0.111); desde a v0.231 marcam **o registro que está na tela** (conteúdo congelado da geração; contato só preenche o que estava vazio), nunca criam cópia.
- PDF/print do sistema sempre passa por **revisão** antes de virar orçamento (v0.84).
- Nº do orçamento é chave única no histórico (v0.207).
- **Nome do cliente** tem campo no card CLAUDE (antes do WhatsApp) e aparece no histórico no lugar de "(sem nome)"; não sai no PNG (v0.242, 03/12/2026).
- **Nome do cliente editável no histórico** (clicar em "(sem nome)" ou no nome; não muda a data) (v0.243, 03/12/2026).
- **Botão "Voltar ao último orçamento"** (ícone voltar) no card CLAUDE: reabre o mais recente do histórico (v0.245, 03/12/2026).
- **Botão "+" do CLAUDE = orçamento NOVO**: limpa lista, revisão (aprovada+peças), ajuste, nome, WhatsApp, placa, chassi, Nº e data; desconto e parcelas ficam. (Antes o nome/Nº/chassi ficavam e um Nº igual sobrescrevia o orçamento anterior no histórico.) (05/12/2026)
- **Gerar de novo SEMPRE atualiza** o orçamento aberto no lugar, qualquer ajuste (inclusive trocar nome/telefone), sem duplicar; a versão antiga não fica guardada. Aprovação V/P/X é limpa se a lista/valores mudaram. Registro novo só com o "+" ou PDF/print novo anexado (06/12/2026). Conteúdo novo = **versão nova com a data de agora** no documento (a validade de 10 dias conta dela) e o registro sobe ao topo; só nome/telefone/placa mantém a data (v0.251, 09/12/2026).
- **Lista do CLAUDE:** linha de total ("Total", "Valor total", "Soma"…) é ignorada e aparece em âmbar com o trecho; desconto ou valor negativo colado na lista vira aviso — desconto só pelo campo **Desconto em Peças** ou pelo **AJUSTE**; "1.600" = mil e seiscentos (ponto = milhar) (v0.251, 09/12/2026).
- **Históricos de orçamentos e do Tire Flyer guardam 500**; acima disso saem os mais antigos SEM lembrete, aprovação ou cor (esses só acima de 800), com aviso na tela; memória do navegador cheia também avisa (v0.251, 09/12/2026).
- **Depois de "Gerar de novo" sobrescrever, 10 s de "Desfazer" ou "Salvar como novo"**; PNG editado pergunta antes de regerar e tem o botão "Trazer as mudanças do PNG para a lista"; fechar e reabrir o app e gerar de novo sobrescreve, sem duplicar (v0.252, 09/12/2026).
- **Atalhos de teclado** (Ctrl+Enter gera, Ctrl+Shift+Enter salva como novo, Alt+N "+", Alt+H histórico, Esc fecha, Alt+V voltar ao último, Ctrl+S baixa, Alt+C copia a imagem, Alt+T texto, Alt+W WhatsApp), **Copiar imagem** como 9º botão, **lembrete em 1 clique** (Amanhã 9h, +3, +7 dias) nos 3 históricos e **Itens frequentes** sob a lista (v0.252, 09/12/2026).
- **"Adição mais recente/antiga" (Revisões)** seguem o ÚLTIMO clique em Adicionar à lista — reatualizar o mesmo chassi sobe ao topo (v0.246, 03/12/2026).
- **Revisões: aviso de chassi repetido** antes de clicar ("já está na lista… vai ATUALIZAR") e botão "Atualizar na lista" (v0.246, 03/12/2026).
- **Aviso de chassi repetido só na hora do play (ou texto colado)** — nunca reaparece depois de adicionar (v0.247, 03/12/2026).
- **Botão "Copiar como texto"** do orçamento (itens, resumo financeiro e não aprovados; nunca dados do cliente) (v0.246, 03/12/2026).
- **Estado aprovado/parcial/não aprovado bem visível:** faixa colorida sobre a prévia + anel; etiqueta e listra no cartão do Histórico; nada disso no PNG (v0.246, 03/12/2026).
- Aba Dados: células **sem negrito** nos dois temas; só os títulos das colunas em negrito (14 e 23/12/2026).
- **Revisões: a data ao lado da lupa NÃO filtra** (11/12/2026): é só a anotação da última pesquisa do usuário no sistema da empresa; a lista mostra todas as previsões da sub-aba e a busca procura em toda a aba.
- **Revisões — Adicionar à lista**: o item adicionado/atualizado aparece na lista mesmo fora da DATA INICIAL/aba (em âmbar) e o botão diz o que aconteceu; falha de gravação avisa (v0.245, 03/12/2026).
- OXI fica **literal** nos registros novos (v0.223).
- Peças na Revisão é parte da Revisão Aprovada (margem interna: alimenta Total Peças/Desconto/Valor Líquido da tela); o PNG mostra o bruto (revisão + adicional), sem linha de peças nem desconto. Essa combinação (peças maior que a revisão) é incoerente. (v0.228; reconfirmada em 01/12/2026 — o campo único foi revogado antes de publicar)
- Card "APROVADO E DESCONTO" removido (v0.224); o **Desconto em Peças (%)** mora no RESUMO LÍQUIDO (v0.240) e **Revisão aprovada + Parcelas** no CLAUDE.
- Documento interno travado em 896px; prévia na tela em escala **0,45**, holder de 404px (v0.220; escala 0,43 → 0,45 na v0.236; v0.239 reconfirmou). `escala` (QuoteTable) e `.preview-orcamento` (index.css) mudam juntos.
- **Peças na Revisão dentro do RESUMO LÍQUIDO**, como 1º item (valores logo abaixo); digitar recalcula o resumo na hora e grava no registro da tela, sem mudar TOTAL/PNG; o WhatsApp ficou sozinho na fileira dele (v0.232, 01/12/2026).

## Interface
- **Layout "Menu na lateral"** (ideia 2 de 8, 23/12/2026): menu à esquerda com nomes, montar à esquerda, conferir e enviar à direita, botões com nome. Valem sobre as larguras e posições antigas citadas abaixo (124px, 85%, 9 botões em cima da prévia, zoom .675). A prévia segue em 404px / escala 0,45.
- **Só dois temas: Duna (claro) e Noite (escuro, marrom + laranja)** (23/12/2026: "Apenas esses 2"). Os outros saíram; escolhas antigas abrem no parecido.
- **Aba Orçamentos:** topo sem o nome do cliente (Nº, placa e data ficam) e coluna de montar com no máximo **720px**, conjunto no meio (29/12/2026). **Tire Flyer:** DADOS DA TABELA larga o bastante para todas as colunas e flyer na tela em escala **0,7** em tela larga (0,5 abaixo de 1280); o PNG não muda (29/12/2026).
- **WhatsApp na caixinha do lembrete de Revisão** (29/12/2026): abre a conversa com a mensagem de prospecção escrita (texto dele em `src/revisoes/utils/mensagemRevisao.ts`; modelo do veículo e km alvo = último + 10.000; Bom dia/Boa tarde pela hora; da sua/do seu pelo modelo; previsão "pelo limite" fala de 1 ano da última revisão, sem km). Não conclui o lembrete, nem o clique no nome (só leva ao cliente na lista); quem conclui é a caixinha OK (Contatados), no alto, no sino e no calendário, e desmarcar devolve (30/12/2026). É a única conversa que abre com texto pronto.
- **Prospectar no HSV em um clique** (29/12/2026): vencida (data prevista até hoje, sem antecedência: "prefiro do dia certo mesmo") abre o WhatsApp com a mensagem; longe só marca o lembrete. Botão pequeno de "+", janelas pequenas com ×, confirmação verde que some em 3 s e deixa o ✓ (30/12/2026). Chassi, nome e telefone vêm do NBS, que chega ao Chrome como imagem: ler a tela dele é a próxima etapa, letra por letra, nunca por leitor de imagem comum (errou chassi e telefone no teste).
- Lembretes vencidos ficam numa **faixa no alto**, não mais em cima dos botões de enviar (23/12/2026).
- Interface a **75%** (`zoom .75` por seção; a aba Orçamentos não tem zoom desde 23/12/2026) — o usuário usava o Chrome a 75% (v0.3.0).
- **Janela dos Históricos (Orçamentos e Tire Flyer) quase da altura da tela** — `max-h calc((100vh-4rem)/0.75)` na casca `HistoricoBase` (v0.243, 03/12/2026).
- **Calendário estreito no desktop** (container 60% da largura, quadrados compactos; só na aba Calendário) (v0.230.0).
- Botões **ícone-only** com `aria-label` + `title` (v0.8.0).
- Tema vale **só para a interface**; PNG e flyer não mudam com tema (v0.5).
- Duna claro (11/12/2026): nome do cliente na lista da Revisões, letra da faixa APROVADO/PARCIAL/NÃO APROVADO e setas/"Hoje"/dias do Calendário no **azul-marinho do play** (`#1B2033`).
- Tire Flyer: **COPIAR PNEUS minimizável** pela seta no cabeçalho, em todos os temas; recolhido, o botão de copiar fica à mão; a escolha é lembrada (`flyer_copiar_recolhido_v1`, no backup) (v0.254, 10/12/2026).
- Botões de gerar com a mesma altura: "GERAR ORÇAMENTO" e o play do Tire Flyer usam a constante `ALTURA_BOTAO_GERAR` (48px CSS); o play do HSV segue a do "Adicionar à lista" (44px) até o usuário pedir (v0.238, 01/12/2026).
- Aba Revisões: nome do cliente com a largura que mostra **~18–19 letras** ("CLAUDIO AIRTON GRI…"); o resto vai para o modelo; sem rolagem horizontal em 1280+ com barra de rolagem (v0.234, 01/12/2026). Larguras v0.235: nome 210px, modelo 216px, tabela 980px, coluna esquerda mín. 552px.
- Cartão RITMO MÉDIO sem o "· último N km/dia" (fica "N km em N dias"); os 4 cartões na altura do conteúdo; play do HSV com a altura do "Adicionar à lista" (v0.235, 01/12/2026).
- Calendário: legenda com a contagem do mês exibido por tipo — "ORÇAMENTO (1) · PNEUS (0) · REVISÃO (27)", inclui o "+N", soma = total do topo (v0.235, 01/12/2026).
- Tire Flyer: a borracha do DADOS DA TABELA limpa também o CONTATO (nome/placa e telefone), sem confirmação (como antes); o histórico do Tire Flyer nunca é apagado por ela; as borrachas de cada campo seguem iguais (v0.236, 01/12/2026).
- Calendário: etiqueta do lembrete só com o nome; a hora fica no tooltip (v0.236, 01/12/2026).
- Números dos cartões do RESUMO LÍQUIDO e da PRÓXIMA REVISÃO na fonte de CONTEÚDO do tema (sem serifa) com algarismos alinhados; títulos dos cards seguem na fonte de título (serifada nos temas Dark, Meia-noite, Latte, Creme, Duna). RESUMO com tabulares; PRÓXIMA REVISÃO proporcionais (tabulares estouravam a linha em 1280) (v0.237, 01/12/2026). Outros números na fonte de título (mês do Calendário, contagem em PASSAGENS / LISTA DE PREVISÕES) ficam como estão até o usuário decidir.
- Coluna esquerda da aba Revisões na ordem **HSV → PRÓXIMA REVISÃO → PASSAGENS**; os 4 cartões da PRÓXIMA REVISÃO **numa linha** no desktop (valor um tamanho menor; 2×2 abaixo de 1280); área de texto do HSV 1 linha mais baixa (v0.234, 01/12/2026).
- Hora do lembrete **não aparece** ao lado do relógio na lista de Revisões — fica no tooltip do botão e no editor (v0.233, 01/12/2026).
- Card de colar passagens da aba Revisões se chama **HSV** = sistema da Toyota de onde vem o histórico (era "COLAR PASSAGENS"); "passagens" continua onde fala das passagens em si (v0.233, 01/12/2026).
- Lista de Previsões em **tabela densa** (Ok | Cliente & Telefone | Veículo & Chassi | Revisão & Ritmo | Data Previsão | Ações; copiar chassi; sub-abas douradas só nesta lista) (v0.228).
- Aba **Whats** removida (lembretes dos históricos cobrem o uso) (v0.117).
- Mudança grande de layout: mockups em imagem para escolher **antes** de implementar.

## Tire Flyer
- Botão **Imprimir** (imagem gerada pelo pipeline do PNG, A4 retrato 1 página, margem 10 mm; tamanhos reais variam com o nº de linhas) (v0.227).
- **Só o layout Vitrine da loja** (foto da loja + logos das marcas); os outros seis "eram testes" (v0.260, 23/12/2026).
- Vitrine: faixa fixa das 6 marcas no topo da foto, na ordem pedida (v0.145).
- Preço "10x" mostra o valor **integral** a prazo, rótulo "Em até 10x" (v0.148).

## Processo
- Repo continua **público**; dados reais de clientes nunca entram no git (30/11/2026).
- **Publicar (Release) só com o "pode executar" do usuário, a cada versão**; antes, cópia da versão anterior em `/root/backups/`; **sem rebase**. Sem a ordem: commit local e parar (desde 01/12/2026, v0.233 — substitui "publicar sem perguntar").
- **Não mudar cálculo de dinheiro sem avisar antes**; o PNG fica bruto (01/12/2026).
- Pedidos de layout: só as abas indicadas; **CSS compartilhado só avisando**; dados fictícios em testes e capturas; testes afetados durante o trabalho e **suíte inteira 1×** no fim; capturas em 1280 (com barra de rolagem simulada), 1366 e 1920 (01/12/2026).
- Ao terminar: relatório com versão, link, onde ficou a cópia e o que testar; `git status` limpo e nada rodando em segundo plano (01/12/2026).
- Sem `ATUALIZACOES.md` neste projeto: as notas de cada Release e o `APRENDIZADOS` bastam (02/12/2026).

## Revogadas (histórico — NÃO valem mais)

- ~~**RESUMO LÍQUIDO fica na coluna do centro, entre o CLAUDE e o ORÇAMENTO DO SISTEMA** (saiu da coluna da direita, que fica com botões + prévia + AJUSTE); os 4 cartões (TOTAL PEÇAS, TOTAL SERVIÇOS, DESC., VALOR LÍQUIDO) numa linha só, 2 por linha em tela pequena. Conteúdo, play e cálculo iguais (v0.241, 01/12/2026).~~ → substituída por o menu na lateral: RESUMO LÍQUIDO à esquerda, abaixo de Itens (v0.260).
- ~~**Coluna do centro da aba Orçamentos a 90% da interface** (`zoom .675`; CLAUDE/RESUMO LÍQUIDO/SISTEMA) — esquerda e direita seguem a 75% (v0.242, 03/12/2026).~~ → substituída por o menu na lateral: a aba Orçamentos não tem mais zoom (v0.260).
- ~~**Coluna do centro com 85% da largura anterior; MENU DADOS e prévia iguais; conjunto centralizado** (sobra dos dois lados) — `minmax(0,.85fr)` + `justify-center` (v0.244, 03/12/2026).~~ → substituída por o menu na lateral (v0.260) e a coluna de montar de 720px (v0.261).
- ~~Tema **Colheita (claro)** no estilo Getharvest escolhido pelo usuário: fundo creme, cartões brancos, laranja só em botão de ação e aba ativa, lembretes e Pneus em dourado; títulos em Fraunces e texto em Inter (v0.253, 10/12/2026).~~ → substituída por só Duna e Noite (v0.260).
- ~~Colheita: células das tabelas da aba Dados **sem negrito**; setas e "Hoje" do Calendário com o **escuro do tema** (= fundo do MENU DADOS); campos do CLAUDE (nome, WhatsApp, revisão aprovada, parcelas) ficam com o **negrito original** — testados sem negrito e com seminegrito 600, o usuário preferiu o de antes. Os outros temas não mudam (v0.254, 10/12/2026).~~ → substituída por só Duna e Noite (v0.260).
- ~~Colheita: os **4 botões do topo** (cadeado, sino, notas, engrenagem) e os **5 do cabeçalho do CLAUDE** (+ e novo manual, que eram roxos, Histórico, Voltar ao último, borracha) no **preto do tema** com ícone creme ("dois meio iguais e os outros sem cor"). Aberto continua laranja (notas: dourado) e a borracha vermelha ao passar o mouse; o Histórico do SISTEMA e o copiar do COPIAR PNEUS seguem bege até o usuário pedir (v0.254, 10/12/2026).~~ → substituída por só Duna e Noite (v0.260).
- ~~Temas **Creme, Papel, Grafite, Latte e Verde WhatsApp removidos** (11 e 15/12/2026); quem os tinha salvo cai no Azul.~~ → substituída por só Duna e Noite: claro antigo abre em Duna, escuro em Noite (v0.260).
- ~~Abas em **sublinhado** (só texto, traço na ativa) (v0.102).~~ → substituída por o menu na lateral (v0.260).
- ~~Header só com logo + selo de versão (v0.119).~~ → substituída por o menu na lateral (v0.260).
- ~~MENU DADOS lateral esquerda com **124px** = largura do maior item (BUSCAR + lupa) com respiro; prévia do orçamento em **404px / escala 0,45** (v0.239, 01/12/2026: "quero o tamanho que estava antes, bem menor"); a largura do menu vai para o centro (CLAUDE). Não aumentar a prévia sem o usuário pedir.~~ → substituída por o menu na lateral, de 204px (v0.260). A prévia segue em 404px / escala 0,45.
- ~~ORÇAMENTO DO SISTEMA **minimizável** (setinha no header; estado persistido com migração do formato antigo sem reset) (v0.227).~~ → substituída por Itens com dois lados, Colar lista e PDF do sistema (v0.260).
- ~~Botão "+" do CLAUDE limpa lista, revisão (aprovada + peças) e WhatsApp; desconto/parcelas ficam (só o manual restaura 5/6x) (v0.229).~~ → substituída por o "+" que limpa tudo, menos desconto e parcelas (v0.249).
- ~~Botão **Histórico** também no cabeçalho do CLAUDE, ao lado dos roxos (mesmo componente/ação do SISTEMA) (v0.235, 01/12/2026).~~ → substituída por um só botão Histórico na aba, no topo (v0.260).
- ~~Orçamentos: WhatsApp + Revisão aprovada + Desconto + Parcelas numa fileira só no CLAUDE; placeholder do WhatsApp encurtado para "51 99999-9999" (cabe inteiro); coluna do CLAUDE −18px → direita 404px, prévia 0,45 (v0.236, 01/12/2026).~~ → substituída por o cartão Cliente: Nome, WhatsApp, Revisão aprovada e Parcelas (v0.260).
- ~~Colheita: campos do CLAUDE **sem negrito**, depois com **negrito discreto** (seminegrito 600) (10/12/2026).~~ → no mesmo dia, antes de publicar, o usuário preferiu o **negrito original** (900).
- ~~**Campo único REVISÃO APROVADA** (sai "Peças na Revisão"): o valor vai para a linha Revisão Aprovada do PNG; PNG continua BRUTO (TOTAL = revisão + adicional); desconto em peças só no RESUMO LÍQUIDO da tela; registros/rascunhos antigos abrem sem mudar o PNG; "+" e borrachas limpam o campo (v0.231, 01/12/2026).~~ → revogada antes de publicar (01/12/2026): o RESUMO LÍQUIDO precisa das peças.
- ~~Tabela de Revisões em **largura fixa** (854px, colunas definidas, sem vãos); a folga da tela vai para COLAR PASSAGENS; nome do cliente e modelo podem abreviar com "…" (v0.231, 01/12/2026).~~ → larguras revistas na v0.233.
- ~~Aba Revisões: tabela em **largura fixa de 992px** (nome do cliente 280px), coluna esquerda (HSV) com o resto, **mínimo 540px** (títulos em 1 linha); sem rolagem horizontal em 1280+ mesmo com barra de rolagem; nome e modelo podem abreviar com "…" (v0.233, 01/12/2026).~~ → larguras revistas na v0.234.
- ~~Grade da aba Revisões: coluna esquerda fixa (340px na v0.229.0, 350px na v0.230.0 para o título caber em 1 linha); tabela sem rolagem horizontal em telas de 1280px ou mais; data completa no campo (v0.229–v0.230).~~ → grade revista na v0.231.
- **Dois campos no CLAUDE:** "Revisão aprovada" no lugar onde ficava "Peças na Revisão" (fileira com Desconto e Parcelas; vai para a linha Revisão Aprovada do PNG) e "Peças na Revisão" ao lado do WhatsApp (só margem interna/RESUMO LÍQUIDO). Cálculo e PNG iguais aos da v0.230 (v0.231, 01/12/2026). → revogada na v0.232 (Peças na Revisão foi para o RESUMO LÍQUIDO).
- Toda entrega de mudança no app = **commit + push + Release + link**, sem perguntar (permanente; reconfirmado em 30/11/2026). → revogada em 01/12/2026 (v0.233): agora só com "pode executar" por versão.
- Card "APROVADO E DESCONTO" removido; desconto/parcelas/peças moram no card CLAUDE (v0.224). → ajustada: desconto foi para o RESUMO LÍQUIDO (v0.240).
- Documento interno travado em 896px; prévia na tela em escala 0,43 (v0.220, v0.224). → escala passou a 0,45 (v0.236).
- ~~MENU DADOS lateral esquerda, 170px (v0.98, v0.225).~~ → **124px** = largura do maior item (BUSCAR + lupa) com respiro; ~~a largura liberada vai para a prévia (457px, escala 0,51)~~ → **prévia volta a 404px / escala 0,45 (v0.239, 01/12/2026: "quero o tamanho que estava antes, bem menor")**; a largura do menu vai para o centro (CLAUDE). Não aumentar a prévia sem o usuário pedir.
- ~~Layout clássico do flyer (`atual`) é o padrão e nunca é substituído (v0.20).~~ → só a Vitrine da loja (v0.260, 23/12/2026).
