# Aprendizados — Gerador de Orçamentos

Diário técnico do projeto: cada bloco de trabalho anexa aqui **o que foi feito, decisões e
gotchas** (para não repetir). Topo = mais recente. Ler antes de mexer em build/config.
O [índice de versões](#indice-de-versoes) lista todos os blocos.

---
<!-- INDICE-VERSOES-INICIO -->
<a id="indice-de-versoes"></a>

## Índice de versões

- [padronizacao-2026-12-02](#padronizacao-2026-12-02) — 2026-12-02 — Padronização de AGENTS/CLAUDE/PROTOCOLO_VPS/skills pelo molde do Primeiras Palavras (sem versão)
- [v0.241.0](#v24100) — 2026-12-01 — RESUMO LÍQUIDO sobe para o centro, 4 cartões numa linha (v0.241.0)
- [v0.240.0](#v24000) — 2026-12-01 — Desconto em Peças vai para o RESUMO LÍQUIDO, com play que calcula (v0.240.0)
- [v0.239.0](#v23900) — 2026-12-01 — Prévia do orçamento volta a 404px (v0.239.0)
- [v0.238.0](#v23800) — 2026-12-01 — Play do Tire Flyer na altura do GERAR, MENU DADOS estreito, prévia maior (v0.238.0)
- [v0.237.0](#v23700) — 2026-12-01 — Números dos cartões sem serifa e com algarismos alinhados (v0.237.0)
- [v0.236.0](#v23600) — 2026-12-01 — Borracha do Tire Flyer limpa o CONTATO, calendário sem hora, CLAUDE numa fileira (v0.236.0)
- [v0.235.0](#v23500) — 2026-12-01 — Revisões mais enxuta, contagem na legenda do Calendário, Histórico no CLAUDE (v0.235.0)
- [v0.234.0](#v23400) — 2026-12-01 — Revisões: nome na largura certa, modelo mais largo, PRÓXIMA REVISÃO em 1 linha (v0.234.0)
- [v0.233.0](#v23300) — 2026-12-01 — Revisões: nome do cliente visível, hora do lembrete no tooltip, card HSV (v0.233.0)
- [v0.232.0](#v23200) — 2026-12-01 — Peças na Revisão dentro do RESUMO LÍQUIDO + parcelas 6x em versão nova (v0.232.0)

- [v0.231.0](#v23100) — 2026-12-01 — Revisão aprovada e Peças trocam de lugar, voto sem cópia no CLAUDE, tabela de Revisões fixa (v0.231.0)

- [auditoria-2026-11-30](#auditoria-2026-11-30) — 2026-11-30 — Auditoria de estrutura + limpeza de dados de clientes (sem versão)

- [v0.230.0](#v23000) — 2026-11-30 — Revisões: título em 1 linha e data completa (v0.230.0)

- [v0.229.0](#v22900) — 2026-11-30 — Lista de Previsões cabe sem rolar (grade 340px + tabela enxuta) (v0.229.0)

- [v0.228.0](#v22800) — 2026-11-30 — Lista de Previsões em tabela densa (Ok | Cliente | Veículo | Revisão | Data | Ações) (v0.228.0)

- [v0.227.0](#v22700) — 2026-11-30 — SISTEMA minimizável (sem reset do salvo) + Imprimir no Tire Flyer (v0.227.0)

- [v0.226.0](#v22600) — 2026-11-27 — Resumo financeiro anti-sobreposição (nowrap + leading + fonts.ready) (v0.226.0)

- [v0.225.0](#v22500) — 2026-11-27 — WhatsApp no Tire Flyer (telefone do CONTATO) + MENU DADOS de 170px (v0.225.0)

- [v0.224.0](#v22400) — 2026-11-27 — Fim do card APROVADO E DESCONTO, prévia a 0,43 e fileira sem "+" (v0.224.0)

- [v0.223.0](#v22300) — 2026-11-26 — Cliente fora do PNG, OXI literal e borracha "+" no CLAUDE (v0.223.0)

- [v0.222.0](#v22200) — 2026-11-26 — Coluna direita de 448px + Revisão aprovada no CLAUDE (v0.222.0)

- [v0.221.0](#v22100) — 2026-11-26 — Prévia menor (0,5, holder 448px) + telefone dentro do CLAUDE (v0.221.0)

- [v0.220.0](#v22000) — 2026-11-26 — Layout: CLAUDE no topo da esquerda; botões + prévia na direita (v0.220.0)

- [v0.219.0](#v21900) — 2026-11-26 — Card vira CLAUDE: sai o campo da revisão, Total Revisão volta a manual (v0.219.0)

- [v0.218.0](#v21800) — 2026-11-26 — COLAR ITENS substitui os manuais: lista TAB vira orçamento (v0.218.0)

- [v0.217.0](#v21700) — 2026-11-26 — Segundo × (apaga de vez + Desfazer), botão "+" manual e telefone à direita (v0.217.0)

- [v0.216.0](#v21600) — 2026-11-24 — Data da Revisões não é mais apagada pelo destaque; item entra pinado (v0.216.0)

- [v0.215.0](#v21500) — 2026-11-23 — Cursor na edição do item não pula mais ao fim (v0.215.0)

- [v0.214.0](#v21400) — 2026-11-23 — Tela: vão PEÇAS MANUAL → botões de 56 px para 24 px (v0.214.0)

- [v0.213.0](#v21300) — 2026-11-23 — PNG compacto: gêmeo off-screen com respiros menores (v0.213.0)

- [v0.212.0](#v21200) — 2026-11-23 — Recolher DESCRIÇÃO/DADOS/AJUSTE/RESUMO com persistência (v0.212.0)

- [v0.211.0](#v21100) — 2026-11-23 — Complementar detalhado: peças + MOs por bloco (JBV-2I88) (v0.211.0)

- [v0.210.0](#v21000) — 2026-11-21 — Tema Duna (bege quente + marinho + dourado) (v0.210.0)

- [v0.209.0](#v20900) — 2026-11-21 — Parcelamento N × valor com teto + descrição do item novo editável (v0.209.0)

- [v0.208.0](#v20800) — 2026-11-19 — Prévia interativa do PNG (editar, excluir/adicionar linha, voltar ao PDF) (v0.208.0)

- [v0.207.0](#v20700) — 2026-11-19 — OXI vira higienização (qualquer caixa) + Nº é chave única no histórico (v0.207.0)

- [v0.206.0](#v20600) — 2026-11-19 — Sino: edição do lembrete direto no texto (v0.206.0)

- [v0.205.0](#v20500) — 2026-11-19 — Chassi só com formato VIN (sem I/O/Q); telefone mascarado fica vazio (v0.205.0)

- [v0.204.0](#v20400) — 2026-11-18 — Contato não vaza entre anexos + botões invertidos (v0.204.0)

- [v0.203.0](#v20300) — 2026-11-18 — Complementar: bloco sem Total do Serviço vale Peças+MO (4376) (v0.203.0)

- [v0.202.0](#v20200) — 2026-11-17 — Botão + complementar (novo layout de entrada, mesma saída) (v0.202.0)

- [v0.201.0](#v20100) — 2026-11-16 — Calendário a 80% da largura, centralizado (v0.201.0)

- [v0.200.0](#v20000) — 2026-11-16 — Calendário compacto: mês centralizado com setas ao lado (v0.200.0)

- [v0.199.0](#v19900) — 2026-11-16 — Aba Calendário: grade do mês com os lembretes dos 3 históricos (v0.199.0)

- [v0.198.0](#v19800) — 2026-11-16 — Orçamento: cabeçalho ITEM/DESCRIÇÃO/VALOR azul-escuro em todos os temas (v0.198.0)

- [v0.197.0](#v19700) — 2026-11-12 — Revisões: passagens minimizadas com seta (v0.197.0)

- [v0.196.0](#v19600) — 2026-11-12 — Revisões: volta a 1 data inicial persistida (v0.196.0)

- [v0.195.0](#v19500) — 2026-11-10 — Revisões: filtro por intervalo de datas na lista (v0.195.0)

- [v0.194.0](#v19400) — 2026-11-10 — Revisões: ordenar por menu direto, sem ciclo (v0.194.0)

- [v0.193.0](#v19300) — 2026-11-10 — Cabeçalho repetido do PDF não vira item (ITE-8995, v0.193.0)

- [v0.192.0](#v19200) — 2026-11-10 — Sub-abas com azul que segue o tema (v0.192.0)

- [v0.191.0](#v19100) — 2026-11-10 — MENU DADOS no escuro exato de cada tema (v0.191.0)

- [v0.190.0](#v19000) — 2026-11-10 — MENU DADOS no escuro de cada tema (v0.190.0)

- [v0.189.0](#v18900) — 2026-11-10 — MENU DADOS sempre escuro com letras claras (v0.189.0)

- [v0.188.0](#v18800) — 2026-11-10 — Revisões: sub-abas Próximas/Contatados na lista (v0.188.0)

- [v0.187.0](#v18700) — 2026-11-09 — Revisões: lista de previsões até 300 (v0.187.0)

- [v0.186.0](#v18600) — 2026-11-09 — Revisões: item "1/SPP" entra na conta + aviso de linhas ignoradas (v0.186.0)

- [v0.185.0](#v18500) — 2026-11-06 — Tema Dark tipo Taskix + células sem negrito no Creme (v0.185.0)

- [v0.184.0](#v18400) — 2026-11-06 — Temas: saem Técnico/Terracota/Chocolate, Papel vira Papel e entra Creme (v0.184.0)

- [v0.183.0](#v18300) — 2026-11-05 — Lembretes: uma caixinha por vencido, rápido abre o sino e navegação firme (v0.183.0)

- [v0.182.0](#v18200) — 2026-10-29 — Relatório: filtro De/Até copia só o intervalo de datas (v0.182.0)

- [v0.181.0](#v18100) — 2026-10-27 — Dados: atalho não puxa a sub-aba a cada tecla (v0.181.0)

- [v0.180.0](#v18000) — 2026-10-26 — Revisões: busca por nome/chassi na lista (v0.180.0)

- [v0.179.0](#v17900) — 2026-10-26 — Revisões: ordem da lista (previsão/lembrete/adição) (v0.179.0)

- [v0.178.0](#v17800) — 2026-10-26 — Revisões: botão limpar chamados na lista (v0.178.0)

- [v0.177.0](#v17700) — 2026-10-23 — Revisões: nota azul preenchida (v0.177.0)

- [v0.176.0](#v17600) — 2026-10-23 — Revisões: nota por revisão (v0.176.0)

- [v0.175.0](#v17500) — 2026-10-23 — Revisões: sem "+N extras" nas passagens (v0.175.0)

- [v0.174.0](#v17400) — 2026-10-23 — Revisões: chamado ao lado do excluir + última busca (v0.174.0)

- [v0.173.0](#v17300) — 2026-10-23 — Pesquisa dos Dados grudada no topo (v0.173.0)

- [v0.172.0](#v17200) — 2026-10-23 — Limpar chamados, notas gerais e editar lembrete (v0.172.0)

- [v0.171.0](#v17100) — 2026-10-23 — Caixinha "já chamei" nos 3 históricos (v0.171.0)

- [v0.170.0](#v17000) — 2026-10-23 — Dados: "+" na nota cria outra abaixo (v0.170.0)

- [v0.169.0](#v16900) — 2026-10-23 — Revisões: descrição curta sem tipo/código (v0.169.0)

- [v0.168.0](#v16800) — 2026-10-23 — Revisões: copiar passagens/lista e alvo exato (v0.168.0)

- [v0.167.0](#v16700) — 2026-10-23 — Revisões: PRÓXIMA sem textos longos (v0.167.0)

- [v0.166.0](#v16600) — 2026-10-23 — Revisões: pilha esquerda, 3 últimas e backup verificado (v0.166.0)

- [v0.165.0](#v16500) — 2026-10-23 — Revisões: aba larga, PASSAGENS e PRÓXIMA lado a lado (v0.165.0)

- [v0.164.0](#v16400) — 2026-10-23 — Revisões: 2 colunas e sem DADOS DO VEÍCULO (v0.164.0)

- [v0.163.0](#v16300) — 2026-10-23 — Revisões: lista enxuta (1 data, modelo, 1 linha, horário) (v0.163.0)

- [v0.162.0](#v16200) — 2026-10-23 — Revisões: previsão pelo ritmo de rodagem (v0.162.0)

- [v0.161.0](#v16100) — 2026-10-23 — Revisões: lista de previsões com lembrete e WhatsApp (v0.161.0)

- [v0.160.0](#v16000) — 2026-10-23 — Nova aba REVISÕES: colar passagens Toyota + próxima revisão (v0.160.0)

- [v0.159.0](#v15900) — 2026-10-16 — Relatório: soma mensal em bruto dos aprovados + parciais no topo (v0.159.0)

- [v0.158.0](#v15800) — 2026-10-16 — Meia-noite: escrita branca na linha ITEM/DESCRIÇÃO/VALOR (v0.158.0)

- [v0.157.0](#v15700) — 2026-10-16 — Meia-noite: tabelas sem negrito + header ITEM/DESCRIÇÃO/VALOR cor grafite (v0.157.0)

- [v0.156.0](#v15600) — 2026-10-15 — Vitrine: separador branco nas tarjas + reprogamar lembrete no sino (v0.156.0)

- [v0.155.0](#v15500) — 2026-10-15 — Vitrine: tarjas 14px com divisão reta (sem corte itálico) (v0.155.0)

- [v0.154.0](#v15400) — 2026-10-15 — Vitrine: títulos do rodapé alinhados + símbolo Toyota na MEDIDA (v0.154.0)

- [v0.153.0](#v15300) — 2026-10-15 — Vitrine: rodapé com fontes maiores e textos novos (v0.153.0)

- [v0.152.0](#v15200) — 2026-10-15 — Vitrine: tarjas sem itálico e fonte 13px (retângulo igual) (v0.152.0)

- [v0.151.0](#v15100) — 2026-10-15 — Vitrine: fonte das tarjas maior (retângulo igual) + "Sob" centralizado (v0.151.0)

- [v0.150.0](#v15000) — 2026-10-15 — Vitrine: valores bem maiores (40/43) e logos maiores sem padding (v0.150.0)

- [v0.149.0](#v14900) — 2026-10-15 — Vitrine: PIX maior que o 10x, valores/logos maiores e selo afinado (v0.149.0)

- [v0.148.0](#v14800) — 2026-10-15 — Vitrine: tarja-título das colunas (10x/PIX), valores e logos maiores (v0.148.0)

- [v0.147.0](#v14700) — 2026-10-15 — Vitrine: pneu realista (foto) na linha, off-road no BFGoodrich (v0.147.0)

- [v0.146.0](#v14600) — 2026-10-15 — Vitrine: logos da faixa do topo um pouco maiores (v0.146.0)

- [v0.145.0](#v14500) — 2026-10-15 — Vitrine: faixa fixa das 6 marcas no topo da foto (v0.145.0)

- [v0.144.0](#v14400) — 2026-10-14 — Vitrine: logos um pouco maiores + divisória 10x/à vista alinhada (v0.144.0)

- [v0.143.0](#v14300) — 2026-10-14 — Logos da Vitrine com fundo transparente (v0.143.0)

- [v0.142.0](#v14200) — 2026-10-14 — Vitrine: logos oficiais nas linhas, sem faixa no topo, rodapé maior, 10x com valor integral (v0.142.0)

- [v0.141.0](#v14100) — 2026-10-14 — Layout Vitrine da loja no Tire Flyer (v0.141.0)

- [v0.140.0](#v14000) — 2026-10-13 — Logo na borda esquerda (v0.140.0)

- [v0.139.0](#v13900) — 2026-10-13 — Logo colado à esquerda + aba ativa escura no latte (v0.139.0)

- [v0.138.0](#v13800) — 2026-10-13 — Contraste no latte: % e Sim/Não do relatório escuros (v0.138.0)

- [v0.137.0](#v13700) — 2026-10-13 — Contraste no latte: textos do histórico em cores escuras (v0.137.0)

- [v0.136.0](#v13600) — 2026-10-13 — Parcial soma nos Aprovados da linha do mês + Dados sem negrito no azul (v0.136.0)
- [v0.135.0](#v13500) — 2026-10-10 — +5 temas sofisticados escolhidos na galeria (v0.135.0)
- [v0.134.0](#v13400) — 2026-10-09 — Botão Parcial + aba Parcial (v0.134.0)
- [v0.133.0](#v13300) — 2026-10-09 — X parcial é Sim + Parcial no relatório (v0.133.0)
- [v0.132.0](#v13200) — 2026-10-09 — V sem nada marcado aprova tudo (v0.132.0)
- [v0.131.0](#v13100) — 2026-10-09 — Logo alinhado + sino com hoje + mais largo (v0.131.0)
- [v0.130.0](#v13000) — 2026-10-09 — PEÇAS/DESCRIÇÃO MANUAL colapsados + logo no canto (v0.130.0)
- [v0.129.0](#v12900) — 2026-10-08 — Data/hora do sino em fonte maior (v0.129.0)
- [v0.128.0](#v12800) — 2026-10-08 — Cartões do histórico em 2 linhas (v0.128.0)
- [v0.127.0](#v12700) — 2026-10-08 — AJUSTE curta + logo à esquerda + cantinho direito (v0.127.0)
- [v0.126.0](#v12600) — 2026-10-08 — Chassi colado com dígito vizinho (v0.126.0)
- [v0.125.0](#v12500) — 2026-10-08 — Chassi ignora linha de item (v0.125.0)
- [v0.124.0](#v12400) — 2026-10-08 — Chassi "Nr.Fab + espaços" e VIN em 3 partes (v0.124.0)
- [v0.123.0](#v12300) — 2026-10-08 — Versão/cadeado/sino/engrenagem mais à direita (v0.123.0)
- [v0.122.0](#v12200) — 2026-10-08 — VIN fragmentado + bloqueio na seta + logo no menu (v0.122.0)
- [v0.121.0](#v12100) — 2026-10-08 — Letra escura nos campos e resumo no Claro (v0.121.0)
- [v0.120.0](#v12000) — 2026-10-08 — Tema Claro + visibilidade no claro + backup na seta (v0.120.0)
- [v0.119.0](#v11900) — 2026-10-08 — Header só logo + resumo menor + temas na seta + fim do suave (v0.119.0)
- [v0.118.0](#v11800) — 2026-10-08 — Ordem de data no relatório + sino mais largo (v0.118.0)
- [v0.117.0](#v11700) — 2026-10-08 — Aba Whats removida (v0.117.0)
- [v0.116.0](#v11600) — 2026-10-08 — Alça de 6 pontinhos muda a tabela de lugar (v0.116.0)
- [v0.115.0](#v11500) — 2026-10-08 — Chassi ignora palavra de 17 letras (v0.115.0)
- [v0.114.0](#v11400) — 2026-10-08 — Campos Placa|Nome|Chassi nas larguras de Nº|Data|Telefone (v0.114.0)
- [v0.113.0](#v11300) — 2026-10-08 — Chassi do PDF + regerar antigo sem mudar a data (v0.113.0)
- [v0.112.0](#v11200) — 2026-10-07 — WhatsApp no resultado + aviso de backup + busca por valor + comparativo mensal (v0.112.0)
- [v0.111.0](#v11100) — 2026-10-07 — Parcial só no misto + V/X aprovam tudo + janelas largas (v0.111.0)
- [v0.110.0](#v11000) — 2026-10-07 — Seletor de mês no relatório + V/X e parcial sem abrir (v0.110.0)
- [v0.109.0](#v10900) — 2026-10-07 — Varredura docs + limpeza (v0.109.0)
- [v0.108.0](#v10800) — 2026-10-07 — Refino aprovação/relatório/observação (v0.108.0)
- [v0.107.0](#v10700) — 2026-10-07 — V com desmarque vai para Não Aprovados (v0.107.0)
- [v0.106.0](#v10600) — 2026-10-07 — Dinâmica de aprovação + relatório turbinado (v0.106.0)
- [v0.105.0](#v10500) — 2026-10-07 — Aprovação V/X + relatório Excel (v0.105.0)
- [v0.104.0](#v10400) — 2026-10-06 — Popup de lembretes com fonte menor (v0.104.0)
- [v0.103.0](#v10300) — 2026-10-06 — Sem títulos internos nas abas (v0.103.0)
- [v0.102.0](#v10200) — 2026-10-06 — Abas em sublinhado (v0.102.0)
- [v0.101.0](#v10100) — 2026-10-06 — Sino limpa rascunho, menu menor, estilos de abas (v0.101.0)
- [v0.100.0](#v10000) — 2026-10-06 — Play prefere extração nova (v0.100.0)
- [v0.99.1](#v09901) — 2026-10-06 — Fonte do MENU DADOS igual à dos campos (v0.99.1)
- [v0.99.0](#v09900) — 2026-10-06 — Observação no lembrete + menu e filtro (v0.99.0)
- [v0.98.0](#v09800) — 2026-10-06 — MENU DADOS à esquerda (ideia 03) (v0.98.0)
- [v0.97.0](#v09700) — 2026-10-05 — Selo de vencidos, lembrete no histórico, menu (v0.97.0)
- [v0.96.0](#v09600) — 2026-10-05 — Sino: lembretes rápidos + lista geral (v0.96.0)
- [v0.95.0](#v09500) — 2026-10-05 — Detalhes do flyer + colunas alinhadas (v0.95.0)
- [v0.94.0](#v09400) — 2026-10-05 — Escopo das borrachas + RESUMO colado (v0.94.0)
- [v0.93.0](#v09300) — 2026-10-05 — Play usa revisão + PLACA no card 1 (v0.93.0)
- [v0.92.0](#v09200) — 2026-10-05 — Card redondo: +, sem números, telefone/nome (v0.92.0)
- [v0.91.0](#v09100) — 2026-10-05 — Lembretes com data/hora nos históricos (v0.91.0)
- [v0.90.0](#v09000) — 2026-10-05 — Bug: play silencioso com campo vazio (v0.90.0)
- [v0.89.0](#v08900) — 2026-10-05 — Padrão 5%/6x, renumeração e Histórico no SISTEMA (v0.89.0)
- [v0.88.0](#v08800) — 2026-10-05 — Nova ordem dos cards + borrachas (v0.88.0)
- [v0.87.0](#v08700) — 2026-10-05 — Card 3 automático: extrai ao anexar, substitui (v0.87.0)
- [v0.86.0](#v08600) — 2026-10-05 — Borrachas e sobrescrita do card 3 (v0.86.0)
- [v0.85.0](#v08500) — 2026-10-05 — PDF real: separação por seção (v0.85.0)
- [v0.84.0](#v08400) — 2026-10-05 — Orçamento do sistema em PDF/print (v0.84.0)
- [v0.83.0](#v08300) — 2026-10-05 — Abas em âmbar só no tema grafite (v0.83.0)
- [Ideias de cor das abas superiores (sem versão — mockups)](#bloco-ideias-abas) — Ideias de cor das abas superiores (sem versão — mockups)
- [v0.82.0](#v08200) — 2026-10-05 — Cadeado com senha + históricos mais altos (v0.82.0)
- [v0.81.0](#v08100) — 2026-10-05 — Execução das melhorias da varredura (v0.81.0)
- [v0.80.0](#v08000) — 2026-10-05 — Varredura: pontas soltas, limpeza e docs (v0.80.0)
- [v0.79.0](#v07900) — 2026-10-05 — Cor do cliente nos históricos: verde/vermelho (v0.79.0)
- [v0.78.0](#v07800) — 2026-10-05 — Telefone + botão WhatsApp nos históricos (v0.78.0)
- [v0.77.0](#v07700) — 2026-10-02 — Whats: Novo Contato + Relatório um pouco mais largos (v0.77.0)
- [v0.76.0](#v07600) — 2026-10-02 — Relatório de Envios mais largo (v0.76.0)
- [v0.75.0](#v07500) — 2026-10-02 — Whats mais estreito (v0.75.0)
- [v0.74.0](#v07400) — 2026-10-02 — Abas superiores iguais às sub-abas (v0.74.0)
- [v0.73.0](#v07300) — 2026-10-02 — Logo Toyota azul no tema claro (v0.73.0)
- [v0.72.0](#v07200) — 2026-10-02 — Tire Flyer: COPIAR PNEUS abaixo do CONTATO (v0.72.0)
- [v0.71.0](#v07100) — 2026-10-02 — Sub-abas: minimizada fantasma azul (v0.71.0)
- [v0.70.0](#v07000) — 2026-10-02 — Excluir pede confirmação no histórico (v0.70.0)
- [v0.69.0](#v06900) — 2026-10-02 — Clique simples sem pintar a célula (v0.69.0)
- [v0.68.0](#v06800) — 2026-10-02 — Sub-abas mais baixas (v0.68.0)
- [v0.67.0](#v06700) — 2026-10-02 — Scripts Pneus/Revisão sem negrito (v0.67.0)
- [v0.66.0](#v06600) — 2026-10-02 — Sub-abas na medida dos títulos + botões proporcionais (v0.66.0)
- [v0.65.0](#v06500) — 2026-10-02 — Ordenar entende data + autocompletar na coluna (v0.65.0)
- [v0.64.0](#v06400) — 2026-10-02 — Lupa limpa sozinha após 1 min (v0.64.0)
- [v0.63.0](#v06300) — 2026-10-02 — Grifo do cabeçalho alinhado + grifo na nota (v0.63.0)
- [v0.62.0](#v06200) — 2026-10-01 — Resumos dos históricos em branco (v0.62.0)
- [v0.61.0](#v06100) — 2026-10-01 — Grifo no lugar certo com acentos + mesma fonte do input (v0.61.0)
- [v0.60.0](#v06000) — 2026-10-01 — X de Dados limpa atalho + DESCRIÇÃO sem scrollbar (v0.60.0)
- [v0.59.0](#v05900) — 2026-10-01 — Grifo sem pintar a célula (v0.59.0)
- [v0.58.0](#v05800) — 2026-10-01 — Lupa leva o foco para os Dados (v0.58.0)
- [v0.57.0](#v05700) — 2026-10-01 — Lupa pula ao digitar, X limpa, grifo só no termo (v0.57.0)
- [v0.56.0](#v05600) — 2026-10-01 — Lupa do atalho avança no Enter + feedback ao digitar (v0.56.0)
- [v0.55.0](#v05500) — 2026-10-01 — Faixa 164px + lupa pesquisa nos Dados (v0.55.0)
- [v0.54.0](#v05400) — 2026-10-01 — Esquerda ~425px + faixa 148px (v0.54.0)
- [v0.53.0](#v05300) — 2026-10-01 — Tabela preenche o cartão, sem vão à direita (v0.53.0)
- [v0.52.0](#v05200) — 2026-10-01 — Botões subir/descer tabela na aba Dados (v0.52.0)
- [v0.51.0](#v05100) — 2026-10-01 — Esquerda ~461px (v0.51.0)
- [v0.50.0](#v05000) — 2026-10-01 — Esquerda ~501px + faixa 132px (v0.50.0)
- [v0.49.0](#v04900) — 2026-10-01 — Coluna esquerda bem mais estreita (v0.49.0)
- [v0.48.0](#v04800) — 2026-10-01 — Selo de versão no cabeçalho (v0.48.0)
- [v0.47.0](#v04700) — 2026-10-01 — Coluna esquerda mais estreita + botões de atalho maiores (v0.47.0)
- [v0.46.0](#v04600) — 2026-10-01 — Faixa de atalhos fora da largura dos cards (v0.46.0)
- [v0.45.0](#v04500) — 2026-10-01 — APROVADO E DESCONTO com largura original + faixa ao lado (v0.45.0)
- [v0.44.0](#v04400) — 2026-10-01 — SUB ATALHOS ao lado do APROVADO E DESCONTO (v0.44.0)
- [v0.43.0](#v04300) — 2026-10-01 — Lembrete menor/todo clicável + SUB ATALHOS p/ sub-abas de Dados (v0.43.0)
- [v0.42.0](#v04200) — 2026-10-01 — Lembrete global vinculado aos contatos de hoje (v0.42.0)
- [v0.41.0](#v04100) — 2026-10-01 — Lembrete de disparo configurável na aba Whats (v0.41.0)
- [v0.40.0](#v04000) — 2026-10-01 — Histórico mostra os itens em duas linhas (v0.40.0)
- [v0.39.0](#v03900) — 2026-10-01 — Títulos internos padrão NeonCard + sub-abas Dados padrão cabeçalho (v0.39.0)
- [v0.38.0](#v03800) — 2026-09-29 — Títulos das abas menores + lista desliga removendo a bolinha (v0.38.0)
- [v0.37.0](#v03700) — 2026-09-29 — Lista da nota na linha do cursor + barra maior (v0.37.0)
- [v0.36.0](#v03600) — 2026-09-29 — Clique edita a nota e alça de 6 pontinhos reordena (até entre tabelas) (v0.36.0)
- [v0.35.0](#v03500) — 2026-09-29 — Nota sem negrito, ícone de lista e DESCRIÇÃO = DADOS DO ORÇAMENTO (v0.35.0)
- [v0.34.0](#v03400) — 2026-09-29 — Notas na aba Dados, data antes do nome e fonte da descrição (v0.34.0)
- [v0.33.0](#v03300) — 2026-09-29 — Enter na última linha da tabela cria linha nova (v0.33.0)
- [v0.32.0](#v03200) — 2026-09-29 — Itens do orçamento com valores/resumo e descrição do flyer (v0.32.0)
- [v0.31.0](#v03100) — 2026-09-29 — Abas sem contagem, títulos no tamanho do orçamento e células menores (v0.31.0)
- [v0.30.0](#v03000) — 2026-09-29 — Whats: janelinhas de observação e mensagem no cartão (v0.30.0)
- [v0.29.0](#v02900) — 2026-09-28 — Flyer "MARCAS", temas removidos, técnico sem negrito e TAB/Enter (v0.29.0)
- [v0.28.0](#v02800) — 2026-09-28 — Dados: contador na busca; Whats: cartão compacto com lista (v0.28.0)
- [v0.27.0](#v02700) — 2026-09-28 — Dados: busca com Enter (N de M) + células na fonte do orçamento (v0.27.0)
- [v0.26.0](#v02600) — 2026-09-28 — Dados: Ctrl+X/Delete no bloco + barra de baixo sob a última coluna (v0.26.0)
- [v0.25.1](#v02501) — 2026-09-28 — Dados: excluir tabela na barra de baixo + dica removida (v0.25.1)
- [v0.25.0](#v02500) — 2026-09-28 — Dados: adicionar coluna no cabeçalho + espaçamento das ações da linha (v0.25.0)
- [v0.24.1](#v02401) — 2026-09-28 — Ajustes de texto nos flyers (v0.24.1)
- [v0.24.0](#v02400) — 2026-09-28 — Dados: ordenar por coluna + ajustes na seleção (v0.24.0)
- [v0.23.0](#v02300) — 2026-09-28 — Dados: selecionar várias células (arrastar/Ctrl+C) e colar de planilha (v0.23.0)
- [v0.22.1](#v02201) — 2026-09-28 — Botões "Limpar" com borracha (v0.22.1)
- [v0.22.0](#v02200) — 2026-09-28 — Aba Dados: ações por linha/coluna + excluir tabela no cabeçalho + TAB (v0.22.0)
- [v0.21.0](#v02100) — 2026-09-27 — Tire Flyer: +3 layouts coloridos (laranja, racing, encarte) (v0.21.0)
- [v0.20.0](#v02000) — 2026-09-27 — Tire Flyer: seletor de layout de saída (clássico + tabela + etiqueta) (v0.20.0)
- [v0.19.2](#v01902) — 2026-09-27 — Ícone Borracha nos "limpar" + Desfazer na exclusão de sub-aba (v0.19.2)
- [v0.19.1](#v01901) — 2026-09-27 — Ajustes Grafite: negrito nos títulos + botão "+" (v0.19.1)
- [v0.19.0](#v01900) — 2026-09-27 — 8º tema "Grafite" (estilo das tabelas do Claude.ai) (v0.19.0)
- [v0.18.1](#v01801) — 2026-09-27 — Busca do histórico também por item (v0.18.1)
- [v0.18.0](#v01800) — 2026-09-26 — 5 temas novos + renomear os 2 antigos (v0.18.0)
- [v0.17.0](#v01700) — 2026-09-24 — Excluir cada sub-aba, caixinhas por linha e renomear abas/títulos (v0.17.0)
- [v0.16.1](#v01601) — 2026-09-24 — Dados: proporção fonte/célula, excluir sub-aba e header ajustado (v0.16.1)
- [v0.16.0](#v01600) — 2026-09-24 — Dados: sub-abas dinâmicas, copiar célula, largura de coluna e fontes maiores (v0.16.0)
- [v0.15.0](#v01500) — 2026-09-24 — Nova aba "DADOS" (tabelas de Peças e O.S's) (v0.15.0)
- [v0.14.6](#v01406) — 2026-09-24 — Whats em 2 colunas: contato+scripts à esquerda, relatório à direita (v0.14.6)
- [v0.14.5](#v01405) — 2026-09-24 — Títulos menores + observação e mensagem lado a lado no contato (v0.14.5)
- [v0.14.4](#v01404) — 2026-09-24 — Relatório de Envios: layout "Foco na observação" (v0.14.4)
- [v0.14.3](#v01403) — 2026-09-24 — RESUMO LÍQUIDO compacto e rente ao card 2 (v0.14.3)
- [v0.14.2](#v01402) — 2026-09-24 — Coluna direita mais junta e Ajustes com 2 linhas (v0.14.2)
- [v0.14.1](#v01401) — 2026-09-24 — Vassoura/formatador nos valores e Ajustes na coluna direita (v0.14.1)
- [v0.14.0](#v01400) — 2026-09-24 — Campos em pares no orçamento + scripts Pneus/Revisão no Whats (v0.14.0)
- [v0.13.5](#v01305) — 2026-09-24 — Formulário do Whats mais compacto (v0.13.5)
- [v0.13.4](#v01304) — 2026-09-24 — Títulos dos históricos em maiúsculas e popup menor (v0.13.4)
- [v0.13.3](#v01303) — 2026-09-24 — Contagem das abas segue a pesquisa (v0.13.3)
- [v0.13.2](#v01302) — 2026-09-24 — "Aprovado/Não aprovado" só nos registros salvos + título maior (v0.13.2)
- [v0.13.1](#v01301) — 2026-09-24 — Título do popup maior + data/hora do histórico no documento (v0.13.1)
- [v0.13.0](#v01300) — 2026-09-24 — Busca por nome, itens aprovados/recusados no histórico + zoom do modal (v0.13.0)
- [v0.12.0](#v01200) — 2026-09-24 — Histórico do Tire Flyer + card CONTATO (v0.12.0)
- [v0.11.0](#v01100) — 2026-09-24 — Histórico com abas + salvar não realizados + ver itens (v0.11.0)
- [v0.10.0](#v01000) — 2026-09-24 — Último orçamento gerado fica salvo ao reabrir (v0.10.0)
- [v0.9.1](#v00901) — 2026-09-24 — Histórico com valor bruto (v0.9.1)
- [v0.9.0](#v00900) — 2026-09-24 — Backup geral dentro de Configurações (v0.9.0)
- [v0.8.5](#v00805) — 2026-09-24 — TOTAL no resumo + caixa TOTAL GERAL + correção da fonte gigante (v0.8.5)
- [v0.8.4](#v00804) — 2026-09-24 — Lembrar o último orçamento digitado (v0.8.4)
- [v0.8.3](#v00803) — 2026-09-24 — Claude mais escuro + títulos das abas sem a linha embaixo (v0.8.3)
- [v0.8.2](#v00802) — 2026-09-24 — Impressão idêntica ao PNG + RESUMO LÍQUIDO compacto (v0.8.2)
- [v0.8.1](#v00801) — 2026-09-24 — Menos espaço acima do título ORÇAMENTOS (v0.8.1)
- [v0.8.0](#v00800) — 2026-09-24 — Botões só com ícone + fundo do Claude atrás dos cards em preto (v0.8.0)
- [v0.7.8](#v00708) — 2026-09-24 — Títulos centralizados, cards compactos e botão play (v0.7.8)
- [v0.7.7](#v00707) — 2026-09-24 — Títulos das abas, maiúsculas no orçamento, histórico maior, Claude mais escuro (v0.7.7)
- [v0.7.6](#v00706) — 2026-09-24 — Aba Whats com o título colado no topo (v0.7.6)
- [v0.7.5](#v00705) — 2026-09-24 — Ajustes de layout do Orçamentos + Claude mais escuro (v0.7.5)
- [v0.7.4](#v00704) — 2026-09-24 — Aba Whats sem a "Agenda de Tarefas" + Limpar nos Ajustes Manuais (v0.7.4)
- [v0.7.3](#v00703) — 2026-09-24 — Fonte do campo de pneus = campo do orçamento + Histórico fora da caixa (v0.7.3)
- [v0.7.2](#v00702) — 2026-09-24 — Cabeçalho padrão nas 3 abas + Histórico ao lado do APROVADO E DESCONTO (v0.7.2)
- [v0.7.1](#v00701) — 2026-09-24 — Tire Flyer mais compacto (campo, preview e topo) (v0.7.1)
- [v0.7.0](#v00700) — 2026-09-24 — Nova aba "Whats" (contatos/agenda do WhatsApp) (v0.7.0)
- [v0.6.3](#v00603) — 2026-09-24 — Tema Claude: textos em branco (v0.6.3)
- [v0.6.2](#v00602) — 2026-09-24 — Tema Claude ainda mais escuro + "Limpar Texto" sem confirmação (v0.6.2)
- [v0.6.1](#v00601) — 2026-09-24 — Tema Claude: fonte no conteúdo dos campos + fundo mais escuro (v0.6.1)
- [v0.6.0](#v00600) — 2026-09-24 — Tema Claude com tipografia e acabamento do Claude (v0.6.0)
- [v0.5.0](#v00500) — 2026-09-24 — Temas Original/Claude + logo Toyota + aba de pneus unificada (v0.5.0)
- [v0.4.2](#v00402) — 2026-09-24 — Tire Flyer: largura do campo ajustada (v0.4.2)
- [v0.4.1](#v00401) — 2026-09-24 — Tire Flyer: campo "Dados da Tabela" mais largo (v0.4.1)
- [v0.4.0](#v00400) — 2026-09-24 — Nova aba "TIRE FLYER" (promoção de pneus) (v0.4.0)
- [v0.3.2](#v00302) — 2026-09-24 — PNG: último item não realizado longe do "Total Não Realizado" (v0.3.2)
- [v0.3.1](#v00301) — 2026-09-24 — Desmarcados riscados no PNG + caixa "Itens Não Realizados" (v0.3.1)
- [v0.3.0](#v00300) — 2026-09-24 — Interface a 75% + caixinhas para escolher os itens (v0.3.0)
- [v0.2.5](#v00205) — 2026-09-24 — Pesquisar no histórico por data ou placa (v0.2.5)
- [v0.2.4](#v00204) — 2026-09-24 — Sem espaço acima dos campos da direita (v0.2.4)
- [v0.2.3](#v00203) — 2026-09-24 — Campo Placa (só no histórico) + card direito compacto (v0.2.3)
- [v0.2.2](#v00202) — 2026-09-24 — Histórico: nº de itens + fonte maior (v0.2.2)
- [v0.2.1](#v00201) — 2026-09-24 — Fonte igual à do AI Studio: Inter + JetBrains Mono embutidas (v0.2.1)
- [v0.2.0](#v00200-1) — 2026-09-24 — Publicação (repo público + Release) — v0.2.0
- [v0.2.0](#v00200) — 2026-09-24 — Componentes reais + Exportar PNG + Histórico (v0.2.0)
- [2026-09-24 — quoteLogic integrado + testes de lógica (exemplo Hilux)](#bloco-2026-09-24-quotelogic-integrado-testes-de-logica-exemplo-hil) — 2026-09-24 — quoteLogic integrado + testes de lógica (exemplo Hilux)
- [2026-09-24 — Scaffold do projeto web + build de arquivo único (base do AI Studio)](#bloco-2026-09-24-scaffold-do-projeto-web-build-de-arquivo-unico-ba) — 2026-09-24 — Scaffold do projeto web + build de arquivo único (base do AI Studio)

<!-- INDICE-VERSOES-FIM -->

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

<a id="v23500"></a>
## 2026-12-01 — Revisões mais enxuta, contagem na legenda do Calendário, Histórico no CLAUDE (v0.235.0)

**Causa:** 5 pedidos do usuário: (1) tirar "· último N" do RITMO MÉDIO e baixar os cartões; (2)
play do HSV na altura do "Adicionar à lista"; (3) contagem por tipo na legenda do Calendário;
(4) coluna esquerda de Revisões mais estreita, largura para a tabela; (5) Histórico no CLAUDE.
**Feito:** (1) `RevisoesApp.tsx`: removido o "· último" (o cálculo `ultimoKmPorDia` continua no
parser, só não aparece); cartões `flex flex-col justify-center` → 91 → 76px de altura, os sem
linha extra ficam centrados. (2) play `py-5` (68px) → `h-11` (44px = Adicionar: `py-3` +
`text-sm` 20px). (4) **premissa conferida:** quem prendia a coluna em 574px era o VALOR
"112,2 km/dia" (115px), não a linha pequena (que já quebrava em 2 linhas sem alargar). Para
estreitar sem fonte menor: cartões `xl:grid-cols-[repeat(4,minmax(min-content,1fr))]` + valor
`whitespace-nowrap` — cada cartão no mínimo na largura do PRÓPRIO valor, em vez de 4 partes
iguais pelo maior. Varredura no Chrome (coluna de 600 a 470px, de 2 em 2, com "PASSAGENS
(ÚLTIMAS 3 DE 12)"): mínimo **550** sem vazar, títulos e "21.883 km em 195 dias" em 1 linha →
grade `minmax(552px,1fr)_1034px`, tabela 980 (nome 204→**210**, modelo 200→**216**: HILUX/YARIS
inteiros). Inter é embutida (@fontsource) → medidas valem no Windows. (3) `calendario.ts`:
`contarPorTipo(porDia)` (puro) sobre o MESMO agrupamento do mês que dá o total do topo → inclui
o "+N" e a soma bate por construção. (5) `src/components/BotaoHistorico.tsx` (ícone, estilo e
`onAbrirHistorico` do App — não depende de estado do SISTEMA); SISTEMA e CLAUDE usam o mesmo.
**Gotchas:** (a) 2 botões "Histórico" → 17 consultas `getByRole` nos testes viraram
`getAllByRole(...)[0]` (ambos abrem o mesmo). (b) semear registros de revisão incompletos (sem
`telefone` etc.) derruba a aba Revisões e a página fica em branco (`.trim` de undefined) —
massa de captura precisa do formato completo; registro gravado pelo app sempre tem os campos.
**Validação:** capturas 1280 (barra simulada)/1366/1920 de Revisões: sem rolagem horizontal,
cartões numa linha (76px), play = Adicionar = 44px; calendário dez/2026 com massa fictícia
"28 LEMBRETES" = ORÇAMENTO (1) + PNEUS (0) + REVISÃO (27) com "+3", jan/2027 = 0/0/1; cabeçalho
CLAUDE alinhado (centros iguais). Testes novos: legenda e troca de mês, `contarPorTipo`,
Histórico no CLAUDE (posição, igual ao do SISTEMA, abre o histórico), ritmo/play/cartões.

<a id="v23400"></a>
## 2026-12-01 — Revisões: nome na largura certa, modelo mais largo, PRÓXIMA REVISÃO em 1 linha (v0.234.0)

**Causa:** pedido do usuário: (1) nome do cliente só precisa mostrar ~18–19 letras ("CLAUDIO
AIRTON GRI…"); sobra para o modelo (cortava em "HILUX CD DSL 4X…"); (2) 4 cartões da PRÓXIMA
REVISÃO numa linha; (3) ordem HSV → PRÓXIMA REVISÃO → PASSAGENS; (4) área de texto do HSV 1
linha mais baixa.
**Feito (só `src/revisoes/RevisoesApp.tsx` + teste; nada compartilhado):** colunas 32 | **204**
(nome; era 280) | **200** (modelo; era 158) | 180 | 166 | 176 = **958px**; grade
`xl:grid-cols-[minmax(574px,1fr)_1012px]`. Cartões `grid-cols-2 xl:grid-cols-4`, valor
`text-xl xl:text-lg`, margem `px-2 xl:px-1`, `gap-2 xl:gap-1.5` (abaixo de 1280 tudo como antes,
2×2). Blocos PRÓXIMA REVISÃO e PASSAGENS trocados de lugar (mesmo código, copiar/recolher
iguais). Textarea `h-[190px]` → `h-[161px]` (1 linha = 18px × leading 1,625 ≈ 29px).
**Medidas (Chrome headless, massa fictícia, pior caso "112,2 km/dia", "07/01/2027",
"21.883 km em 195 dias · último 120,5"):** valor dos cartões xl = 116/120/127px (4 numa linha
pediria ~660px à esquerda → modelo com 114px, pior que antes); lg = 104/109/115px. Colunas sem
folga: Revisão 164+16, Ações 158+16, Data 150+16. Em 1280 com barra (~1602px de grade):
574 + 16 + 1012. A linha pequena do ritmo quebra em 2 linhas (cabe bem); "pelo ritmo" cabe.
**Gotchas:** (a) medir texto num `<span>` avulso deu 168px para "CLAUDIO AIRTON GRI…", mas o
`<input>` renderiza com peso 400 e mostrou só "CLAUDIO AIRTON G…" — medir **dentro do próprio
campo** (`input.value = …; input.scrollWidth`) = 184px. (b) tentativa com esquerda 558px (modelo
216) quebrou "112,2 km/dia" em 2 linhas em 1280 — voltou a 574. Título PASSAGENS não precisou mudar.
**Validação:** capturas antes/depois 1280 (barra simulada)/1366/1920: sem rolagem horizontal,
títulos em 1 linha, cartões na mesma linha, nome "CLAUDIO AIRTON GRI…", COROLLA XEI 2.0 FLEX
inteiro, HILUX/YARIS perdem ~1 letra. Teste novo: ordem dos cards, `xl:grid-cols-4`, textarea,
PASSAGENS copiar/recolher.

<a id="v23300"></a>
## 2026-12-01 — Revisões: nome do cliente visível, hora do lembrete no tooltip, card HSV (v0.233.0)

**Causa:** pedido do usuário: na LISTA DE PREVISÕES o nome do cliente aparecia muito cortado
("CLECIO L…", coluna de 118px mostrava ~99px de texto); a hora ("09:00") ao lado do relógio
ocupava espaço em Ações; a coluna esquerda era mais larga que o necessário; e o card
"COLAR PASSAGENS" passa a se chamar **HSV** (sistema da Toyota de onde vem o histórico).
**Feito (só `src/revisoes/RevisoesApp.tsx` + teste; nenhum CSS/componente compartilhado):**
(1) hora removida de Ações — continua no `title` do `BotaoRelogio` ("Lembrete em dd/mm/aaaa
hh:mm", já existia) e no editor; Ações 200 → 176px (conteúdo medido: 158px + padding).
(2) tabela fixa 854 → **992px**, colunas 32 | **280** (nome; era 118) | 158 | 180 | 166 | 176;
no lg (<1280) o nome fica em 150px. (3) grade `xl:grid-cols-[minmax(540px,1fr)_1046px]`: a
esquerda fica com o resto, mínimo 540px. (4) título do card "HSV"; textos de "passagens" em si
(card PASSAGENS (N), "Limpar passagens", placeholder) mantidos; DECISOES + glossário do AGENTS.
**Por que 540/992 e não mais largo:** primeira tentativa (tabela 1064, esquerda mín. 420)
mostrava o nome inteiro, mas quebrava o título "PASSAGENS (ÚLTIMAS 3 DE 4)" em 2 linhas em 1280
(lição da v0.230). Medido no Chrome: o cabeçalho pede 520px (532px com "3 DE 12"). E 1280 no
Windows tem barra de rolagem vertical (~23px CSS com o zoom 0,75), então 1280 entrega ~1602px à
grade: 540 + 16 + 1046 = 1602. O modelo do veículo não ganhou largura (não coube sem quebrar o título).
**Validação:** capturas antes/depois 1280/1366/1920 (+1280 com barra de 17px simulada) com massa
fictícia: sem rolagem horizontal, títulos em 1 linha, nome "CLECIO LUIZ FICTICIO DA SILVA"
inteiro (261px úteis; antes 99), cartões da PRÓXIMA REVISÃO com folga (valor 120px em cartão de
239px no pior caso). Testes: larguras exatas da grade/colunas, hora fora de Ações e no tooltip/
editor, card "HSV" sem "COLAR PASSAGENS".

<a id="v23200"></a>
## 2026-12-01 — Peças na Revisão dentro do RESUMO LÍQUIDO + parcelas 6x em versão nova (v0.232.0)

**Causa:** pedido do usuário logo após a v0.231: (1) o campo Peças na Revisão deve morar no
RESUMO LÍQUIDO, como primeira coisa, com os valores abaixo; (2) parcelas padrão 6x — toda
versão nova deve abrir em 6x (o rascunho mantinha a última escolha entre versões).
**Feito:** (1) campo movido para o topo do card RESUMO LÍQUIDO (WhatsApp ficou sozinho na
fileira). Como o resumo só existe com documento na tela, editar o campo agora **recalcula na
hora** via `trocarPecasDaRevisao` (quoteLogic, pura: mesma fórmula do `processQuote` — peças
saem dos serviços e levam o desconto) e grava no registro da tela
(`atualizarPecasRevisaoHistorico`: `revPecasInput` + 4 totais internos; TOTAL/PNG intactos) e
na base do `registroAbertoRef`. Sem documento, o valor só fica guardado para o próximo gerar.
(2) `salvarRascunho` grava `versao: VERSAO`; `lerRascunho` só devolve as parcelas salvas se a
versão for a mesma — senão 6. Desconto e o resto do rascunho não mudam.
**Validação:** teste novo garante que recalcular na hora = gerar de novo (1.838,52), troca 200
→ desc. 10,00/líquido 1.878,52 com TOTAL igual e registro único; `tests/parcelas_padrao.test.tsx`
(versão antiga/sem versão → 6x; mesma versão → mantém). Captura 1366 do resumo conferida.
**Limite conhecido:** o "+" e as borrachas do CLAUDE zeram o campo (para o próximo cliente) sem
mexer no documento que ainda está na tela — o campo fica vazio enquanto o resumo mostra as peças
do documento antigo, até gerar o próximo. Digitar nele nesse intervalo altera o documento da tela.
**Gotcha:** matar o vite com `ps aux | grep "[v]ite --port"` no MESMO comando que o iniciou
mata o próprio shell (a linha do bash contém `npx vite --port`) — parar em comando separado.

<a id="v23100"></a>
## 2026-12-01 — Revisão aprovada e Peças trocam de lugar, voto sem cópia no CLAUDE, tabela de Revisões fixa (v0.231.0)

**Contexto:** retomada depois que a sessão anterior (OpenCode) caiu por falta de memória.
C (calendário 60%) e D (grade 840px) já estavam publicados na v0.230.0; o A1 (`bc2e809`,
campo único) estava só local.
**A — campo único REVOGADO antes de publicar:** sem "Peças na Revisão", o desconto em peças
deixava de incidir sobre a revisão (o RESUMO LÍQUIDO mudava). O usuário decidiu manter os
DOIS campos e só trocar o lugar: "Revisão aprovada" foi para a fileira Desconto/Parcelas
(onde ficava Peças) e "Peças na Revisão" foi para o lado do WhatsApp. `OrcamentosApp.tsx`,
`rascunho.ts` e os testes do A1 voltaram ao estado de `e7c20ea` (`git checkout` de arquivo,
sem rebase) + troca dos dois blocos. Cálculo, PNG, rascunho e histórico iguais aos da v0.230.
**B — voto V/P/X criava cópia no CLAUDE:** sem Nº, `adicionarAoHistorico` só fundia com
`lista[0]` se TODOS os campos batessem (`mesmosDados`). Reproduzido: gerar → digitar WhatsApp →
V = registro NOVO votado + original sem voto; abrir registro não-topo → V = cópia. No SISTEMA
(PDF) há Nº e a fusão pela chave funcionava — por isso "só funciona no PDF". **Feito:**
`votarNoRegistro` (historico.ts) grava aprovação/naoRealizados/retrato/prévia no id de
`registroAbertoRef` (gerado, aberto ou manual) com o conteúdo congelado; contato só preenche
campo vazio. O id também vai no `orcamento_ultimo_v1` (`registroId`, opcional) para o voto
funcionar depois de reabrir o app. Registro apagado → caminho antigo (não perde o voto).
Teste: `tests/voto_registro.test.tsx` (6 cenários + posição dos campos).
**D — medição real no Chrome headless (CDP via `node --experimental-websocket`):** com a coluna
direita em 840px a tabela ROLAVA em 1280/1366/1920 (wrapper 792/787) e o nome tinha 58px; o
jsdom não mede largura, por isso o teste antigo passava. Larguras naturais: Ok 36, Revisão 180,
Data 166, Ações 174 (+~30 com horário do lembrete). Feito: `table-fixed` + `<colgroup>`
32/118/158/180/166/200 = **854px**, coluna `xl:grid-cols-[minmax(350px,1fr)_908px]`, wrapper
`xl:w-fit`; nome e modelo abreviam com "…" (texto inteiro no `title`), autorizado pelo usuário.
**Validação:** capturas 1280/1366/1920 com massa fictícia + lembrete: sem rolagem, 0 células
transbordando, 5px entre data e botões. C conferido em 1366 (784px, sem rolagem).
**Publicação:** suíte 484/484, typecheck/lint sem erro, build autocontido (0/0). 3 testes antigos
pegavam "o 1º campo 0,00" (`getAllByPlaceholderText('0,00')[0]`) e quebraram com a troca de
lugar → passaram a buscar pelo nome do campo (`getByLabelText`). Captura do card CLAUDE em 1366
conferida. Cópia da v0.230.0 em `/root/backups/` antes de publicar.
**Gotcha:** `pkill -f`/`pgrep -f padrão` dentro do mesmo comando bash casa com o próprio shell e
o mata (exit 144) — usar `ps aux | grep "[v]ite ..."`.
**Gotcha:** `lerUltimoOrcamento` não devolve a `previa` salva (pré-existente, não mexido).

<a id="auditoria-2026-11-30"></a>
## 2026-11-30 — Auditoria de estrutura + limpeza de dados de clientes (sem versão)

**Causa:** pedido de auditoria de estrutura/documentação. Achados: repo PÚBLICO com 6 PDFs
de orçamento reais (2 com CPF + e-mail de pessoa física) e 4 PNGs na raiz, enviados pelo
"Add files via upload" do GitHub; `tests/sistema_extracao.test.ts`/`sistema_card.test.tsx`
com 5 nomes reais de clientes + 1 CPF; `AGENTS.md` parado na v0.204 (caminho errado,
link para `ideias/prospeccao-propria.md` que nunca existiu no repo, 9/5 temas vs 10 reais,
aba Calendário ausente); README citando a aba Whats; rollback não documentado.
**Feito:** backup `git bundle` em `/root/backups/` → `git filter-repo` removendo os 10
arquivos de TODO o histórico + `--replace-text` trocando nomes/CPF/e-mail mascarado por
fictícios → force push de `main` e das 243 tags (Releases e assets intactos; link fixo 200).
Amostras movidas para `amostras/` (no `.gitignore`). `AGENTS.md` reescrito (~200 linhas:
mapa, glossário — "CLAUDE" é card —, regras, fluxo); antigo em `docs/AGENTS-legado-v0.204.md`.
Novos: `OPERACAO.md` (publicar, rollback por `gh release edit --latest`, tabela de erros),
`DECISOES.md`, `PENDENCIAS.md`, skill `.claude/skills/publicar-orcamento/`. Título duplicado
da v0.223.0 aqui no diário removido.
**Validação:** `sistema_extracao` + `sistema_card` 45/45 com os dados fictícios;
`git log --all -G` sem nenhum dos nomes/CPF; nenhum `.pdf` no histórico; link fixo 200.
Código do app e `dist` não mudaram (sem versão nova, sem Release).
**Gotcha:** commits antigos podem continuar abrindo por SHA no GitHub até a limpeza interna
deles (ver PENDENCIAS). Clone/fork antigo teria os dados — havia 0 forks.

<a id="v23000"></a>
## 2026-11-30 — Revisões: título em 1 linha e data completa (v0.230.0)

**Causa:** na v0.229.0 (grade 340px) o título "COLAR PASSAGENS" quebrava em 2
linhas (precisa de 229px, a coluna entregava ~226px) e o campo de data cortava
o último dígito (`w-[132px]` insuficiente para o controle nativo).
**Feito (só `src/revisoes/RevisoesApp.tsx` + ajuste no teste):** grade
`lg:grid-cols-[350px_minmax(0,1fr)]` (mínimo que comporta o título sem tocar em
componente compartilhado; PRÓXIMA continua legível) e campo Data Previsão com
`w-[150px]`; teto da tabela medido em 781px (pior caso) contra 806px úteis em
1280px. **Validação:** suíte cheia + `typecheck`/`lint` limpos; capturas
1280/1366/1920/390 com massa fictícia (worst-case incluído); sem rolagem
horizontal em 1280+, sem reticências na revisão, data completa. Chaves do
localStorage inalteradas.

<a id="v23000"></a>
## 2026-11-30 — Calendário mais estreito (v0.230.0)

**Causa:** calendário ocupava 80% da tela; pedido: ~60% com quadrados menores.
**Feito (só `src/calendario/CalendarioApp.tsx`):** container `w-[92%] sm:w-[80%]
lg:w-[60%]` (60% no desktop; no celular mantém a largura de antes para não
piorar a leitura) e dias de `min-h-[58px]` para `min-h-[44px]` (piso: dias
cheios crescem sozinhos; `index.css` com regra `cal-orcamento` por tema não foi
tocado — as classes novas valem só nesta aba via `data-calendario`).
**Validação:** teste novo `tests/calendario_largura.test.tsx` (falhava antes,
passa depois); capturas 1280/1920 antes/depois com a mesma massa fictícia
(números, pílulas e "+N" legíveis; sem rolagem horizontal). Chaves do
localStorage inalteradas (aba só leitura).

<a id="v22900"></a>
## 2026-11-30 — "+" limpa peças, trava do PNG bruto e lista sem rolagem (v0.229.0)

**ITEM 1 — + do CLAUDE limpa Peças na Revisão:** o botão (`OrcamentosApp.tsx:657`)
limpava lista/revisão/telefone mas esquecia `revPecasInput` (idêntico desde a
v0.223.0; peças mudou para o card CLAUDE na v0.224.0 sem atualizarem o botão —
não é regressão). Adicionado `setRevPecasInput('')` (+ `aria-label` nos inputs
de peças/desconto, que não tinham). Teste `claude_limpar.test.tsx` novo:
falhava antes, passa depois. DECISOES corrigido (borrachas/ borracha do CLAUDE
não restauram padrão — só o manual) e pendência registrada (manual vaza
`ajustesManuais`/`revDesc`/`revDados`, sem mexer).
**ITEM 2 — trava do PNG bruto:** `revPecasInput` alimenta só a margem interna
(`totalPecasGeral`/desconto/líquido, `quoteLogic.ts:307-312`); o PNG mostra o
bruto (revisão + adicional) e nunca teve linha de peças/desconto — por desenho.
Teste `resumo_bruto.test.tsx` novo trava isso (TOTAL = revisão + adicional;
RESUMO LÍQUIDO mostra a margem). DECISOES: peças é parte da revisão; essa
combinação (peças maior que a revisão) é incoerente.
**ITEM 3 — grade/lista (detalhes abaixo).

**Causa:** com a grade 1fr/1fr a tabela (mín. ~1130px) estourava a coluna e as
colunas Revisão/Data/Ações ficavam fora da vista. Medição real no headless:
mínimo da tabela ~810px; disponível em 1280px = 816px (só com a coluna
esquerda em 340px).
**Feito (só `src/revisoes/RevisoesApp.tsx`):** grade
`lg:grid-cols-[340px_minmax(0,1fr)]` (KPI boxes com `px-2` para a data caber;
legíveis, conferido em print); células `px-2`, coluna Ok `w-9`, Cliente `w-[110px]`
(nome/telefone `w-full min-w-0`, cortados no campo), Veículo `w-[170px]` com
modelo com `truncate` + `title` (só revisão/ritmo são protegidos de reticências,
conforme pedido) e chassi em 2ª linha, Revisão em 3 linhas curtas sem quebra,
Data `w-[132px]`, Ações `justify-end gap-1`; thead com AÇÕES à direita e caixa
escura da sub-aba com contador "Exibindo N de M registros" (dourada só aqui).
**Não coube:** fallback não foi preciso — 1280/1366/1920 sem rolagem e 390 com
rolagem só dentro da tabela (a rolagem de página no mobile é pré-existente, do
header). **Gotcha:** `setState` com updater (`(a) => ...`) nos toggles da lista
não aplicava neste headless (mesmo código funcionava nos cards + jsdom);
trocado por forma direta com a mesma semântica de alternar — verificado que
nota/lembrete abrem/fecham. **Validação:** suíte cheia + `typecheck`/`lint` limpos; capturas
1280/1366/1920/390 com a mesma massa fictícia, antes/depois; prints conferidos
(linhas ~62px, sem corte, PRÓXIMA legível). Chaves do localStorage inalteradas.

<a id="v22800"></a>
## 2026-11-30 — Lista de Previsões em tabela densa (v0.228.0)

**Causa:** lista era cards empilhados (~150px por item); referência "Planilha /
CRM densa" da Gemini adaptada à estrutura e à paleta do app (não copiada).
**Feito (só `src/revisoes/RevisoesApp.tsx` + testes):** tabela com thead em
maiúsculas pequenas e 6 colunas (Ok | Cliente & Telefone | Veículo & Chassi |
Revisão & Ritmo | Data Previsão | Ações à direita), linhas ~58px com hover
âmbar sutil e `overflow-x-auto` contido no card; nome/telefone seguem `<input>`
editáveis, sem borda e sem fundo (borda/realce só no hover/foco), cortados na
largura da coluna; botão copiar-chassi (novo, pedido: ícone discreto + feedback
"Chassi copiado" no próprio botão); critério (pelo ritmo/limite) na linha de
telemetria entre parênteses; selo `Rev. 04 · 41.163 km` + sub-linha
(Últ./km/ritmo); data só o campo; ações = nota (azul se preenchida) + WA +
relógio + hora + excluir; sub-abas em caixa escura com ativa dourada
(`bg-amber-400`, só nesta lista) + "Exibindo N de M registros" à direita;
nota/lembrete em `<tr colSpan={6}>`; destaque do sino em outline + fundo âmbar
(`outline` em `tr` validado no headless); chamado acinzenta; `data-revisao`,
`data-destaque` e todos os `aria-label` intactos. Modelo continua o texto
cheio do portal (sem abreviação inventada — difere do print, que mostra curto).
**Achado:** `setState` com updater (`(a) => ...`) nos toggles de nota/lembrete
não aplicava dentro das novas `<tr>` no Chromium de validação (mesmo código
funcionava nos cards + jsdom); trocado por forma direta com mesma semântica
de alternar — verificado que os editores abrem/fecham. **Validação:**
`tests/revisoes_lista.test.tsx` novo (6 colunas, `tr[data-revisao]` por item,
`aria-label`s, copiar-chassi, abas douradas, contador, Ok→Contatados;
FALHAVA antes — sem tabela) + ajustes em `revisoes_destaque`/`app_smoke`
(helpers afirmavam cards/`1 de 1`); suíte 473/473, `typecheck`/`lint` limpos;
prints antes/depois desktop + estreita com a mesma massa fictícia. Chaves do
localStorage inalteradas.

<a id="v22700"></a>
## 2026-11-30 — SISTEMA minimizável (sem reset do salvo) + Imprimir no Tire Flyer (v0.227.0)

**ITEM 1 — SISTEMA minimizável:** `NeonCard` já tinha o modo controlado
(`collapsible` + `aberto` + `onAlternar`, mesma setinha/animação de AJUSTE e
RESUMO) — o `SistemaCard` só não usava. Novas props `sistemaRecolhido` /
`onAlternarSistema`, ligadas ao `colapsados.sistema` (padrão aberto).
`colapsados.ts` ganhou a 5ª chave SEM resetar o salvo: `ehValido` aceita o
formato antigo (4 chaves, `sistema` ausente → abre) e só o inválido de verdade
volta ao padrão. Minimizar desmonta só o conteúdo (cabeçalho + botões +
setinha ficam; file inputs do header continuam montados); estado/rascunho
preservam tudo; gerar/play lê estado, imune à visibilidade.
**Validação:** `tests/sistema_colapsavel.test.tsx` novo (5 testes: alternar,
campos somem/botões ficam, digitado sobrevive, persistência, migração 4 chaves
com ajuste fechado + sistema aberto, inválido volta ao padrão) + suíte cheia.

**ITEM 2 — Imprimir no Tire Flyer:** botão `Printer` (lucide) ao lado do
WhatsApp (`p-4 rounded-xl`, azul como o imprimir dos orçamentos,
`aria-label="Imprimir"`); clique gera o PNG do `flyerRef` pelo `exportarPng`
atual e imprime a IMAGEM (padrão `area-impressao` dos orçamentos: `decode`
→ `print`, limpeza no `afterprint`, `alert` com flyer vazio). Sem CONTATO
(fora do `flyerRef`). CSS em `index.css` 100% escopado em
`[data-impressao-flyer='imagem']` (nada global muda; `@page` intacto):
esconde `.tela-flyer`, mostra `.area-impressao-flyer` com `max-width: 190mm` /
`max-height: 277mm` (área útil A4 10mm), `break-inside: avoid` e
`print-color-adjust: exact`. Proporção medida no PNG real (layout clássico):
6 linhas = 1500×4122 (L/A 0,364) → **100,8×277mm**; 12 linhas = 1500×7364
(L/A 0,204) → **56,4×277mm** — contain em 1 página (não dá para encher os
190mm de largura sem cortar/distorcer; o flyer é alto e estreito). Cores saem
como raster (independem de "gráficos de fundo"); cabeçalho/rodapé do Chrome
só se tiram na caixa de diálogo; impressora física não testada (só PDF).
**Validação:** `tests/flyer_imprimir.test.tsx` novo (3 testes: posição/attrs,
clique → `window.print` no fallback, vazio avisa) + suíte cheia + PDF A4 de
1 página conferido (só o flyer, centralizado).

**Versão `0.227.0`.** Chaves do localStorage inalteradas (só ganhou a 5ª chave
do colapsado, com migração sem reset).

<a id="v22600"></a>
## 2026-11-27 — Resumo financeiro anti-sobreposição (nowrap + leading + fonts.ready) (v0.226.0)

**Causa:** relato de rótulos sobrepostos no PNG/impressão (arquivo do usuário na
v0.223.0). Com os mesmos dados (1838,52 + 790,26, 10x = 2628,78) NÃO reproduziu
aqui em nenhum caminho (prévia DOM, PNG exportado, Ctrl+P em largura de papel,
v0.223.0 e v0.225.0 idênticos a menos do timestamp; Inter/DejaVu/Archivo Black
como reserva, viewport desktop/mobile/papel). Fragilidade real encontrada no
SVG do `toSvg`: alturas computadas fixas embutidas (ex.: `height: 33px` na
docinfo) + caixas de linha apertadas (`leading-[1.1]`, `leading-none`) — se o
raster usar outra fonte que a do layout, o texto pode vazar/sobrepor.
**Feito:** linhas do resumo com rótulo `whitespace-nowrap shrink-0` + valor à
direita `whitespace-nowrap` + `gap-6` + `space-y-0.5→1.5`; `Total:` e totais de
não aprovados/geral com `leading-tight` (+nowrap); docinfo com `leading-snug`;
`await document.fonts.ready` (timeout 3s, try/catch) no início do `exportarPng`
— sem ele, clique rápido podia medir o clone na reserva. Não foi preciso
`fontEmbedCSS` explícito: o lib já embute as 3 faces Inter (data-URL) — verificado
no SVG. Versão `0.226.0`.
**Validação:** `tests/resumo_overlap.test.tsx` novo — FALHAVA antes (3/3, sem
nowrap/leading apertado) e PASSA depois; suíte 459/459; `typecheck`/`lint`
limpos. Matriz 7 casos (10x, 6x, 1x, sem revisão, só revisão, 12.345.678,90, 12
itens) × 3 caminhos (prévia, PNG real, print) × fonte normal/reserva forçada
(Archivo Black global): zero sobreposição e zero quebra em todos (14/14).
PNG vs v0.223.0: mesma largura (2688), altura +72px (+24 CSS px, só o respiro);
tabela/cabeçalho pixel-idênticos acima da docinfo. Prints dos 3 caminhos × 2
fontes anexados no relatório. Chaves do localStorage inalteradas.

<a id="v22500"></a>
## 2026-11-27 — WhatsApp no Tire Flyer + MENU DADOS de 170px (v0.225.0)

**Causa:** flyer pronto exigia copiar o número do CONTATO à mão; MENU DADOS de
210px deixava sobra à direita (centro com 680px no desktop cheio).
**Feito:** botão verde acima do preview do flyer (fora do nó `data-saida`,
`print:hidden`), mesmas classes/title-padrão e `abrirWhats(telefone)` do
`QuoteTable` com o telefone do CONTATO; sem lógica nova (só `telefone.ts` +
`IconeWhatsApp`). Nome acessível próprio (`Conversar no WhatsApp (flyer)` —
jsdom ignora o `display:none` da aba inativa e o `getByRole` duplicado quebrava
3 suítes; em produção/Playwright não há conflito, mas o nome único segue a
convenção e facilita o teste novo). Grade `210px→170px` (logo do header junto);
centro `680→720px` no desktop cheio (`+40px` no CLAUDE/SISTEMA); direita 386px,
prévia 896px/escala .43 e PNGs intactos. Selo `v0.225.0`.
**Validação:** suíte 456/456 (inclui `tests/flyer_whats.test.tsx` novo: vazio
desabilita, válido abre `wa.me/5551999999999`, botão fora do nó de saída);
`typecheck`/`lint` limpos (só warnings padrão); CDP 1366: grade
`170px 686px 386px`, imprimível 896px, wa.me idêntico nas duas abas, botão acima
do flyer (`bottom 118 < top 131`); flyer PNG antes/depois byte-idêntico
(1500×3978, 0 pixels); orçamento PNG mesmas dimensões (2688×2082, dif só na
faixa Y 1026–1054 = linha da data/hora); menu 170px com PEÇAS/O.S'S/BUSCAR/
MEMÓRIA/CASOS/E-MAILS/SERVIÇOS inteiros (nome absurdo trunca com `…` sem quebrar);
mobile 390px sem regressão (908→878, sobra pré-existente do header); `dist`
autocontido; prints desktop das duas abas. Chaves do localStorage inalteradas.

<a id="v22400"></a>
## 2026-11-27 — Fim do card APROVADO E DESCONTO, prévia a 0,43 e fileira sem "+" (v0.224.0)

**Causa:** card APROVADO E DESCONTO duplicava o GERAR (mesmo `gerarDasListas`) e a fileira tinha "+" redundante com o estado vazio.
**Feito:** Desconto+Parcelas e Peças na Revisão no CLAUDE (linha 2, 3 colunas); Play removido (equivale ao GERAR); borracha "Limpar revisão, peças e ajuste" no header do CLAUDE (mesmo handler: zera revisão/peças/ajuste); "+" da fileira removido, "Novo orçamento manual" no header do CLAUDE (FilePlus violeta; "Usar no orçamento manual" do SISTEMA não cobre: só preenche a lista, não abre doc limpo); frase do WhatsApp removida; prévia 0.5→0.43 (escala + holder/pilha 448→386px, print 100% atualizado); v0.224.0.
**Validação:** typecheck + lint limpos; suíte 454/454; `getComputedStyle` 896px; PNG baixado 2688×2394 idêntico ao de antes; fileira de 7 em 1 linha (desktop, zoom .75); prints antes/depois desktop+mobile.

<a id="v22300"></a>
## 2026-11-26 — Cliente fora do PNG, OXI literal e borracha "+" no CLAUDE (v0.223.0)

**Causa:** linha "Cliente:" era a única com dado do cliente no PNG; OXI expandia
em 3 pontos (`normalizarOxi` direto, ramo `manterVerbos` e `parseListaItens`).
**Feito:** linha removida do `#printable-quote` (relatório/histórico mantêm o
nome); `oxiLiteral?: true` nos registros novos + `processQuoteDoRegistro`
(total/relatório/V-X idênticos nos antigos, que expandem; exceção do flag no
só-chassi para não duplicar); borracha do CLAUDE virou `+` violeta
(`aria-label` "Limpar lista, revisão e WhatsApp") limpando lista+revisão+fone
(mesmo estado do Telefone do sistema; resto intacto).
**Validação:** PNG antes/depois (só a linha some; tabela e resto iguais);
`getComputedStyle(#printable-quote).width === '896px'`; jsdom (OXI literal no
novo, antigo intacto em reabrir/V-X/relatório/Ver itens, borracha nos 3 campos
preservando o resto) + suite cheia passando; `typecheck`/`lint` limpos; `dist`
autocontido; CDP desktop (Duna) e celular. Selo `v0.223.0`.

<a id="v22200"></a>
## 2026-11-26 — Coluna direita de 448px + Revisão aprovada no CLAUDE (v0.222.0)

**Causa:** prévia de 448px centralizada numa coluna de 526px deixava folgas
desiguais com os cards; Total Revisão morava longe do CLAUDE.
**Feito:** pilha direita `xl:w-[448px]` (centro ganha o espaço; prévia preenche
exato, escala .5, layout 896px intacto); campo Revisão aprovada movido para o
CLAUDE ao lado do WhatsApp (`grid-cols-1 sm:grid-cols-2`, mesmo estado,
máscara/validação/borracha próprios; borracha do APROVADO continua limpando a
revisão + ajustes, sem tocar em lista/telefone).
**Validação:** `getComputedStyle(#printable-quote).width === '896px'`; fileira de
8 botões em 1 linha nos 448px; PNG antes/depois do mesmo orçamento (7 linhas,
8.580,05) com dimensões e quebras iguais (só timestamp); impressão igual
(defasagem de 6mm já aceita na v0.220.0); jsdom (ordem, espelho, borrachas,
Total Revisão preservado) + suite cheia passando; `typecheck`/`lint` limpos;
`dist` autocontido; CDP desktop (Duna) e celular. Selo `v0.222.0`.

<a id="v22100"></a>
## 2026-11-26 — Prévia menor (0,5, holder 448px) + telefone dentro do CLAUDE (v0.221.0)

**Causa:** prévia a 0,59 enchia a coluna demais; telefone em card próprio
ocupava a pilha direita. Layout interno segue 896px, então o PNG não muda.
**Feito:** escala fixa 0,5 com holder 448px centralizado (sai o cálculo
dinâmico); campo WHATSAPP virou bloco do CLAUDE (mesmo rótulo pequeno dos
demais, mesmo estado/validação/botão/aviso; borracha limpa só a lista —
telefone fica); card da direita removido (APROVADO sobe).
**Validação:** `getComputedStyle(#printable-quote).width === '896px'`; PNG
antes/depois do mesmo orçamento com dimensões e quebras iguais (só timestamp);
impressão igual (só +6mm herdados da v0.220.0, sem regra nova); jsdom (ordem,
campo no CLAUDE, espelhamento, borracha preserva fone) + suite cheia passando;
`typecheck`/`lint` limpos; `dist` autocontido; CDP desktop e celular. Selo `v0.221.0`.

<a id="v22000"></a>
## 2026-11-26 — Layout: CLAUDE no topo da esquerda; botões + prévia na direita (v0.220.0)

**Causa (medida no código):** o clone do PNG copia a largura do nó ao vivo
(`prepararClonePng` fixa `clone.style.width` no computado) — mover a prévia para
uma coluna estreita mudaria as quebras de linha do PNG. Grade foi para
`210px | 1fr | 526px` (centro ~506px).
**Feito:** CLAUDE acima do SISTEMA; fileira de botões + prévia (com o
`id="result-section"`, scroll e regras de impressão intactos) abrindo a pilha
direita; layout travado em 896px só no desktop (`screen and (min-width:1280px)`,
origem em cima-à-esquerda) com escala do holder (`largura/896`, ~0,59) e mesma
escala .5 fora do xl; `print:hidden`/`ui-compacta` saíram do grid para
aside/centro/faixa dos cards (prévia e impressão intactas); mobile empilha na
ordem pedida sem mudar nada.
**Validação:** `getComputedStyle(#printable-quote).width === '896px'` no desktop
(escala 526/896 = 0,587); PNG exportado antes/depois do mesmo orçamento (7 linhas,
8.580,05) com dimensões iguais (2688×2706) e só o timestamp diferindo; PDF de
impressão com a imagem idêntica no mesmo tamanho (seletor de impressão com
`#result-section` nunca casou — o `data-impressao` fica abaixo dele no DOM — então
o `mt-6` antigo sempre vazou; sem ele o doc começa 6mm acima, sem mudar nada
no conteúdo); jsdom (ordem das colunas + bloco na pilha de 526px) + suite cheia
passando;
`typecheck`/`lint` limpos; `dist` autocontido; CDP desktop (Duna) e celular.
Selo `v0.220.0`.

<a id="v21900"></a>
## 2026-11-26 — Card vira CLAUDE: sai o campo da revisão, Total Revisão volta a manual (v0.219.0)

**Causa:** campo B (revisão) preenchia o Total Revisão sozinho — o pedido é
manual de novo (como antes do COLAR ITENS); título passa a CLAUDE.
**Feito:** removidos campo B, resumo B, auto-preenchimento da revisão, estado
`listaRevisao` e textos; GERAR usa só o Total Revisão digitado (B vazio =
comportamento único agora); `listaRevisao` some da escrita mas continua lida —
rascunho/registros antigos com o campo abrem sem quebrar e o dado passa intacto
(`fundirRegistro` preserva; `manterVerbos`/recalculos intactos).
**Validação:** jsdom (`colar_itens`: Total Revisão manual preservado 500,00,
rascunho antigo com `listaRevisao` intacto, registro com `listaRevisao` abre e o
voto preserva + `lista_itens`/`app_smoke`/`colapso`/`caret` adaptados: CLAUDE
presente, B ausente) + suite cheia 446 passando; `typecheck`/`lint` limpos;
`dist` autocontido; CDP desktop (card novo) e celular. Selo `v0.219.0`.

<a id="v21800"></a>
## 2026-11-26 — COLAR ITENS substitui os manuais: lista TAB vira orçamento (v0.218.0)

**Causa (medida no código + executada):** DESCRIÇÃO/PEÇAS exigiam dois textos
crus com ids casados; `removerPalavras` tira TR/TROCAR/TROCA em qualquer posição
(medido: "KIT TROCA RAPIDA"→"KIT RAPIDA", "RETROCAR JUNTA"→"REJUNTA"); desconto
só morde peças (medido: tudo-serviço líquido 8.530,05 vs com-peça 8.259,09 —
TOTAL 8.580,05 idêntico, desconto nunca entra no TOTAL).
**Feito:** card COLAR ITENS (A adicional + B revisão, soma de B preenche o Total
Revisão, vazia não altera; resumo vivo + inválidas com motivo + confirm para
gerar só válidas; regra posicional do nº + descarte sempre em TAB 3-col;
OXI expande, maiúsculas); conversão p/ formato interno alimenta o pipeline
(processQuote intacto p/ registros antigos); `manterVerbos` + helper
`processQuoteDoRegistro` (Ver-itens/V-X/relatório); transferência do SistemaCard
preenche A; manual vazio é preenchido no lugar; rascunho migra o bruto antigo;
DESCRIÇÃO MANUAL removida (PEÇAS virou COLAR ITENS).
**Validação:** jsdom novos (`lista_itens` 14, `colar_itens` 13: exemplo 8.580,05,
A 5.907,70/B 2.672,35, inválida+confirm, vazio, B opcional, manual-vazio
preenche, transferência, migração) + app_smoke/colapso/caret adaptados
(totais peças/serviços/líquido refletem tudo-serviços) + suite cheia 446
passando; `typecheck`/`lint` limpos; `dist` autocontido; CDP antes/depois
(desktop; celular igual, sem mudança de layout). Selo `v0.218.0`.

<a id="v21700"></a>
## 2026-11-26 — Segundo × (apaga de vez + Desfazer), botão "+" manual e telefone à direita (v0.217.0)

**Causa (medida no código):** o botão WhatsApp do documento já abria `wa.me`
(`abrirWhats`, sem texto) — só faltava o número, pois o layout novo mascara o
telefone (`******`); os botões da fileira usam cores literais remapeadas pelo
`@theme inline` no Duna (`bg-blue-600`→marinho `#1B2033`, `bg-slate-600`→oliva),
então `slate-800` no "+" seria bege-claro quase invisível; `aplicarPrevia`
mantinha no resumo itens fora da prévia (o resumo negativava após o apagar).
**Feito:** segundo × ao lado da "–" (só na linha excluída, `data-ui`, fora do
PNG, renumeração/totais automáticos) com toast Desfazer ~6s (padrão
`DadosApp`, fora do `ui-compacta`); botão "+" violeta (`bg-violet-600`,
`#7c3aed` literal — difere das seis no Duna e no padrão) primeiro na fileira +
atalho quando sem documento (perfil novo), abre manual limpo (item 1 vazio,
revisão 0, 6x, contato zerado) sem `confirm` e com aviso rápido; linha vazia
fora do PNG + `alert` se tudo vazio; card WHATSAPP DO CLIENTE no topo da pilha
direita espelhando o mesmo estado (fora do PNG); telefone tira zero inicial e
exige DDD 11–99; manual entra no histórico (`manual: true`, badge, busca,
sempre novo); `aplicarPrevia` agora manda no conjunto de linhas E nos totais
(soma do que ficou + revisão).
**Validação:** jsdom novos (`linha_manual` 12, `orcamento_botoes` 8: dois ×,
Desfazer, "+", aviso, guarda de vazio, telefone válido/inválido, PNG sem fone)
+ `telefone` (+3: zero inicial, DDD) + suite cheia 421 passando;
`typecheck`/`lint` limpos; `dist` autocontido; CDP desktop (Duna) e celular.
Selo `v0.217.0`.

<a id="v21600"></a>
## 2026-11-24 — Data da Revisões não é mais apagada pelo destaque; item entra pinado (v0.216.0)

**Causa (medida no navegador; 3 hipóteses do relato refutadas):** HIP-1/2/3
negadas — campo, conversão ISO↔pt-BR, troca de aba e reload preservam a data
em desktop e celular. O apagão real: o clique no aviso/sino (`destaqueId`)
fazia `setDataIni('')` + `salvarUltimaBusca('')` (input "" e storage null
medidos logo após o clique).
**Feito (`RevisoesApp`, só ele):** efeito destaque não toca mais na data nem
no storage (busca transitória continua limpando); foto do filtro no clique e
o item destacado entra em `listaVisivel` (na ordem geral, anel âmbar) mesmo
fora do filtro; o pin solta ao mudar data/busca; contador "X de Y" soma o
pinado fora do período. Layout, abas, PNG, cálculos, filtros e dados intactos.
**Validação:** jsdom novo (`revisoes_destaque`, 4 testes) + matriz e2e CDP
(escolher/limpar/trocar aba/reload/meses-anos + clique no popup, desktop e
celular) + suite cheia 398 passando; `typecheck`/`lint` limpos. Selo `v0.216.0`.

<a id="v21500"></a>
## 2026-11-23 — Cursor na edição do item não pula mais ao fim (v0.215.0)

**Causa (medida no navegador, cenário do relato):** caret em 9 + tecla `s` →
valor certo no meio (`...DAs...`, sem maiusculizar ao vivo) mas caret em 29;
2ª tecla, seta e `çãé` iam ao fim. Não era reescrita do valor: a `ref`
inline de `CelulaTexto`/`CelulaValor` (`focus()` + caret ao fim) é recriada a
cada render, e cada tecla re-renderiza o pai (commit imediato) — o React a
re-disparava e forçava o fim.
**Feito:** flag em `useRef` (`focouAbertura`, zerada ao abrir e ao terminar):
foca e posiciona no fim só na abertura; re-renders não tocam no caret.
**Validação:** jsdom novo (`quote_caret`: 2ª tecla no meio, refoco pós-blur,
valor) + CDP desktop e celular (digitar/apagar/colar/setas/`çãé`, caret
medido a cada passo, tudo no lugar) + suite cheia 394 passando;
`typecheck`/`lint` limpos. Layout, PNG, cálculos e `processQuote` intactos.
Selo `v0.215.0`.

<a id="v21400"></a>
## 2026-11-23 — Tela: vão PEÇAS MANUAL → botões de 56 px para 24 px (v0.214.0)

**Causa (medida no DOM via CDP, 4 estados × 2 viewports):** o vão era
integralmente o `mt-14` (56 px) do `#result-section` — sem `min-height`,
altura fixa, desnível de coluna ou elemento invisível na faixa (só ancestrais
+ brilho decorativo `absolute`). No mobile a faixa tem a coluna direita
empilhada (conteúdo, não buraco).
**Feito:** 1 classe em `OrcamentosApp.tsx` (`mt-14` → `mt-6`), sem altura
fixa/min-height. `QuoteTable`, `exportarPng`/gêmeo e CSS de saída intactos
(diff de 1 linha). Desktop 56 → 24 px nos 4 estados; mobile 776 → 744 px
(conteúdo íntegro, sem corte/sobreposição). Suite cheia 391 passando;
`typecheck`/`lint` limpos. Selo `v0.214.0`.

<a id="v21300"></a>
## 2026-11-23 — PNG compacto: gêmeo off-screen com respiros menores (v0.213.0)

**Causa (medida no PNG real, CDP headless):** sem altura fixa/min-height/flex
esticando — o `#printable-quote` já acompanha o conteúdo (633 px com 1 peça,
1101 px com 10). O "vão" era a soma dos respiros fixos do cartão (`sm:p-10`,
`mb-4`, `mb-2`s, `mt-4`, cantos `2rem`), que num doc curto dominam a altura.

**Ajuste de mecanismo:** o 1.11.13 não tem `onClone` (confirmado no `src/` do
pacote) — em vez disso o `exportarPng` clona para um gêmeo off-screen
(`prepararClonePng`: mesma largura, estado dos campos sincronizado, classe
`png-compacto`, esconderijo no invólucro para não vazar posição para o SVG) e
captura o gêmeo. Primeira tentativa com o esconderijo no próprio gêmeo saiu
com PNG 100% em branco (posição fixa serializada desloca a pintura) —
corrigido e pego por inspeção de pixels. Regras só-respiro em `index.css`
escopadas `#printable-quote.png-compacto` (sem altura/min-height/fonte);
vazia mantém cabeçalho + `tfoot`. Tela, preview, valores, ordem e tema
intactos (flyer segue o caminho direto de antes).
**Validação:** 4 PNGs reais (0/1/10/completo) medidos + vistos: alturas 1707,
1707, 3111 e 2061 px (pixelRatio 3; −192 px em todos vs. antes), sem vão nem
corte. Suite cheia 391 passando; `typecheck`/`lint` limpos. Selo `v0.213.0`.

<a id="v21200"></a>
## 2026-11-23 — Recolher DESCRIÇÃO/DADOS/AJUSTE/RESUMO com persistência (v0.212.0)

**Feito:** botão minimizar nas 4 áreas (só cabeçalho quando recolhida, sem espaço
vertical extra). DESCRIÇÃO/DADOS (SistemaCard): seta `⌄`/`›` à direita do rótulo,
na cor do rótulo (`text-slate-500` normal + foco, `currentColor` visual). AJUSTE e
RESUMO (NeonCard `collapsible` controlado): botão por último à direita, depois do
limpar. Estado em `orcamento_colapsados_v1` (lembra ao recarregar; entra no backup);
sem botão global. Recolher nunca apaga o digitado (textareas controladas) e o
RESUMO segue calculado (`visivel` intacto).
**Validação:** 8 testes novos (`colapsados` + `orcamento_colapso`: recolhe/abre as 4
sem perder dados, resumo certo, cor da seta, ordem do botão, persistência) +
suite cheia 388 passando; `typecheck` limpo, `lint` sem erros; capturas desktop +
360dp (aberto × recolhido) sem corte/sobreposição. Selo `v0.212.0`.

<a id="v21100"></a>
## 2026-11-23 — Complementar detalhado: peças + MOs por bloco (v0.211.0)

**Problema (JBV-2I88.pdf):** o complementar gerava 1 `Serviço` por bloco com o
Total do Serviço — as peças sumiam do PEÇAS MANUAL e não dava para editar, além
do desconto em peças não incidir (tudo ia como serviço) e o bloco só-MO
(Retifica, sem "Código Peça") ser ignorado.

**Feito (`sistema/extracao.ts`):** `extrairComplementar` agora emite 1 `Peça` por
peça + 1 `Serviço` por MO com o mesmo id do bloco
(`parsePecaComplementar` tira o `|N`, guarda qtd/unit/total;
`parseMoComplementar` guarda tempo/custo; `juntarMoQuebrada` junta
`GUN126L85009` + `1` → `GUN126L850091` e `GUN126L47302` + `5` →
`GUN126L473025`). JBV vira 22 linhas / 7 itens (soma 6.427,11 + inicial
2.339,72 = 8.766,83) e a Retifica aparece. Sem linhas legíveis (texto cru),
cai no total como antes. Soma e layout de saída intactos.

**Validação:** 42 extração + 45 card/sistema passam; `typecheck` limpo, `lint`
só warnings conhecidos; `dist` autocontido. Selo `v0.211.0`.

<a id="v21000"></a>
## 2026-11-21 — Tema Duna (v0.210.0)

**Feito:** 10º tema (`duna` em `tema.ts` + `OPCOES` + bloco CSS + `claro` no App):
fundo #F4EEE3, cartões #EAE3D4, campos #FBF8F1, texto #1B2033, primário marinho com
texto claro, destaque dourado #E9A23B (só decorativo), títulos Fraunces (+itálico
via `em`, sem uso no markup hoje), foco marinho com anel laranja, erro #B3352B
(texto; sem borda de erro em campo — não existe no app), pastéis de histórico/
relatório, menu-dados marinho, chapado sem neon. Todos os contrastes de texto
medidos ≥4,5 (placeholder #7E6E55 4,66; suave #5B6274 4,77+; lista no bloco).
**Validação:** screenshots 360 + desktop (azul × duna), PNG antes/depois com
relógio fixo: **0 pixels diferentes** (PIL). **374 passam**; `typecheck` limpo,
`lint` sem erros. Selo `v0.210.0`.

<a id="v20900"></a>
## 2026-11-21 — Parcelamento N × valor com teto + descrição do item novo editável (v0.209.0)

**Feito:**
- `calcularPrevia(previa, sel, n)`: parcela única = teto(TOTAL/N) no centavo
  (`ceil(x*100 - 1e-6)/100` — exato como 4395,87/3 fica 1465,29; 4395,88/3 vira
  1465,30); TOTAL intacto (revisão + adicional). Linha `N × valor`, rótulo
  `PARCELAMENTO (NX)`, lendo o `parcelas` do estado (padrão 6, controle mantido).
- `CelulaTexto`: descrição vazia (linha do "+") mostra placeholder `…` clicável só
  na tela (`data-ui`, fora do PNG) — edição igual à dos originais.
- Testes: unidade (teto, exato, casos 4395,87/4395,88, padrão 6x) + 2 smokes
  (6→3 atualiza linha e rótulo; item novo com desc+valor no total e no histórico).
  **374 passam**; `typecheck` limpo, `lint` sem erros. Selo `v0.209.0`.

<a id="v20800"></a>
## 2026-11-19 — Prévia interativa do PNG (v0.208.0)

**Ideia:** o PNG é capturado do nó `#printable-quote` (`exportarPng` + `data-ui` fora da
captura) — a prévia virou esse nó editável, então o PNG sai idêntico à tela.

**Feito:**
- `quoteLogic`: `ItemPrevia`/`PreviaOrcamento` (itens + revisão + `original` do PDF),
  `construirPrevia`/`previaComOriginal`, `calcularPrevia` (adicional = marcados não
  excluídos; total = revisão + adicional; 3x com centavos na ÚLTIMA:
  100,00 → 33,33 + 33,33 + 33,34), `numeroExibicaoPrevia` (renumera por posição;
  excluído não numera), `aplicarPrevia` (sincroniza o resumo: RESUMO, relatório, V/X
  e último orçamento seguem o editado; valor editado reparte peças/serviços na
  proporção original; linha nova entra como serviços).
- `OrcamentosApp`: estado `previa` (gera na 1ª geração com `original`, restaura do
  registro ao abrir, sem `original` em registro antigo); toda edição persiste no
  histórico SÓ desse registro (`atualizarPreviaHistorico` + retrato novo, id/data
  intactos); voltar com `confirm()` restaura PDF (linhas + sumem) ou fica
  desabilitado com explicação quando sem original.
- `QuoteTable`: descrição/valor/revisão clicáveis (input no lugar, Enter/blur
  confirma, Esc volta ao valor de abertura); totais ao vivo; `x` por linha, `+`
  no fim (nova aprovada, vazia); excluída riscada/fraca, fora do PNG/impressão
  (`data-ui` + `print:hidden`), toque restaura na posição; nome do cliente no bloco
  de data; parcelas `3x: p1 + p2 + p3`. Export dá `blur` antes de capturar (sem
  rascunho no PNG). Caixinhas, V/X, filtros, layout e cálculos-base intactos.
- Testes: `previa.test.ts` (+8: totais, uncheck, centavos, renumeração, restore,
  sync, revisão) + 6 smokes (editar valor/desc/revisão, Esc, excluir/restaurar,
  adicionar, voltar com/sem confirmação, antigo sem original) + 1 ajuste (nome no
  PNG). **371 passam** (357 + 14); `typecheck` limpo, `lint` sem erros. Selo `v0.208.0`.

<a id="v20700"></a>
## 2026-11-19 — OXI vira higienização (qualquer caixa) + Nº é chave única no histórico (v0.207.0)

**Causa da duplicação (DELCIO 19384751778):** `adicionarAoHistorico` só substituía quando
o registro NOVO era igual em tudo ao MAIS RECENTE (`mesmosDados(lista[0], novo)`) —
qualquer edição manual mudava `descReparo`/`orcamentoRaw` e criava outro registro, mesmo
com o mesmo Nº. A chave Nº existia no registro mas nunca era usada na atualização.

**Feito:**
- OXI: `normalizarOxi` (`quoteLogic`, `\bOXI\b` + `gi` — "Oxi"/"oxi" valem, "OXIDAÇÃO" e
  "OXY" não) aplicado em 3 pontos: `substituicoesCondicionais` (PNG/itens, cobre
  reabertura de salvos), título do `extrairComplementar` (revisão do 18503: item 3 sai
  "HIGIENIZAÇÃO DO AR CONDICIONADO") e `processar`/`votarAprovacao` (descrição manual e
  registro do Histórico). Cálculos intactos.
- Nº único: `adicionarAoHistorico` com Nº preenchido substitui o registro de mesmo Nº
  (conteúdo novo, id/data/marcações preservados, vai ao topo) — sem Nº, vale o
  anti-duplicado antigo. `fundirRegistro` extraído (mesma regra de preservação).
  Duplicados antigos continuam lá (sem apagar sem confirmação).
- Testes: +1 quote_logic (caixas + OXIDAÇÃO/OXY), +3 histórico (substitui por Nº,
  topo, marcações), +1 smoke (editar manual + regerar = 1 registro; 18503-like sai
  higienização) e 3 smokes migrados para os `aria-label`s novos dos campos manuais
  (sem mudança visual). **357 passam** (352 + 5); `typecheck` limpo, `lint` sem erros.
  Selo `v0.207.0`.

<a id="v20600"></a>
## 2026-11-19 — Sino: edição do lembrete direto no texto (v0.206.0)

**Pedido:** na lista TODOS OS LEMBRETES, o clique no texto (e no lápis) vira campo editável
no mesmo lugar, já preenchido — sem a caixa separada de antes.

**Feito (`src/components/SinoLembretes.tsx`):**
- O rótulo virou clicável (`cursor-text`); clicando (ou no lápis), ele é trocado por um
  `<input>` no mesmo lugar, com foco e cursor no fim (`setSelectionRange`). Data e ícones
  (relógio, X) ficam onde estão; o lápis vira o verde de confirmar (mesma posição).
  Item em edição ganha o anel âmbar (mesmo do destaque externo).
- Salvar: Enter, botão verde ou sair do campo com alteração (`onBlur` compara com o
  original; sem alteração só fecha). Cancelar: Esc (`stopPropagation` para o sino não
  fechar) ou lápis de novo. `editOrigem` (ref) trava o duplo disparo (Enter+blur,
  blur+fechar); o `fechar` do sino salva a edição pendente alterada antes de limpar.
  Confirmar usa `onMouseDown preventDefault` para o blur não reabrir o editor.
- Vale para os 4 tipos (rápido edita o texto; flyer/orçamento/revisão, a observação);
  criação ("O que lembrar?"/SALVAR), relógio, X, ordenação e localStorage intactos.
- Testes: +4 smokes (Enter+verde, Esc, blur com/sem alteração, observação de orçamento).
  **352 passam** (348 + 4); `typecheck` limpo, `lint` só warnings conhecidos. Selo `v0.206.0`.

<a id="v20500"></a>
## 2026-11-19 — Chassi só com formato VIN (sem I/O/Q); telefone mascarado fica vazio (v0.205.0)

**Causa raiz (18503.pdf, GIORDANO, Nº 19384747853):** no texto do pdf.js o rótulo e o
valor do telefone saem na mesma linha (`Telefone: (51) *******-0333`, mascarado por
LGPD) e o Nº e a marca em linhas seguidas (`Nº: 19384747853` / `TOYOTA WEIAND LAJEADO`).
Telefone vazio: a regex só aceita `[\d\s().-]` após o rótulo — os `*` quebram a captura
(`(51) ` tem 5 chars, mínimo 8) e o único outro número do cabeçalho (`(51) 99743-0519`)
é o da loja, sem rótulo, e não deve virar telefone do cliente. Chassi
`19384747853TOYOTA`: a passada "VIN partido em DUAS LINHAS" (`extrairCabecalho`)
juntava o fim de `Nº: 19384747853` (`19384747853`, 11 dígitos) com o começo da linha
seguinte (`TOYOTA`, 6 letras) = 17 chars com letra+dígito, que passava no `ehVin`
frouxo (`/^[A-Z0-9]{17}$/`).

**Feito:**
- `src/sistema/extracao.ts`: `ehVin` agora exige o alfabeto VIN real
  (`/^[A-HJ-NPR-Z0-9]{17}$/` + letra + dígito, sem I/O/Q) — vale nos 4 caminhos
  (rotulado, janelas, quebrados, partidos). `19384747853TOYOTA` tem `O` → chassi vazio;
  telefone mascarado continua vazio (sem preencher com outro campo). Sem regra por
  cliente; Revisão/Peças/Serviços/Bruto, filtros, botões e layout dos cards intactos.
- `tests/sistema_extracao.test.ts`: +6 (cabeçalho real do 18503: chassi/telefone vazios
  + número/placa/data; rotulado com `O` rejeitado; VIN real rotulado/avulso mantido;
  combinado antigo Celular+VIN estilo Cleides/ITE/Print). **348 passam** (342 + 6);
  `typecheck` limpo, `lint` só warnings conhecidos.
- Regressão nos 5 PDFs da raiz (texto via pdf.js/pymupdf + regra estrita): 18503/4376/JBG
  sem VIN → vazio; ITE-8995 (`8AJFY29G0C8504809`) e Print-5 (`9BRBY3BE1T4079731`) mantidos.

**Nota:** o 18503.pdf NÃO traz telefone válido (mascarado) nem chassi — o correto após o
fix é telefone e chassi vazios (WhatsApp só ativa digitando o número à mão). Cartões já
salvos não foram tocados (ver perguntas ao usuário).

<a id="v20400"></a>
## 2026-11-18 — Contato não vaza entre anexos + botões invertidos (v0.204.0)

**Causa do telefone/placa repetidos:** `aplicarCabecalho` só sobrescrevia campo com
conteúdo (`if (c.telefone.trim()) setTelefone(...)`). Anexando um PDF sem telefone/placa
(ex.: complementar com `******` e sem placa, como o 4376), os campos mantinham os valores
do orçamento anterior — e o "Processar Tudo" salvava esses valores velhos no novo
registro do histórico (o rascunho ainda persistia tudo entre sessões). Por isso o
`5551984579790` (17/11) e o `TQW-0F85` (18/11) se repetiam nos cartões seguintes. O
histórico em si gravava por registro (`r.telefone`/`r.placa`) — a poluição era na origem.

**Feito:**
- `src/sistema/SistemaCard.tsx`: `aplicarTexto` e `aplicarTextoComplementar` chamam
  `onLimparContato()` antes de preencher (placa/nome/chassi/telefone do documento novo;
  vazio no documento = campo zerado, igual a Nº/Data que já zeravam). Complementar:
  `onRevisaoInicial` incondicional (sem a linha do inicial, zera o Total Revisão).
- Botões do card invertidos a pedido: complementar (azul) à esquerda, antigo (cinza)
  ao lado (histórico e borracha inalterados).
- `tests/sistema_card.test.tsx` (novo, App real + `pdf` mockado): ordem dos botões;
  anexo complementar com tela "suja" zera telefone/placa, preenche `1.065,45` e 2 itens;
  idem no layout antigo. **342 passam**; `typecheck` limpo, `lint` sem erros.

**Nota:** cartões já salvos com telefone/placa errados continuam como estão (o dado já
está no navegador) — me peça uma correção inline por cartão se quiser ajustá-los.

<a id="v20300"></a>
## 2026-11-18 — Complementar: bloco sem Total do Serviço vale Peças+MO (4376) (v0.203.0)

**Bug:** o `4376.pdf` gerou só o 1º item. O 2º bloco (VIA TANQUE, MO zerada) não traz
`Total do Serviço` — só `Total Peças: R$ 209,89` — e o parser exigia o Serviço,
descartando o bloco em silêncio. (A Revisão 903,45 do print era valor antigo digitado;
o complementar preenche 1.065,45 ao anexar pelo botão azul.)

**Feito:** em `extrairComplementar`, cada bloco agora guarda `totalServico`, `totalPecas`
e `totalMO`; o total vale `totalServico || (totalPecas + totalMO)` via `somarBR`
(`209,89 + 0,00 → 209,89`). `ehLayoutComplementar` aceita `Total Peças` como sinal
alternativo, e `TITULO_INVALIDO` generalizou `Serviços Complementares Aprovados` →
`Serviços Complementares` (4376 usa "Orçados"). Validado contra o PDF real nos dois
extratores (layout e cru): 2 itens, `247,68 + 209,89 = 457,57`, geral `1.523,02` = rodapé.
+1 teste fixo (texto 4376). **339 passam**; `typecheck` limpo, `lint` só warnings
conhecidos, `dist/index.html` autocontido.

<a id="v20200"></a>
## 2026-11-17 — Botão + complementar (novo layout de entrada, mesma saída) (v0.202.0)

**Pedido:** no card ORÇAMENTO DO SISTEMA, um 2º botão **+** (cor mais forte do tema) para
anexar o PDF do **novo layout** (`JBG-6E46.pdf`, ORÇAMENTO DE SERVIÇOS COMPLEMENTARES);
a saída gerada continua a mesma de hoje.

**Feito:**
- `src/sistema/extracao.ts`: `ehLayoutComplementar()` (ORÇAMENTO DE SERVIÇOS
  COMPLEMENTARES + `Total do Serviço`) + `extrairComplementar()` puro — cada bloco
  (título solto antes de `Código Peça` + linha `Total Peças | Total MO | Total do Serviço`)
  vira **1 linha de Serviço** (`N Serviço COD_MO TITULO TOTAL`) e a DESCRIÇÃO ganha
  `01..05` na ordem do PDF (Bucha da barra, Bateria, Oxi, Limpeza bico dpf, Borachinha do
  limpador). `orçamento inicial R$` → `revisaoInicial`; Nº/Placa/Nome via rótulos;
  **Data de Criação** (escolha do usuário); telefone mascarado `******` não extrai.
- `src/sistema/SistemaCard.tsx`: 2º `+` em `bg-blue-600` (= `var(--tema-acento)`, segue os
  10 temas) com `aria-label="Anexar complementar (novo layout)"` + `input file` próprio;
  mesmo pipeline pdf.js/OCR; complementar cai em `aplicarTextoComplementar()`
  (com fallback para o normal + aviso se não parecer complementar). Substitui, nunca soma.
- `src/components/OrcamentosApp.tsx`: `onRevisaoInicial` preenche **só o Total Revisão**
  via `formatarValorInput` (Peças na Revisão intacta, a pedido).
- `tests/sistema_extracao.test.ts`: +6 casos (detecção, cabeçalho, 5 itens, totais
  `2.568,44 + 3.040,92 = 5.609,36` do rodapé, e texto cru com rótulo/valor em linhas
  separadas). `typecheck` limpo, `lint` só warnings conhecidos.

**Gotchas:**
- O `pdftotext` sem `-layout` quebra cabeçalho/MO em linhas isoladas (`Código MO` /
  `Descrição` / `GUN…`) — o buscador do `codigoMO` varre até o `Total do Serviço`
  pulando `Descrição/Tempo/Custo/...`, então vale nos dois extratores (pdf.js junta,
  OCR/cru separa).
- `processQuote` não mudou: tudo cai em `servicosValue` (desconto de peças não incide —
  decisão do usuário: 1 linha de Serviço por item).
- Base mudou no meio do trabalho (remoto foi de v0.135.0 a v0.201.0 + upload do
  JBG-6E46.pdf): rebaseado em `origin/main`, versão republicada como v0.202.0.

<a id="v20100"></a>
## 2026-11-16 — Calendário a 80% da largura, centralizado (v0.201.0)

**Pedido:** calendário ainda mais estreito, 80% da largura atual.

**Feito:** raiz do CalendarioApp com `w-[80%] mx-auto` (só classe, sem
lógica). Testes do calendário intactos (10 passando). `dist/index.html`
autocontido.

<a id="v20000"></a>
## 2026-11-16 — Calendário compacto: mês centralizado com setas ao lado (v0.200.0)

**Pedido:** mês inteiro visível sem rolar (células menores) + setas ao lado
do nome do mês/ano, com o nome centralizado.

**Feito:** cabeçalho virou linha única centralizada `‹ [Mês Ano + contador]
› [Hoje]`; células `min-h-[86px]` → `min-h-[58px]` (cantos `rounded-lg`,
padding e textos `10px`, número `w-6 h-6 text-xs`, legenda centralizada).
Só classes do Tailwind — lógica, dados e testes intactos (332 passando).
`dist/index.html` autocontido.

<a id="v19900"></a>
## 2026-11-16 — Aba Calendário: grade do mês com os lembretes dos 3 históricos (v0.199.0)

**Pedido:** aba "Calendário" no menu (sem mexer nas abas atuais): mês/ano +
contador, setas ‹ › + "Hoje", grade de segunda a domingo com o dia de hoje
discreto, blocos por tipo com cor própria, "+N" quando estoura, legenda;
dados = `lembreteEm` que o app já guarda (sem cadastro novo, sem mudar
chaves); cores da paleta atual, sem cor nova.

**Checagem das fontes (antes de criar):** os três tipos TÊM data guardada —
`orcamentos_historico_v1`, `flyer_historico_v1` e `revisoes_historico_v1`
trazem `lembreteEm` (botão relógio), e `listarTodosLembretes`
(utils/lembretes) já agrega os três com rótulo — nenhum tipo faltando.

**Feito:**
- `src/calendario/calendario.ts` (puro): `partesData` (parse manual do ISO,
  sem fuso — `new Date` em data pura cai em UTC e mudaria o dia),
  `listarLembretesCalendario` (reusa `listarTodosLembretes`, descarta
  rápidos), `gradeMes` (semana começa na segunda, fora do mês = vazio),
  `avancarMes` (atravessa o ano), `agruparPorDia`, `textoContador`
  ("1 lembrete"/"N lembretes"), `fatiaDia` (3 visíveis + "+N").
- `src/calendario/CalendarioApp.tsx` (só leitura; atualiza via
  `LEMBRETES_EVENTO` + `storage`, igual ao sino): título "Novembro 2026" em
  `.titulo-tema`, setas ícone-only com aria-label/title (padrão do app),
  botão "Hoje", hoje com círculo discreto, blocos truncados com hora +
  rótulo, legenda Revisão/Pneus/Orçamento.
- Cores (existentes, texto legível): Orçamento `bg-blue-600 text-white`
  (primária), Pneus `bg-amber-500 text-black` (igual ao quadrado do sino),
  Revisão `bg-green-600 text-white` (igual ao botão WhatsApp). Exceção:
  bloco azul-escuro em acento claro (bege/cobre/terracota) ganha texto
  escuro via `[data-calendario] .cal-orcamento` no index.css — mesmo
  tratamento do botão primário (que é escopado em `button` e não alcançava
  o bloco).
- Fiação no padrão: `Aba` + `ABAS` + div `hidden` em `App.tsx`, rótulos
  padrão em `utils/rotulos.ts` (renomear por duplo clique continua valendo).
- Testes: `tests/calendario.test.ts` (10: parse, segunda-feira, virada de
  ano, agregação dos 3 históricos sem rápidos, contador, +N, fiação da tela
  com troca de mês/"Hoje"/legenda). Suite: 332 passando.
- `dist/index.html` autocontido (sem script/link externos).

<a id="v19800"></a>
## 2026-11-16 — Orçamento: cabeçalho ITEM/DESCRIÇÃO/VALOR azul-escuro em todos os temas (v0.198.0)

**Pedido:** no tema grafite a linha de títulos ITEM/DESCRIÇÃO/VALOR (R$) sai
azul-escura, nos outros temas sai azul-clara; padronizar tudo no azul-escuro.

**Causa:** o `tr` usa `bg-blue-600` (= `--tema-acento`, varia por tema), mas a
saída (`#printable-quote`) reseta as variáveis — o `tr` seria `#2563eb` em todo
tema. Porém as regras `[data-tema='grafite'] thead th` e
`[data-tema='meianoite'] thead th` (`index.css`) forçam o fundo de cada `th` com
`!important`, e o `th` pinta por cima do `tr`. Na saída, `--tema-painel`
resetado = marinho `#1e293b` → só grafite/meia-noite saiam escuros.

**Feito:**
- `QuoteTable.tsx`: `tr` com literal fixo `bg-[#1e293b]` (= tom do grafite =
  slate-900 original) + divisórias `border-[#334155]` (era `border-blue-500`).
  Literal não é remapeado por tema: preview e PNG ficam iguais em todos; nos
  temas grafite/meia-noite o override do `th` resolve para o mesmo `#1e293b`
  via reset — sem mexer no CSS.
- Rodapé "Valor Total Adicional", título e botões intactos (fora do pedido).
- `typecheck` limpo, `lint` só warnings conhecidos, 322 testes passando,
  `dist/index.html` autocontido com o marinho no bundle.

<a id="v19700"></a>
## 2026-11-12 — Revisões: passagens minimizadas com seta (v0.197.0)

**Pedido:** "PASSAGENS (ÚLTIMAS 3 DE 4)" minimizado, com botão de seta para
baixo na mesma linha ao lado do copiar para abrir e ler datas/KM.

**Feito:**
- Card PASSAGENS com `collapsible defaultOpen={false}` (padrão do NeonCard:
  seta `ChevronDown` no cabeçalho, antes do copiar, mesma linha).
- Data inicial da lista maior (`w-[140px] text-sm`, era `w-[112px] text-xs`
  do tempo das duas datas).
- Teste de ponta a ponta: começa fechado, seta abre/mostra as linhas e fecha
  de novo (322 passando).

<a id="v19600"></a>
## 2026-11-12 — Revisões: volta a 1 data inicial persistida (v0.196.0)

**Pedido:** voltar a uma data só na lista de previsões (varredura dia a dia
até hoje, sem duplicar por veículo) e garantir que a data fique salva.

**Feito:**
- Sai a Data final: 1 `type=date` ("Data inicial") que filtra por data
  prevista a partir dela, sem teto (`filtrarPorPeriodo(lista, dataIni, '')`).
  Repetir o chassi continua atualizando (upsert em `historicoRevisoes`).
- Data persiste em `revisoes_ultima_busca_v1` (lê ao abrir, salva ao trocar,
  limpa junto; recarrega via sino/storage; já entrava no backup).
- Testes: smoke da UI virou "a partir de" + persistência (321 passando).

<a id="v19500"></a>
## 2026-11-10 — Revisões: filtro por intervalo de datas na lista (v0.195.0)

**Pedido:** trocar a data única por DATA INICIAL + DATA FINAL na mesma linha,
filtrando por data prevista, sem crescer nada.

**Feito:**
- Dois `type=date` compactos (`w-[112px] text-xs`) no lugar do memo; fileira
  flex sem wrap (linha única estrutural) + botões intactos.
- `filtrarPorPeriodo` puro (limites inclusivos, vazio = sem limite); cada lado
  edita sozinho e o outro acompanha se cruzar (compara em yyyy-mm-dd).
- Contador, copiar, busca, sub-abas e sino seguem o visível; lembrete clicado
  limpa o período. Memo antigo sai da tela (funções/backup seguem p/ restauros).
- Testes: unidade do intervalo + smoke da UI (321 passando).

<a id="v19400"></a>
## 2026-11-10 — Revisões: ordenar por menu direto, sem ciclo (v0.194.0)

**Pedido:** o botão de ordem ciclava a cada clique; abrir seleção direta.

**Feito:** dropdown (padrão do sino/flyer: fora/Escape fecham) com as 5 ordens
nomeadas; escolha salva e fecha; teste de ponta a ponta (320 passando).

<a id="v19300"></a>
## 2026-11-10 — Cabeçalho repetido do PDF não vira item (ITE-8995, v0.193.0)

**Pedido:** no ITE-8995 apareceram os itens `20723` e `95913000` (endereço) com
0,00 — primeira vez que um orçamento deu erro assim.

**Causa:** o ITE repete empresa/CEP/endereço em toda página e a extração por
seção trouxe o cabeçalho da pág. 2 para a descrição (colado por Y:
`RSSAO CRISTOVAOBAIRRO`); o `processQuote` criava item p/ toda linha com nº na
frente, mesmo sem descrição ou com id gigante. Totais intactos (soma zero).

**Feito:** descrição sem texto ou id > 9999 não vira item (vale p/ colado
manual também) + 3 testes do caso real (319 passando).

<a id="v19200"></a>
## 2026-11-10 — Sub-abas com azul que segue o tema (v0.192.0)

**Pedido:** fonte azul clara em Contatados não combinava com nenhum tema.

**Causa:** `text-blue-200` não está no remapeamento `@theme inline` (só
blue-300/400/500/600/700/900) — ficava o azul claro padrão em todos os temas,
invisível no creme.

**Feito:** `text-blue-200` → `text-blue-300` (remapeado por tema) nas sub-abas
de Revisões e de Dados (mesmo defeito).

<a id="v19100"></a>
## 2026-11-10 — MENU DADOS no escuro exato de cada tema (v0.191.0)

**Pedido (correção da v0.190.0):** os escuros ficaram no azul fixo — cada tema
tem seu escuro explícito, sem azul fora de lugar.

**Feito:** fundo por tema (azul `#0A0F1C`, papel/creme `#1B1B1B`, whatsapp
`#0B141A`, grafite `#0C0C0C`, meianoite `#0E1B30`, cobre `#1F2124`, latte
`#553720`, dark `#1E1D1C`); borda e busca em branco translúcido (valem em todos).

<a id="v19000"></a>
## 2026-11-10 — MENU DADOS no escuro de cada tema (v0.190.0)

**Pedido (correção da v0.189.0):** fundo fixo não servia — o box deve acompanhar
a cor escura de cada tema, igual aos botões de play.

**Feito:** classe `menu-dados` + regras no index.css — Papel/Creme no preto dos
botões (`#1B1B1B`), Latte no castanho (`#553720`); demais temas mantêm o padrão.

<a id="v18900"></a>
## 2026-11-10 — MENU DADOS sempre escuro com letras claras (v0.189.0)

**Pedido:** o quadrado do MENU DADOS com fundo escuro e letras claras em
qualquer tema.

**Feito:** cores fixas em hex literais (fora do remapeamento — tokens slate
clareavam nos temas claros): painel `#0d1524`, campo `#131c30`, letras
`#e8edf5`/`#8fa0b8`; barra âmbar mantida.

<a id="v18800"></a>
## 2026-11-10 — Revisões: sub-abas Próximas/Contatados na lista (v0.188.0)

**Pedido:** duas sub-abas abaixo do título — check vai para Contatados, sem
check fica em Próximas.

**Feito:**
- `filtrarPorChamado` puro em `historicoRevisoes.ts` + sub-abas com contadores
  (`Próximas (N)`/`Contatados (M)`); busca, ordem e copiar seguem a sub-aba.
- Teste do helper + ajuste do smoke (marcar move de aba).

<a id="v18700"></a>
## 2026-11-09 — Revisões: lista de previsões até 300 (v0.187.0)

**Pedido:** aumentar o teto da lista de 200 para 300.

**Feito:** `MAX = 300` em `historicoRevisoes.ts` + teste do teto (315 passando).

<a id="v18600"></a>
## 2026-11-09 — Revisões: item "1/SPP" entra na conta + aviso de linhas ignoradas (v0.186.0)

**Pedido:** previsão errada na Hilux 8AJBA3CD7S7950001 — alvo 40.714 em vez de
51.077. Causa: a linha do 06/10/2026 traz o item como `1/SPP` e o molde rígido
(`(\d+)\s+([A-Za-z]{2,4})`) descartava a linha inteira em silêncio; a base caía
para 15/05/2026 e tudo (alvo, limite, ritmo, previsão) seguia da base errada.

**Feito:**
- Item aceita sufixo com barra (`(\d+)(?:\/[A-Za-z0-9-]+)?` — vale o número;
  grupos de captura intactos).
- `DadosRevisoes.ignoradas`: linhas com cara de passagem fora do molde contam
  (cabeçalho e "Outros" não contam) e a tela mostra "⚠ N linha(s) ignoradas".
- Testes: caso real 06/10 (base/alvo/limite) + contagem de ignoradas (314 passando).

<a id="v18500"></a>
## 2026-11-06 — Tema Dark tipo Taskix + células sem negrito no Creme (v0.185.0)

**Pedido:** tema Dark como o do Taskix; no Creme, conteúdo das células sem negrito.

**Feito:**
- `dark` novo (preto quente `#1E1D1C` + terracota `#D97757`, Fraunces; chapado +
  texto escuro no primário, como meianoite/cobre).
- Creme: `tbody td input/[data-grifo]` em peso normal (cabeçalho segue bold;
  input + grifo juntos p/ não desalinçar).
- Testes: seleção do Dark + migração intacta (312 passando).

<a id="v18400"></a>
## 2026-11-06 — Temas: saem Técnico/Terracota/Chocolate, Papel vira Papel e entra Creme (v0.184.0)

**Pedido:** remover Monocromático Técnico, Terracota (Claude) e Chocolate & Caramelo;
acrescentar Papel e Creme como nos outros apps (Nestwallet/Taskix).

**Feito:**
- Removidos `tecnico`/`grafiteterra`/`chocolate` (`tema.ts`, seletor, blocos e regras
  do `index.css`, `@fontsource/chivo` fora do bundle); salvos caem em `azul`
  (padrão das remoções v0.29.0/v0.119.0).
- `papel` virou o Papel novo (off-white + botões pretos + detalhe verde,
  Space Grotesk; rótulo "Claro" → "Papel") + `creme` (bege + botões pretos +
  terracota, Fraunces) — acento PRETO = branco do primário segue legível, sem
  override; terracota/verde vão no `--tema-ambar` (traço da aba, sino, lembrete).
  Pastéis do histórico/relatório e chapado herdados do Latte; logo escurecido.
- `App.tsx`: `claro` (texto escuro) passa a incluir `creme`.
- Testes: rótulo Claro→Papel, removidos na lista de nulos, migração
  tecnico/grafiteterra/chocolate→azul + teste novo do Creme (311 passando).

**Decisões:** reaproveitar o id `papel` (decisão do usuário) em vez de 12 temas;
Chivo sai do bundle (~100KB a menos no html único).

**Gotchas:** `queryByText('Terracota')` nunca casava 'Terracota (Claude)' (igualdade
exata) — os nulos novos checam o nome cheio.

<a id="v18300"></a>
## 2026-11-05 — Lembretes: uma caixinha por vencido, rápido abre o sino e navegação firme (v0.183.0)

**Pedido:** clicar no lembrete (ex. aba Revisões) fazia ele sumir — não estava
mais no sino — então o clique = perda. Com 2 lembretes, vinham juntos na mesma
caixinha. Sugestão: levar até o local do lembrete para poder reprogramar/vê-lo.

**Feito:**
- `LembreteHistorico.tsx` virou **uma caixinha por vencido** (prop `item` único;
  saiu o `role="button"` externo + `irPrimeiro`, que concluía o 1º ao clicar no
  vão). Cada caixa tem: botão principal Ir, relógio Reprogramar (abre o sino sem
  concluir) e X que dispensa **só ela** + hora formatada e selo da origem.
- `App.tsx`: pilha `lembretesVisiveis.map()` com `dispensados: string[]` por chave
  `origem:id:quando` (volta se a lista mudar); `irParaLembrete` mantém
  navegar+concluir nos históricos (decisão do usuário) e avisa o sino via
  `avisarLembretesMudaram()`; **rápido não conclui mais** — abre o sino no item
  (`sinoAbertura {vez, chave, modo}`), pois não tem cartão para abrir.
- `SinoLembretes.tsx`: prop `aberturaExterna` — abre, destaca em âmbar
  (`data-sino-id` + `data-destaque` + scroll) e, no modo `reprogramar`, já abre o
  editor de data/hora com a data atual.
- Navegação firme: `HistoryModal`/`FlyerHistoryModal` recarregam a lista, limpam
  busca/cor e rolam de novo (novo `destaqueVez`, vale p/ re-clique no mesmo id);
  `RevisoesApp` limpa a busca (item filtrado sumia), recarrega e ganha
  `data-destaque`; `OrcamentosApp`/`TireFlyerApp` repassam o `vez`.
- Testes (`app_smoke`): atualizados p/ 1 botão por caixa e rápido-que-abre-o-sino
  + novo teste "2 vencidos = 2 caixinhas, X individual, relógio abre reprogramação".

**Decisões:** mantido concluir-no-clique nos históricos (escolha do usuário) — a
recuperação é pelo relógio do cartão de destino, que agora sempre abre destacado;
rápido é exceção (sem local, o sino É o local).

**Gotchas:** `CSS.escape` evitado no sino (jsdom pode não ter) — busca por
`getAttribute` em `[data-sino-id]`; `TireFlyerApp abrirHistorico` cria objeto novo
a cada render (efeito roda sempre, inofensivo); dispensados guarda `quando` junto
para o item reprogramado voltar a aparecer.

<a id="v18200"></a>
## 2026-10-29 — Relatório: filtro De/Até copia só o intervalo de datas (v0.182.0)

**Pedido:** no `Orçamentos > Histórico > Relatório para Excel`, o Copiar levava o
mês inteiro; o usuário abastece a planilha aos poucos e quer copiar só um
intervalo de datas.

**Feito:**
- `src/utils/relatorio.ts`: `filtrarPorPeriodo()` pura + `inicioDoDiaMs()`/
`fimDoDiaMs()` (limites inclusivos, dia cheio local; `AAAA-MM-DD` inválido =
sem limite; início > fim = vazio; sem-data só entra sem período). Usa a mesma
data da ordenação (`dataDoc`, caindo para processamento).
- `src/components/RelatorioModal.tsx`: campos `De`/`Até` (`type="date"`,
`aria-label` "Data inicial/final do período") ao lado do seletor de mês + X
limpa-período e contador `copia N de M no período`. Período recorta DENTRO do
mês (E lógico) e vale para **tabela + copiar + ordem**; `%`, somas e
comparativo seguem só o mês (decisão do usuário). Reset ao abrir; aviso
`início após o fim`.
- Testes: 5 casos novos (bordas inclusivas, lado aberto, inválido, fallback
`criadoEm`/sem-data, E lógico com mês + Excel do intervalo).

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **309/309**;
build único autocontido. Selo `v0.182.0`.

---

<a id="v18100"></a>
## 2026-10-27 — Dados: atalho não puxa a sub-aba a cada tecla (v0.181.0)

**Bug:** depois de clicar num atalho do MENU DADOS (ex.: SENHAS), qualquer letra
digitada numa célula de outra sub-aba (O.S's, MEMÓRIA…) pulava de volta para a
sub-aba do atalho; Enter idem.

**Causa:** o `subAbaDados` do `App.tsx` nunca é limpo, e o efeito do atalho em
`DadosApp.tsx` dependia de `[subAba, dados.abas]` — como `dados.abas` é um array
novo a cada tecla, o efeito redispava e reaplicava `setAbaId(subAba.id)` sempre.

**Feito:** efeito dispara só no clique do atalho (guarda `vez` já aplicada em
ref; aba inexistente continua caindo na primeira pelo `aba ?? abas[0]`).
Teste de regressão no smoke (atalho SENHAS → O.S's → digitar na célula).

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **304/304**;
build único autocontido. Selo `v0.181.0`.

---

<a id="v18000"></a>
## 2026-10-26 — Revisões: busca por nome/chassi na lista (v0.180.0)

**Pedido:** botão de lupa para procurar nome ou chassi na `LISTA DE PREVISÕES`.

**Feito (mesmo padrão dos históricos):**
- `src/revisoes/utils/historicoRevisoes.ts`: `filtrarListaRevisoes()` pura
(nome ou chassi, via `normalizarBusca` — sem acento/maiúsculas).
- `src/revisoes/RevisoesApp.tsx`: botão ícone-only `Buscar na lista` no header
(azul quando aberto, como `HistoricoBase`; `aria-label` com "Buscar" para não
colidir com os `/Pesquisar/i` das outras abas montadas) + campo com X e
contador `N de M`; o copiar-para-Excel segue o filtro; vazio filtrado mostra
`Nenhuma previsão com "…"`.
- Testes: unidade do filtro + smoke da busca na tela.

**Gotcha:** `aria-label` com "Pesquisar…" quebrava 2 smokes de outras abas
(`getByRole('button', { name: /Pesquisar/i })` com todas as abas montadas) —
por isso "Buscar na lista".

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **302/302**
(revisões 27/27); build único autocontido com "Buscar na lista". Selo `v0.180.0`.

---

<a id="v17900"></a>
## 2026-10-26 — Revisões: ordem da lista (previsão/lembrete/adição) (v0.179.0)

**Pedido:** na `LISTA DE PREVISÕES`, ordenar por data do lembrete programado
(próximo primeiro e último primeiro) e por ordem de adição (mais recentes
primeiro e ordem de adição).

**Feito:**
- `src/revisoes/utils/historicoRevisoes.ts`: tipo `OrdemListaRevisoes`
(5 modos) + `ordenarListaRevisoes()` pura (sem lembrete/data vai ao fim nos
dois sentidos; `criadoEm` ilegível vai ao fim) + `tempoAdicaoRevisao()`
(parse do `toLocaleString('pt-BR')`, com e sem vírgula) + persistência
`revisoes_ordem_lista_v1` (`ler/salvarOrdemListaRevisoes`, padrão `previsao`).
- `src/utils/backup.ts`: chave da ordem entra no `CHAVES_BACKUP`.
- `src/revisoes/RevisoesApp.tsx`: botão ícone-only `Alternar ordem da lista`
no header da lista (ícone + título por modo, desabilitado com lista vazia);
o copiar-para-Excel já usava `listaOrdenada`, então segue a ordem visível.
- `tests/revisoes.test.ts`: 3 testes (lembrete próx/dist + imutabilidade,
adição recente/antiga + parse, padrão/persistência/backup).

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **301/301**
(revisões 26/26); build único autocontido com "Alternar ordem da lista". Selo `v0.179.0`.

---

<a id="v17800"></a>
## 2026-10-26 — Revisões: botão limpar chamados na lista (v0.178.0)

**Pedido:** na aba Revisões, `LISTA DE PREVISÕES`, não havia botão para limpar
da lista as revisões marcadas "já chamei" (só a caixinha individual).

**Feito (mesmo padrão do Tire Flyer):**
- `src/revisoes/utils/historicoRevisoes.ts`: `limparChamadosRevisoes()` (filtra
`!chamado`, grava e avisa o sino/popup) + `contarChamadosRevisoes()`.
- `src/revisoes/RevisoesApp.tsx`: botão `PhoneOff` no header da
`LISTA DE PREVISÕES` (`aria-label="Limpar chamados"`, desabilitado com 0,
confirma `Apagar da lista os N marcado(s) como chamado?`).
- `tests/revisoes.test.ts`: `limpar chamados apaga só os marcados`.

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **298/298**
(revisões 23/23); build único autocontido com "Limpar chamados". Selo `v0.178.0`.

---

<a id="v17700"></a>
## 2026-10-23 — Revisões: nota azul preenchida (v0.177.0)

**Pedido:** melhorar o desenho da nota (pouco nítida); com nota, azul no
grafite — amarelo já é dos lembretes.

**Feito (`src/revisoes/RevisoesApp.tsx`, só UI):** preenchida virou azul
(`bg-blue-600`, em todos os temas — o âmbar ficou só para lembretes);
fantasma com mais contraste (`text-slate-300` + borda `slate-600`) e ícone
maior (16 → 18).

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **297/297**;
build único autocontido. Selo `v0.177.0`.

---

<a id="v17600"></a>
## 2026-10-23 — Revisões: nota por revisão (v0.176.0)

**Pedido:** antes do "já chamei" e do excluir, um ícone de nota para escrever
sobre a revisão — colorido com nota, fantasma sem; com limpar/editar/copiar/
excluir.

**Feito:**
- `historicoRevisoes.ts`: campo `nota?` (dentro do item, entra no backup) +
  `atualizarNotaRevisao` (500 chars) + preservação no recolar do chassi.
- `RevisoesApp`: botão StickyNote no cabeçalho do item (âmbar com nota,
  fantasma sem) + editor inline (rascunho com Salvar/Copiar/Limpar/Excluir com
  confirmação e aviso de não salva).
- Testes: unidade (salva + preservação) e tela (escrever/salvar/acender).

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **297/297**;
build único autocontido. Selo `v0.176.0`.

---

<a id="v17500"></a>
## 2026-10-23 — Revisões: sem "+N extras" nas passagens (v0.175.0)

**Pedido:** tirar o "+N item(ns) extra(s)" das PASSAGENS (não agrega) e com isso
enxugar a altura das 3 linhas.

**Feito (`src/revisoes/RevisoesApp.tsx`, só UI):** saiu o `span` da contagem de
extras (os dados continuam no parse/copiar). Sem mudança de lógica ou testes.

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **296/296**;
build único autocontido. Selo `v0.175.0`.

---

<a id="v17400"></a>
## 2026-10-23 — Revisões: chamado ao lado do excluir + última busca (v0.174.0)

**Pedido:** (1) caixinha "já chamei" ao lado do excluir (estava no início da
linha); (2) campo ao lado do "copiar lista para Excel" para a data da última
busca de clientes para prever revisão.

**Feito (só Revisões):**
- Caixinha movida para o cabeçalho do item, junto do excluir.
- `revisoes_ultima_busca_v1` (dd/mm/aaaa, entra no backup) + campo de data no
  cabeçalho da lista (salva na hora, limpa apagando; sincroniza via storage).
- Testes: unidade da última busca (+ backup) e tela (posição + marcar + data).

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **296/296**;
build único autocontido. Selo `v0.174.0`.

---

<a id="v17300"></a>
## 2026-10-23 — Pesquisa dos Dados grudada no topo (v0.173.0)

**Pedido:** no BUSCAR do MENU DADOS (Orçamentos → Dados), ao digitar um termo
lá de baixo a página pula ao resultado e o campo some de vista — não dá para
ver o que continua digitando.

**Feito (`src/dados/DadosApp.tsx`, só UI):** a fileira da pesquisa (+ criar
tabela/nota) virou `sticky top-20 z-40` com fundo e blur — o pulo automático
continua, mas o campo fica visível rolando junto. `top-20` casa com o header
`h-20` (mesmo espaço com o zoom .75); precedente: o próprio MENU DADOS já usa
sticky no zoom.

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **294/294**;
build único autocontido. Selo `v0.173.0`.

---

<a id="v17200"></a>
## 2026-10-23 — Limpar chamados, notas gerais e editar lembrete (v0.172.0)

**Pedido:** (1) no HISTÓRICO — TIRE FLYER, apagar os marcados como chamado;
(2) botão de nota ao lado do sino (bloco geral, com limpar/copiar/salvar/
excluir); (3) no sino, editar o texto do lembrete (só dava reprogramar/excluir).

**Feito:**
- Flyer: `limparChamadosFlyer`/`contarChamadosFlyer` + botão `PhoneOff` via
  `acoesExtras` (desabilitado sem chamados, confirma com a contagem).
- Notas gerais: `utils/notasGerais.ts` (`notas_gerais_v1`, CRUD, entra no backup
  com merge por id) + `components/NotasGerais.tsx` no header (Nova + rascunho
  com Salvar/Copiar/Limpar/Excluir e aviso de não salvo).
- Sino: `LembreteAgendado.obs` (observação dos históricos, texto dos rápidos),
  `atualizarTextoRapido` e lápis por item (salva sem mexer na data).
- Testes: limpar chamados, CRUD das notas (+ backup/merge), editar texto do
  rápido e `obs` no sino.

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **293/293**;
build único autocontido. Selo `v0.172.0`.

---

<a id="v17100"></a>
## 2026-10-23 — Caixinha "já chamei" nos 3 históricos (v0.171.0)

**Pedido:** caixinha de seleção no HISTÓRICO — TIRE FLYER, no histórico de
orçamentos e na lista de revisões; ao marcar, o cartão fica fraco/acinzentado
(sinal de 2º contato tentado, para saber quem já chamou).

**Feito:**
- Campo `chamado?: boolean` em `OrcamentoSalvo`, `FlyerSalvo` e
  `RevisaoAgendada` (entra no backup dentro dos itens; fora do anti-duplicado
  e preservado no reprocessar/recolar, como a cor).
- `atualizarChamadoHistorico/Flyer/Revisao` + checkbox âmbar `w-5` no início da
  linha de botões de cada cartão (aria "Marcar como chamado"); marcado aplica
  `opacity-50 saturate-50` no cartão.
- Testes: marca/desmarca + preservação no reprocessar nos 3 arquivos.

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **287/287**;
build único autocontido. Selo `v0.171.0`.

---

<a id="v17000"></a>
## 2026-10-23 — Dados: "+" na nota cria outra abaixo (v0.170.0)

**Pedido:** dentro de cada nota, um "+" no canto inferior direito criando uma
nota separada abaixo — mais rápido que rolar ao topo com muitas notas.

**Feito:**
- `tabelas.ts`: `criarNotaApos(dados, abaId, aposId)` (insere na ordem logo
  após a nota; sem referência cai no fim; volta `{ dados, id }`).
- `DadosApp`: botão "+" âmbar flutuante no canto da nota (foca a nova, o que já
  edita e rola até ela).
- Teste: posição na ordem + fallback no fim.

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **284/284**;
build único autocontido. Selo `v0.170.0`.

---

<a id="v16900"></a>
## 2026-10-23 — Revisões: descrição curta sem tipo/código (v0.169.0)

**Pedido:** em PASSAGENS, ignorar o tipo (CSP, CSR, CSD, ISS, GS, GSE...) e o
código final (NSP151LHHXR06...); ficar só com `14/10/2026 - 60.306 km - REVISAO
06 60000`.

**Feito:**
- `parseRevisoes.ts`: `limparDescricaoRevisao` (tira tipo de 2-4 letras antes de
  número/REVISAO, nº duplicado antes do REVISAO e código final só-letras+números
  com 8+ chars; palavras e números puros ficam; nunca volta vazio). Vale para a
  tabela e para o copiar (`textoPassagensParaCopiar` agora no formato pedido).
- Testes: formato de copiar atualizado + 7 casos da limpeza.

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **283/283**;
build único autocontido. Selo `v0.169.0`.

---

<a id="v16800"></a>
## 2026-10-23 — Revisões: copiar passagens/lista e alvo exato (v0.168.0)

**Pedido:** (1) botão copiar em PASSAGENS sem OS e sem "+N extras"; (2) botão
copiar na LISTA para colar no Excel; (3) alvo preciso — última 60.306 com alvo
70.000 chamava o cliente cedo (faltavam 9.694, não 10.000).

**Feito:**
- `parseRevisoes.ts`: `kmAlvo = base.km + 10000` (saiu `proximoMultiplo10k` +
  seu teste); `textoPassagensParaCopiar` (DATA ⇥ KM ⇥ REVISÃO, sem OS/extras).
  Ex.: SW4 70.805 → alvo 80.805, estimada 04/09/2026 (era 80.000/28/08).
- `historicoRevisoes.ts`: `textoListaParaExcel` (cabeçalho + 9 colunas com TAB:
  CHASSI, VEÍCULO, NOME, WHATSAPP, PREVISÃO, KM ALVO, REV, ÚLTIMA, ÚLTIMO KM).
- `RevisoesApp`: botão copiar nos dois cards (padrão Copy/Check verde).
- Testes: alvo exato (Yaris 70.306, SW4 80.805/04/09) + 2 de copiar.

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **282/282**;
build único autocontido. Selo `v0.168.0`.

---

<a id="v16700"></a>
## 2026-10-23 — Revisões: PRÓXIMA sem textos longos (v0.167.0)

**Pedido:** no card PRÓXIMA REVISÃO, remover o bloco de texto (chassi/veículo/
última/ritmo/estimada/previsão) e a frase explicativa — não são necessários.

**Feito (`src/revisoes/RevisoesApp.tsx`, só UI):**
- Saíram os dois parágrafos; o card fica só com os 4 quadros (KM alvo, Data
  limite, Ritmo médio, Previsão) + Nome/WhatsApp + Adicionar à lista.
- Junto saiu o botão de copiar (copiava justamente o texto removido) e o código
  morto (`textoProjecao`, `copiarProjecao`, estado `copiado`, ícones Check/Copy).

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **280/280**;
build único autocontido. Selo `v0.167.0`.

---

<a id="v16600"></a>
## 2026-10-23 — Revisões: pilha esquerda, 3 últimas e backup verificado (v0.166.0)

**Pedido:** PRÓXIMA abaixo de PASSAGENS (coluna esquerda em pilha, liberando a
LISTA da direita); PASSAGENS só com as 3 últimas; COLAR com 5 linhas visíveis;
remover a frase do rascunho; confirmar que o EXPORTAR BACKUP salva tudo
(orçamentos + flyer + revisões).

**Feito (só UI em `RevisoesApp.tsx`, sem lógica nova):**
- Grade do topo virou pilha à esquerda (COLAR + PASSAGENS + PRÓXIMA) com a LISTA
  ocupando a direita inteira; saiu a 2ª grade de baixo.
- `passagensRecentes` com `.slice(0, 3)` (título "ÚLTIMAS 3 DE N"); a previsão
  continua usando o histórico completo.
- Textarea `h-[280px]` → `h-[190px]` (~5 linhas); frase do rascunho removida.
- Backup: confirmado que `CHAVES_BACKUP` já tinha `revisoes_texto_v1` e
  `revisoes_historico_v1` (esta com merge por id); +2 testes em
  `tests/backup.test.ts` travando a cobertura (inclui + mescla).

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **280/280**;
build único autocontido. Selo `v0.166.0`.

---

<a id="v16500"></a>
## 2026-10-23 — Revisões: aba larga, PASSAGENS e PRÓXIMA lado a lado (v0.165.0)

**Pedido:** PASSAGENS e PRÓXIMA REVISÃO lado a lado; alargar as colunas da aba
(estava estreita para as informações).

**Feito (`src/revisoes/RevisoesApp.tsx`, só UI):**
- Container saiu de `max-w-[1150px]` para a largura cheia do `main` (~1340px) —
  cada coluna passa de ~560px para ~650px.
- Segunda grade `lg:grid-cols-2`: PASSAGENS à esquerda, PRÓXIMA REVISÃO à
  direita (empilham no mobile).

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **278/278**;
build único autocontido. Selo `v0.165.0`.

---

<a id="v16400"></a>
## 2026-10-23 — Revisões: 2 colunas e sem DADOS DO VEÍCULO (v0.164.0)

**Pedido:** COLAR PASSAGENS e LISTA DE PREVISÕES lado a lado (lista à direita, em
cima); remover o card DADOS DO VEÍCULO (chassi/modelo já aparecem na lista).

**Feito (`src/revisoes/RevisoesApp.tsx`, só UI):**
- Topo em `grid gap-6 lg:grid-cols-2 items-start`: COLAR à esquerda, LISTA à
  direita (empilha no mobile); PASSAGENS + PRÓXIMA REVISÃO seguem abaixo.
- Removidos o card DADOS DO VEÍCULO e o componente `Linha` (o `dados.veiculo`
  continua alimentando a lista ao salvar — sem mudança de lógica).

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **278/278**;
build único autocontido. Selo `v0.164.0`.

---

<a id="v16300"></a>
## 2026-10-23 — Revisões: lista enxuta (1 data, modelo, 1 linha, horário) (v0.163.0)

**Pedido:** na lista, remover a 2ª data (amarela) e ficar só com o campo editável;
modelo ao lado do chassi; nome + WhatsApp + previsão + relógio numa linha só;
ao lado do relógio só o horário (sem "Avisar em dd/mm/aaaa HH:mm").

**Feito (`src/revisoes/RevisoesApp.tsx`, só UI):**
- Saiu o `span` amarelo com a data duplicada — a data aparece só no
  `<input type="date">` (editável, move o lembrete junto como antes).
- Cabeçalho do item em 1 linha: `CHASSI · MODELO` (+ linha pequena de última/km/ritmo).
- Nome + telefone + previsão + WhatsApp + relógio + horário num único flex
  (quebra só em tela estreita); horário = `lembreteTxt.split(' ')[1]` (HH:mm).
- Sem mudança de lógica: testes intactos.

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **278/278**;
build único autocontido. Selo `v0.163.0`.

---

<a id="v16200"></a>
## 2026-10-23 — Revisões: previsão pelo ritmo de rodagem (v0.162.0)

**Pedido:** não mostrar só os limites (km alvo + 12 meses) — estimar quando o
cliente roda os próximos 10 mil km pelo histórico. Ex.: SW4 8AJBA3FS9R0361321
(48.469 em 05/12/2025 → 60.419 em 25/03/2026 → 70.805 em 11/06/2026).

**Feito:**
- `parseRevisoes.ts`: `calcularRitmo` (só intervalos com data e km crescentes;
  média = km total / dias totais) + `diferencaDias` + `formatarKmPorDia`.
  `projetarProxima` ganha `kmPorDia/ultimoKmPorDia/diasTotais/kmTotais`,
  `dataEstimadaPorRitmo` (km que faltam / ritmo, dia arredondado para cima) e
  `dataPrevista` = mais próxima entre estimada e limite (`motivoPrevisao`).
  Ex.: 22.336 km em 188 dias = 118,8/dia → faltam 9.195 → 78 dias → 28/08/2026
  (bem antes do limite 11/06/2027, motivo ritmo). 1 passagem só = sem ritmo.
- `RevisoesApp`: card mostra RITMO MÉDIO (total + último intervalo) e PREVISÃO em
  destaque (verde); texto de copiar inclui ritmo/estimada/motivo; lista salva a
  `dataPrevista` do ritmo (com motivo + km/dia visíveis no item).
- Testes: +2 (SW4 com dias 110/78 e estimada 28/08/2026; 1 passagem = limite).

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **278/278**;
build único autocontido. Selo `v0.162.0`.

---

<a id="v16100"></a>
## 2026-10-23 — Revisões: lista de previsões com lembrete e WhatsApp (v0.161.0)

**Pedido:** montar a lista da próxima passagem por cliente (chassi + data prevista),
com lembrete para enviar mensagem na data (editável) + botão WhatsApp como nos
orçamentos/flyer + campos nome e WhatsApp abaixo da projeção. Previsão ainda em teste.

**Feito:**
- `src/revisoes/utils/historicoRevisoes.ts` (novo, `revisoes_historico_v1`): um item
  por chassi (recolar atualiza, não duplica; vazio em nome/tel mantém o anterior);
  `dataPrevista` editável move o `lembreteEm` junto (mantém a hora; sem lembrete cria
  às 09:00); `atualizarContato/Lembrete`, `ordenarPorPrevisao`, conversões
  pt-BR↔`input[type=date]`↔ISO e `rotuloRevisao`.
- `src/revisoes/RevisoesApp.tsx`: PRÓXIMA REVISÃO ganha Nome + WhatsApp +
  "Adicionar à lista" (chassi + data); LISTA DE PREVISÕES com nome/tel editáveis,
  data via `<input type=date>` + texto, `BotaoWhats`, `BotaoRelogio/EditorLembrete`,
  excluir com confirmação e destaque ao vir do sino/popup.
- Global: `lembretes.ts` ganha origem `revisao` (rótulo nome/chassi/data);
  `SinoLembretes` (excluir/reprogramar/"Revisão"), `App` (abre a aba Revisões e
  conclui) e `LembreteHistorico` ("Ir para revisão", cabeçalho genérico) cobrem a
  nova origem; `backup.ts` inclui a chave na lista (merge por id) e no aviso.
- Testes: `tests/revisoes.test.ts` +7 (conversões, salvar/atualizar, data→lembrete,
  ordenação, sino global).

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **276/276**;
build único autocontido. Selo `v0.161.0`.

---

<a id="v16000"></a>
## 2026-10-23 — Nova aba REVISÕES: colar passagens Toyota + próxima revisão (v0.160.0)

**Pedido:** quarta aba à direita de DADOS, chamada REVISÕES, para colar as passagens do
portal Toyota e projetar a próxima. Primeira etapa: só o campo de colar (o usuário diz
depois o que extrair). Exemplo Yaris 9BRKC9F35M8127574 com 4 passagens.

**Feito:**
- `src/revisoes/utils/parseRevisoes.ts` (puro): `parseTextoRevisoes` extrai chassi,
  ano fab./mod., produção, veículo, katashiki, venda/entrega, distribuidor e Toyota 10
  (vigência + km) + passagens `Posição/Abertura/KM/OS` com extras "Outros";
  `projetarProxima` = última por data → próximo múltiplo de 10k no km + 12 meses na
  data (regra Toyota, o que ocorrer primeiro); `extrairNumeroRevisao` prefere o nº
  antes do REVISAO ("5 REVISAO 50 000" → 5, não 50); rascunho `revisoes_texto_v1`.
- `src/revisoes/RevisoesApp.tsx`: card COLAR PASSAGENS (textarea 280px + play +
  limpar, mesmo padrão das outras abas) + DADOS DO VEÍCULO + PASSAGENS (N) em tabela
  (recentes primeiro) + PRÓXIMA REVISÃO (KM alvo + data limite + copiar).
  Ex.: 60.306 em 14/10/2026 → 70.000 km ou 14/10/2027 (revisão 07).
- `src/App.tsx`: `Aba` + `ABAS` ganham `revisoes` (à direita de Dados, mesma regra
  hidden para não perder o digitado); `rotulos.ts` e `backup.ts` incluem a aba/chave.
- Testes: `tests/revisoes.test.ts` (7 casos com o exemplo real do usuário).

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **269/269**;
build único autocontido. Selo `v0.160.0`.

---

<a id="v15900"></a>
## 2026-10-16 — Relatório: soma mensal em bruto dos aprovados + parciais no topo (v0.159.0)

**Pedido:** no histórico, somar os valores aprovados — aprovados e parciais (o difícil)
— puxando dos salvos antigos, com soma mensal. Exibir no topo do Relatório junto ao
`%`, sem mexer no copiar-para-Excel. Decisões do usuário: valor em **bruto**, parcial
= **só itens marcados (sem revisão)**.

**Feito:**
- `src/utils/relatorio.ts`: novas `valorAprovadoBruto(r)` + `somasAprovadasBruto(lista)`
  (puras, sem exceção). V puro → `totalGeral` do snapshot (revisão + tudo, sem
  recalcular); parcial (P, V com desmarque misto, X com algo aprovado — mesmo recorte
  do `%`) → `processQuote` dos textos salvos + soma dos `item.value` marcados, sem
  revisão e sem desconto (vale nos salvos antigos, sem migração); demais → 0.
  Sem marca não soma (igual ao `%`).
- `src/components/RelatorioModal.tsx`: topo passa a mostrar
  `Aprovados X% (R$ A) · Parcial Y% (R$ P) · Não aprovados Z% · N orçamento(s) ·
  Total aprovado R$ T`, no mesmo recorte do mês filtrado. `relatorioParaExcel`/
  `linhaRelatorio` intactos (Excel sem coluna nova).
- Testes: +2 em `tests/relatorio.test.ts` (regras por categoria + soma respeitando o
  mês; X+parcial soma o marcado, V cheio degenerado e sem-marca zeram).

**Validação:** typecheck limpo; lint só warnings conhecidos; `npm test` **262/262**;
build único autocontido. Selo `v0.159.0`.

---

<a id="v15800"></a>
## 2026-10-16 — Meia-noite: escrita branca na linha ITEM/DESCRIÇÃO/VALOR (v0.158.0)

**Pedido:** a cor da escrita nessa linha "ITEM, DESCRIÇÃO, VALOR (R$)" deve ser branca
(no tema azul meia-noite).

**Causa:** a regra do acento CLARO (`[data-tema='meianoite'] .bg-blue-600.text-white`
→ `color: var(--tema-acento-texto)`) foi feita para o **botão** primário (bege com
texto escuro), mas o `tr` do cabeçalho do orçamento usa as MESMAS classes — então o
texto herdava o escuro (`#1a2740` na interface; o reset da saída trocava pelo azul
escuro original). No grafite não há essa regra (acento azul sustenta branco).

**Feito (`src/index.css`, só interface):**
- Regra do texto escuro com escopo em `button` (vale nos 4 temas de acento claro:
  meianoite, grafiteterra, chocolate, cobre) — o `tr` do cabeçalho volta ao branco
  do `text-white`.
- Garantia explícita: `[data-tema='meianoite'] thead tr.bg-blue-600, th { color: #fff !important; }`
  (fundo continua o painel escuro igual ao grafite, v0.157.0).

**Validação:** typecheck limpo; lint sem erros; `npm test` **260/260**; build único
autocontido. Selo `v0.158.0`.

---

<a id="v15700"></a>
## 2026-10-16 — Meia-noite: tabelas sem negrito + header ITEM/DESCRIÇÃO/VALOR cor grafite (v0.157.0)

**Pedidos (tema azul meia-noite):**
1. Dentro das tabelas, o conteúdo (o que é escrito) sem negrito.
2. Na geração de orçamentos, a linha dos títulos "ITEM, DESCRIÇÃO, VALOR (R$)"
   na mesma cor da linha do tema grafite.

**Feito (`src/index.css`, só interface — o PNG do cliente segue igual ao grafite dentro da saída):**
- Corpo das tabelas (aba Dados) sem negrito no meianoite, igual ao grafite/técnico/azul:
  `[data-tema='meianoite'] tbody td input[type='text'], [data-tema='meianoite'] tbody td [data-grifo] { font-weight: 400; }`
  (input + overlay do grifo juntos, senão as larguras divergem; cabeçalho segue bold).
- Cabeçalho compartilha a regra do grafite:
  `[data-tema='grafite'] thead th, [data-tema='meianoite'] thead th { background-color: var(--tema-painel) !important; }`
  — na saída (`#printable-quote`) os dois caem no painel resetado (original), então a linha
  ITEM/DESCRIÇÃO/VALOR fica idêntica nos dois temas; nos Dados o painel é mais claro que o
  fundo nos dois (marca do estilo Claude).

**Validação:** typecheck limpo; lint só com warnings conhecidos (`set-state-in-effect`);
`npm test` **260/260**; `npm run build` gera `dist/index.html` autocontido (~17 MB, sem
`<script src>`/`<link>` externos). Selo `v0.157.0`.

---

<a id="v15600"></a>
## 2026-10-15 — Separador branco nas tarjas + reprogramar lembrete no sino (v0.156.0)

**Pedidos:**
1. Um "cortesinho" branco entre "EM ATÉ 10X NO CARTÃO" e "PIX / DINHEIRO / DÉBITO" —
   espessura de barra.
2. **Reprogramar lembrete**: o clique no aviso piscante continua concluindo (mantido), mas
   na lista "TODOS OS LEMBRETES" do sino cada item ganha um **ícone para reprogramar**.

**Feito:**
- Tarja: `<div className="w-[4px] shrink-0 bg-white" aria-hidden />` entre as duas metades
  (mesma espessura da barra vermelha da MEDIDA). Cada metade ficou 181px; o texto de 171px
  continua sobrando ~5px de cada lado.
- `lembretesRapidos.ts`: nova `atualizarRapido(id, quando)` (data inválida não muda nada).
- `SinoLembretes.tsx`: estado `reprogramando` (chave `origem:id`) + `novoQuando`; botão
  ícone `Clock` em cada item (`aria-label` "Reprogramar lembrete <rótulo>", `aria-pressed`
  quando aberto) e editor embaixo do item (datetime-local + Confirmar/Cancelar). Reprograma
  os TRÊS tipos: rápido (`atualizarRapido`), flyer (`atualizarLembreteFlyer`) e orçamento
  (`atualizarLembreteHistorico`) — sem observação no editor do sino, então a observação
  existente é **preservada** (as funções só mexem nela quando recebem o 3º parâmetro).
  Fechar o sino (qualquer caminho) zera o editor aberto.
- Testes: unit de `atualizarRapido` (lembretesRapidos) + smoke de tela ("sino: reprograma um
  lembrete pela lista") — confere o localStorage e a data nova na lista.

**Validação:** screenshot do sino com o editor aberto (Playwright) + zoom da tarja;
typecheck/lint limpos; `npm test` **260/260**. Selo `v0.156.0`.

---

<a id="v15500"></a>
## 2026-10-15 — Vitrine: tarjas 14px e divisão reta (sem corte itálico) (v0.155.0)

**Pedido:** aumentar mais um pouco a fonte das tarjas (retângulo do mesmo tamanho) e tirar o
"corte itálico" que divide as duas frases (a divisão diagonal `clip-path` entre vermelho e
verde).

**Feito:** os `clip-path` diagonais saíram — a divisão entre as tarjas é **reta (vertical)**,
como as primeiras sugestões do `ideias/vitrine-banners.md`. Com a divisão reta o texto deixa
de ser aparado no vermelho, então a fonte foi de 13 → **14px** (medição: 171px em 183px de
tarja — 6px de folga de cada lado; caixa continua `h-[26px]`).

**Validação:** zoom no preview + medição no DOM; typecheck/lint limpos; `npm test`
**258/258**. Selo `v0.155.0`.

---

<a id="v15400"></a>
## 2026-10-15 — Vitrine: títulos do rodapé alinhados + símbolo Toyota na MEDIDA (v0.154.0)

**Pedido:** (1) "PARCELAMOS" na mesma altura de "ALINHAMENTO" e "BALANCEAMENTO";
(2) símbolo da Toyota (só a marca, branco) entre o "TABELA DE OFERTAS" e a barra da
MEDIDA — mantendo "TABELA DE OFERTAS", um espaço, o símbolo e depois "/ MEDIDA 265/60R18".

**Causa do desalinhamento:** o `Beneficio` era `items-center`; o bloco do PARCELAMOS tem
apoio de 1 linha ("EM ATÉ 10X") enquanto os outros quebram em 2 — centrado, o título dele
descia. **Feito:** `items-start` no bloco + `self-center` no ícone: títulos todos na mesma
altura e ícones ainda centrados verticalmente.

**Símbolo Toyota:** o `assets/logo_toyota.png` (do header) é branco com alpha e tem o
símbolo em cima e o "TOYOTA" embaixo (faixas de alpha y 7–205 e 234–298). Extraído só o
símbolo (crop da faixa de cima, largura pelo alpha) para `tire/assets/toyota-simbolo.png`
(309x199) e usado na tarja com `h-[38px]` + `data-simbolo-toyota` (teste). O espaço entre o
"TABELA DE OFERTAS" e o símbolo vem do `flex-1`/`justify-end` do banner.

**Validação:** zoom do banner e do rodapé no preview; typecheck/lint limpos; `npm test`
**258/258**. Selo `v0.154.0`.

---

<a id="v15300"></a>
## 2026-10-15 — Vitrine: rodapé maior e textos novos (v0.153.0)

**Pedido:** aumentar as fontes do rodapé e trocar os textos dos 3 blocos:
**ALINHAMENTO** / "CORTESIA NA TROCA DOS 4 PNEUS"; **BALANCEAMENTO** / "E MONTAGEM CORTESIA";
**PARCELAMOS** / "EM ATÉ 10X".

**Feito:** `Beneficio` com título 16,5 → **18px** (`tracking-tight`), apoio 14,5 → **15,5px**
(`text-white/85`), ícones 42 → **44** e `gap-3`; os três usos agora são
`Alinhamento/"Cortesia na troca dos 4 pneus"`, `Balanceamento/"e montagem cortesia"`,
`Parcelamos/"em até 10x"` (maiúsculas pelo CSS). Testes atualizados para os textos novos.

**Gotcha (medição obrigatória):** "BALANCEAMENTO" a 18px dá **163px** e a área útil do bloco
é **164px** (bloco 249 = px 14×2 + ícone 44 + gap 12) — encaixa por ~1px; por isso o
`tracking-tight` no título. Medido no DOM (Inter); em fonte mais larga o título invade só o
padding de 14px (não quebra o divisor). "CORTESIA NA TROCA DOS 4 PNEUS" quebra em 2 linhas
naturalmente.

**Validação:** medição de DOM + zoom no preview; typecheck/lint limpos; `npm test`
**258/258**. Selo `v0.153.0`.

---

<a id="v15200"></a>
## 2026-10-15 — Vitrine: tarjas sem itálico, 13px, retângulo igual (v0.152.0)

**Pedido:** aumentar de novo a fonte de "EM ATÉ 10X NO CARTÃO" e "PIX / DINHEIRO / DÉBITO"
(com os espaços nas barras) sem aumentar o retângulo vermelho/verde, e **tirar o itálico**.

**Feito:** tarjas de `text-[12.5px] italic` → **`text-[13px]` sem itálico** e SEM o
`tracking-[0.02em]` (o tracking extra era o que encostava o "TÃO" do vermelho no corte
diagonal: sem ele o texto cai de 163 para 158px). Caixa e larguras intactas (`h-[26px]`,
183px por metade). Folgas medidas no DOM (Inter): vermelho 158px dentro de 183 (5px até o
corte no ponto mais apertado), verde 158px com 10px de folga.

**Validação:** zoom no preview + medição no DOM; typecheck/lint limpos; `npm test`
**258/258**. Selo `v0.152.0`.

---

<a id="v15100"></a>
## 2026-10-15 — Vitrine: fonte das tarjas maior + "Sob" centralizado (v0.151.0)

**Pedido:** (1) aumentar a fonte das frases "EM ATÉ 10X NO CARTÃO" e "PIX / DINHEIRO /
DÉBITO" (agora com espaço antes/depois das barras) **sem aumentar o retângulo** vermelho/verde;
(2) no selo "Sob encomenda", centralizar a palavra "Sob" em relação a "Encomenda".

**Feito:**
- Tarjas: `text-[11px]` → **`text-[12.5px]`** (+ `whitespace-nowrap` p/ garantir linha única);
  caixa continua `h-[26px]` e larguras idênticas. Medição no DOM (Inter): 158px de texto na
  tarja de 183px — sobra p/ o corte diagonal. Texto do verde virou **"Pix / Dinheiro / Débito"**
  (o CSS uppercase renderiza "PIX / DINHEIRO / DÉBITO"); testes atualizados.
- Selo: **`text-center`** no div com `[writing-mode:vertical-rl]` — no modo vertical o
  `text-align` corre no eixo inline (vertical), então "Sob" (coluna curta) ficou centrado em
  relação a "Encomenda" (coluna longa). Tamanho/largura do selo não mudaram (26px).

**Validação:** zoom no preview (tarja + selo) + export PNG real (1500px) conferidos; typecheck/
lint limpos; `npm test` **258/258**. Selo `v0.151.0`.

---

<a id="v15000"></a>
## 2026-10-15 — Vitrine: valores bem maiores + logos maiores sem padding (v0.150.0)

**Feedback:** o usuário NÃO percebeu os aumentos da v0.149.0 (valores 37/39, logos 205) —
"+2px/+4px" foi sutil demais. Pediu de novo: valores um pouco maiores (PIX levemente maior
que o 10x) e logos um pouco maiores.

**Feito:**
- `PrecoGrande`: `tracking-tight` → **`tracking-tighter`** (dígitos mais densos abrem espaço)
  e números **40px (10x) / 43px (PIX)** — R$ 17 e centavos 20 iguais nos dois. Medido no DOM
  (fonte Inter): texto do PIX = 177px na célula de 183px (3px de margem de cada lado);
  no Segoe UI do Windows a folga é maior.
- Brands: coluna da marca 224 → **232px SEM padding lateral** (o `px-2` saiu) e badge
  `max-w-[226px] max-h-[66px]` → os logos ganharam ~10% de largura SEM tirar espaço dos
  valores (a coluna ficou 8px mais larga e a grade perdeu só 4px por célula).
- PNGs de `tire/assets/marcas/*.png` **re-recortados** (margem transparente 8px → 4px):
  ~+8% de conteúdo por altura; ajuda também a faixa do topo (que é height-capped).
- `TituloColunas`: `marginLeft 316→324`, `width 376→366`.

**Gotchas:**
- ⚠️ Crescimentos pequenos (≤6%) **não se percebem** lado a lado — para "um pouco maior"
  funcionar, mexer em TAMANHO + DENSIDADE (tracking) juntos, como aqui.
- ⚠️ No headless (DejaVu) a medição "Arial" estoura — não usar como referência absoluta; a
  régua é o Inter (≈ Segoe UI), com folga p/ fonte mais larga. Medições de DOM > olhômetro.
- O selo "Sob encomenda" (26px, dentro do espaçador) NÃO foi tocado — a folga do valor à
  vista até ele ficou em 3px (Inter) e o export real bateu com o preview.

**Validação:** medição de DOM (texto × célula × selo), preview real (Inter) e export PNG
real com linha estoque 0; typecheck/lint limpos; `npm test` **258/258**. Selo `v0.150.0`.

---

<a id="v14900"></a>
## 2026-10-15 — Vitrine: PIX maior que o 10x + valores/logos maiores + selo afinado (v0.149.0)

**Pedido:** aumentar de novo os valores; o valor do PIX/DINHEIRO/DÉBITO deve ficar **um pouco
maior** que o do "EM ATÉ 10X NO CARTÃO"; aumentar de novo os logos das marcas (ao lado dos
valores).

**Feito:**
- `PrecoGrande` ganhou o prop `maior` (`data-preco="vista"|"10x"`): NÚMERO do PIX/à vista em
  **39px** contra **37px** do 10x (R$ e centavos iguais nos dois: 18/20px). Células de preço
  ficaram **sem px** e o preço centrado.
- `MarcaBadge` 194 → **205px** de largura / 56 → **60px** de altura; coluna da marca 210 →
  **224px** (a grade dos preços foi para 374px reais — 2 a menos que a conta "718−312" por
  causa da borda de 1px do flyer + arredondamento).
- **Selo "Sob encomenda" afinado** (a parte que ninguém pediu, mas era preciso): ele tinha
  ~44px de largura (vira 3 colunas verticais) e **invadia a coluna do PIX**; com o valor à
  vista maior, o último dígito ficava atrás dele. Agora: `text-[7.5px]`, `tracking .06em`,
  `h-[76px]` (força 2 colunas) e `right-0` → **26px**, exatamente dentro do espaçador de 26px
  do selo (que existe desde a v0.144.0 para a divisória 10x/à vista ficar alinhada em todas
  as linhas). Conseguido com medição no DOM: folga do valor à vista até o selo = **7,5px**
  (pior caso: preços com dois "0", que são os mais largos).
- Teste novo: cada linha tem `data-preco="10x"` (classe `text-[37px]`) e `data-preco="vista"`
  (classe `text-[39px]`).

**Gotchas:**
- ⚠️ **Fonte do headless não é métrica real**: sem override, o flyer cai em DejaVu (muito
  mais largo) e os valores parecem estourar; na validação de verdade usei Inter (≈ Segoe UI
  do Windows). Ainda assim, o tamanho do PIX foi escolhido com folga p/ aguentar fonte mais
  larga: 172px de texto em ~184px disponíveis até o selo.
- ⚠️ **Tailwind:** classes dinâmicas (`text-[${x}px]`) NÃO são geradas pelo scanner — sizes
  por classe estática condicional (`maior ? 'text-[39px]' : 'text-[37px]'`).
- `writing-mode: vertical-rl` + `rotate-180` do selo sobrevive ao export do `html-to-image`
  (conferido no PNG de 1500px com uma linha estoque 0).

**Validação:** medições de DOM (texto vs célula vs selo) + preview real (fonte Inter) + export
PNG real; typecheck/lint limpos; `npm test` **258/258**. Selo `v0.149.0`.

---

<a id="v14800"></a>
## 2026-10-15 — Vitrine: tarja-título das colunas + valores/logos maiores (v0.148.0)

**Pedido:** implementar a sugestão **02 como TÍTULO das colunas** (aprovada nos mockups de
`ideias/vitrine-banners.md`): as tarjas vermelha/verde aparecem **uma vez só**, abaixo da
MEDIDA e acima dos primeiros valores — **não** repetidas em cada linha. Junto: **valores um
pouco maiores** e **logos das marcas (ao lado dos valores) um pouco maiores**. A palavra
"VALOR" na tarja verde ficou pendente (o usuário decidiu depois de ver esta versão).

**Feito:**
- Novo `TituloColunas` no `FlyerVitrine.tsx`: `data-titulo-colunas`, `h-[26px]`,
  `marginLeft 302` (92 do pneu + 210 da marca) e `width 390` (área dos preços:
  750 − 32 de `px-4` − 92 − 210 − 26 do espaçador) — alinhado exatamente com as colunas.
  **Colado** na tarja azul em cima (`pt-0` no container, o `<div>` da tarja é o 1º filho) e
  na 1ª linha embaixo (o `space-y-3` fica num wrapper só das linhas). Estilo 02: itálico +
  `clip-path` diagonal no meio (`calc(100% - 10px)` no vermelho / `10px` no verde).
- As linhas ficaram **só com os valores**: saíram as etiquetas "Em até 10x no cartão" e
  "À vista"; a divisória central (`border-r`) ficou e continua o traço do corte da tarja.
- `PrecoGrande` 15/31/17px → **17/35/19px**; `MarcaBadge` `max-w-[174px] max-h-[52px]` →
  **`max-w-[194px] max-h-[56px]`** e coluna da marca 194 → **210px**.
- Teste novo em `flyer_vitrine`: a tarja aparece **1×** (`data-titulo-colunas`), com os dois
  textos, e o container `[data-linhas-pneu]` **não** contém "Em até"/"Pix/Dinheiro"/"À vista".

**Gotchas:**
- ⚠️ Tailwind v4: `space-y-3` usa **`margin-bottom`** nos filhos (não `margin-top`) — ao
  inserir a tarja como primeiro filho do wrapper de linhas, ela ganharia 12px embaixo e a 1ª
  linha também; por isso a tarja **saiu do `space-y`** (wrapper só das linhas).
- ⚠️ No headless o flyer cai na fonte do sistema (DejaVu) e os valores a 35px ficam "espalhados"
  (parece sobrepor as colunas) e o texto da tarja quebra linha — **artefato do contêiner**: na
  validação precisa forçar Inter/Arial no flyer (como nos mockups). Confirmado com a fonte
  real: valores com folga na coluna (≈160px em 195px).
- `clip-path` e `drop-shadow` sobreviveram ao export real (html-to-image, 1500px).

**Validação:** preview real (com override de fonte) + **PNG exportado** conferidos; typecheck/
lint limpos; `npm test` **257/257**. Selo `v0.148.0`.

---

<a id="v14700"></a>
## 2026-10-15 — Vitrine: pneu realista na linha (foto) (v0.147.0)

**Pedido:** "o desenho dos pneus que ficam no lado esquerdo [das linhas] — não gostei, quero
algo mais realista". O ícone era um SVG de traço (aro cinza chapado).

**Fonte do pneu:** recorte do PRÓPRIO flyer de referência do usuário (raiz do repo,
`Ofertas de Pneus Toyota Weiland.png`) — os pneus dele são renderizações 3/4 com aro de liga
e sombra. Linhas 1–5 usam o mesmo pneu de estrada; a linha do BFGoodrich usa um pneu de
banda off-road (diferente no referência) → 2 assets.

**Pipeline (PIL/numpy, one-off):** crop `(28,512)-(152,662)` e `(28,1226)-(152,1372)`;
máscara `L<145`; **maior componente conectado** (tira a linha solta da borda do cartão que
ficava no recorte); preenche os furos internos (miolo do aro/buracos entre raios) por
flood-fill da borda; alpha = máscara com blur 0.6px (borda suave); **upscale 2.2x** Lanczos
(nativo 124x150 é pequeno pro export de 2x) + `UnsharpMask(radius=2, 55%)`; salva RGBA em
`tire/assets/pneu.png` e `pneu-offroad.png` (Vite inlineia em base64 — segue offline/único).
A sombra aterrada do referência veio junto de graça (parte do componente escuro do pneu).

**Feito:** `PneuIcone` (SVG) saiu; entrou `FotoPneu` (`img` `h-[76px] w-auto`, `data-pneu`),
com off-road só quando `marca.id === 'BFGOODRICH'` (desconhecidas caem no de estrada). As
linhas cresceram ~2px (flyer 1075→1087px a 750 — a Vitrine não é contrato pixel a pixel).

**Validação:** teste novo em `flyer_vitrine` (2 linhas → `regular` + `bfgoodrich`); screenshot
do preview e **export PNG real** (1500px) conferidos; typecheck/lint limpos; `npm test`
256/256. Selo `v0.147.0`.

---

<a id="v14600"></a>
## 2026-10-15 — Vitrine: logos da faixa do topo um pouco maiores (v0.146.0)

**Pedido:** aumentar um pouco os logos das marcas na parte superior (a faixa fixa da v0.145.0).

**Feito:** `h-[15px]` → `h-[20px]` no logo da faixa do topo (a de baixo, por linha, não mudou).
Ainda cabe tudo numa linha no `justify-between`: a soma das larguras a 20px dá ~624px
(+32px de `px-4`) em 750px — sobram ~19px entre logo e logo. Conferido no preview real e no
**PNG exportado** (1500px): sem corte, sem quebra de linha, realce branco intacto.

**Validação:** typecheck/lint limpos; `npm test` 255/255. Selo `v0.146.0`.

**Junto:** o script `test` do `package.json` voltou a ser `vitest run --testTimeout=20000`
(é o comando que o AGENTS já documentava; a flag tinha se perdido — sem ela, o
`app_smoke` > "migra nomes antigos…" estourava os 5s padrão *às vezes*, o flake conhecido
"a suíte grande; 5s estourava sob carga").

---

<a id="v14500"></a>
## 2026-10-15 — Vitrine: faixa fixa das 6 marcas no topo, sobre a foto (v0.145.0)

**Pedido:** no flyer Vitrine da loja, **bem no topo, bem pequeno, numa linha só**, as
logomarcas **Michelin, BF Goodrich, Bridgestone, Pirelli, Yokohama e Dunlop** — **sem fundo**
(transparente, "para aparecer a loja no fundo"). É uma lista **FIXA** (as 6 marcas da loja,
independe da tabela de pneus) — diferente da faixa dinâmica da v0.141.0, removida na v0.142.0.

**Feito:** `MARCAS_TOPO` (na ordem pedida) sobreposta na **própria foto** da loja
(`absolute top-0 … flex justify-between px-4 pt-[8px]`, linha única) com `h-[15px]` cada —
fundo 100% transparente (os PNGs da v0.143.0 já são recortados no alpha). Cada logo leva um
**realce branco** (`filter: drop-shadow(0 0 1.5px …) drop-shadow(0 0 3px …)`): sem ele o
"MICHELIN" azul sumia em cima do **totem escuro** da Toyota que aparece no canto esquerdo da
foto (conferido no screenshot). O realce **não é fundo** — é só um contorno que desaparece
sobre fundos claros. Testes travam a ordem das 6 (`data-logo-topo`) e a independência da
tabela; as consultas antigas de `img[alt]` foram escopadas em `[data-linhas-pneu]` (a faixa do
topo usa alt = nome da marca e entraria nas contagens — p.ex. Dunlop apareceria "sempre").

**Validação:** screenshot real (Playwright, preview sem o zoom/scale) e **PNG exportado de
verdade** (fluxo "Confirmar e Baixar Imagem", 1500px) conferidos — a faixa e o realce saem no
export. typecheck/lint limpos; `npm test` 255/255. Selo `v0.145.0`.

---

<a id="v14400"></a>
## 2026-10-14 — Vitrine: logos maiores + divisória alinhada (v0.144.0)

**Pedido:** (1) aumentar um pouco o tamanho dos logos das marcas; (2) a divisória entre o
preço "10x" e o "à vista" deve ficar alinhada (mesmo x) em TODAS as linhas.

**Causa do desalinhamento:** o espaçador de 26px do selo "Sob encomenda" (v0.141.0) só era
renderizado nas linhas SEM estoque — a grade de preços (flex-1) encolhia 26px nessas linhas
e a divisória caía ~13px mais à esquerda que nas demais.

**Feito:** o espaçador virou FIXO em todas as linhas (`w-[26px] shrink-0` sempre) — a grade
de preços tem a mesma largura em todas e a divisória cai no mesmo x. A coluna da marca foi de
186→194px e o logo de `max-w-[152px] max-h-[46px]` → `max-w-[174px] max-h-[52px]`.

**Validação:** screenshot headless (com override Arial) conferindo o x da divisória igual nas
6 linhas; typecheck/lint limpos; `npm test` 254/254. Selo `v0.144.0`.

---

<a id="v14300"></a>
## 2026-10-14 — Logos da Vitrine com fundo transparente (v0.143.0)

**Pedido:** os logos ficavam num retângulo branco sobre a linha azulada. Queria o fundo
igual ao da linha — ou transparente ("obviamente Pirelli tem fundo amarelo, mas atrás do
amarelo tem um fundo branco").

**Causa:** o pipeline da v0.142.0 ACHATAVA tudo em branco (`achatar_branco`) — mesmo as
fontes que já eram transparentes (Michelin, Bridgestone, Yokohama, Dunlop, BFGoodrich
vieram RGBA/P com alpha) — e os SVGs foram rasterizados sobre fundo branco.

**Feito:** pipeline refeito preservando alpha: rasteriza os SVGs com fundo transparente
(`omitBackground: true`), recorta no bbox do ALPHA, margem transparente de 8px, largura
700px. Dois casos especiais:
- **Pirelli:** o PNG de origem tem fundo BRANCO opaco → flood-fill do branco a partir das
  bordas (BFS com limiar min(RGB)>=238 + 4 passadas de franja anti-aliasing 232→205) →
  transparente. As linhas brancas INTERNAS da caixa amarela (highlight do "P") não são
  alcançadas pelo fill (não são conectadas à borda) — ficam intactas.
- **Goodyear:** o SVG do worldvectorlogo tem um `<path fill="#fff">` de fundo embutido →
  removido por regex antes de rasterizar (senão, com omitBackground, sobrava o quadrado
  branco). Também rasterizar como `<img>` com largura fixa: inline o SVG com
  `width/height=2500` estourava a viewport e cortava o logo.
- Artefato medido: o raster inline anterior (body com o SVG) gerou um PNG 716x1474 (retrato)
  com o logo CORTADO — daí a regra de renderizar via `<img>` dimensionado.

**Validação:** painéis de conferência compostos sobre a cor exata da linha (`#eef2f8`)
para os 8 logos (cantos com alpha 0) + screenshot do flyer + export PNG real conferidos.
typecheck/lint limpos, `npm test` completo verde. Selo `v0.143.0`.

---

<a id="v14200"></a>
## 2026-10-14 — Vitrine: logos oficiais, sem faixa no topo, rodapé maior, 10x integral (v0.142.0)

**Pedido (4 itens):** (1) os logos de marca de texto "não ficaram exatamente iguais — é
impossibilidade?"; (2) REMOVER a faixa de logos do topo; (3) usar o espaço para AUMENTAR a
fonte do rodapé ("alinhamento cortesia…" está pequeno p/ ler no WhatsApp); (4) no valor
parcelado escrever **"Em até 10x"** e o **valor INTEGRAL** (não a parcela).

**Feito:**
- **Logos oficiais em imagem** por marca (não é impossibilidade — logo real é arquivo):
  baixados do Wikimedia Commons (Michelin com Bibendum + underline amarela, Bridgestone,
  Pirelli caixa amarela 1997, Yokohama, Dunlop, BFGoodrich) e do worldvectorlogo
  (Firestone script vermelho, Goodyear clássico; SVGs sem script — conferido). Pipeline
  one-off: rasteriza SVG via Playwright → achata em branco → recorta no conteúdo
  (`ImageChops.difference` + `getbbox`) → margem 12px → largura 700px → PNG em
  `src/tire/assets/marcas/`. Vite inlineia em base64 no build (nenhum fetch em runtime).
  O componente `<MarcaBadge>` usa `img` (alt = marca) quando existe arquivo; texto
  estilizado (`LogoTexto`) só para marca desconhecida.
- **Sem faixa no topo:** o componente não computa mais `marcasPresentes` para a faixa (a
  função continua em `marcas.ts`, ainda útil/testada); a foto da loja encosta no topo.
- **Rodapé maior:** título 16.5px (era 12.5), apoio 14.5px (era 11), ícones 42px (era 30),
  `py-[22px]` — legível no PNG do WhatsApp.
- **10x:** rótulo "Em até 10x no cartão" + `formatarPreco(priceInstallment)` (integral);
  a parcela `priceInstallment/10` saiu.
- Testes atualizados: `flyer_vitrine` valida `img[alt]` por marca (Dunlop só quando está na
  lista), fallback de texto, ausência da parcela (`,55` some) e presença do integral;
  `app_smoke` checa `img[alt="MICHELIN"]` no layout vitrine.

**Gotchas:** SVG do worldvectorlogo pode ter viewBox quadrado com conteúdo só numa faixa —
por isso a rasterização + recorte é no pipeline (não usar o SVG cru). JPEG/SVG de logo
antigo do Commons (Firestone velho, "Michelin" foto de prédio) foram descartados.

**Validação:** typecheck/lint limpos, `npm test` 253/253, build OK (zero referências
externas; logos + foto inline), screenshots headless com override Arial (fonte real do
usuário) e export PNG real de 1500px conferidos. Selo `v0.142.0`.

---

<a id="v14100"></a>
## 2026-10-14 — Layout Vitrine da loja no Tire Flyer (v0.141.0)

**Pedido:** o usuário subiu 2 imagens no repo (a foto da loja Toyota Weiand e um flyer de
referência "Tabela de Ofertas") e pediu o MESMO layout no Tire Flyer: foto da loja no topo,
logos das marcas, medida e valores. Regras: se houver pneu Michelin, a marca Michelin
aparece; se NÃO houver Dunlop, a marca Dunlop NÃO pode aparecer (ou ficar em branco) —
ou seja, a faixa de marcas é DINÂMICA, só com o que está na tabela.

**Feito:**
- Novo layout `vitrine` (7º): `tire/components/FlyerVitrine.tsx` — faixa de logos (só as
  marcas presentes), foto da loja (asset `tire/assets/loja.jpeg`, inline em base64 no build),
  banner "TABELA DE OFERTAS / MEDIDA", uma linha por pneu (pneu em SVG desenhado — não há
  foto por marca, badge da marca + modelo + "10X no cartão" com a PARCELA calculada
  (`priceInstallment / 10`) e "À VISTA") e rodapé com 3 serviços + listra vermelha.
- `tire/utils/marcas.ts`: `separarMarcaModelo` (Michelin SUV HT → marca MICHELIN + modelo
  "SUV HT"), `marcasPresentes` (dedup + ordem canônica: Michelin, Bridgestone, Pirelli,
  Yokohama, Dunlop, BFGoodrich, Firestone, Goodyear; desconhecidas depois) e `LOGO_MARCA`
  (cores de cada "logo" em texto: Michelin azul + underlinha amarela, Pirelli/Dunlop amarelo,
  etc.). A foto antiga da raiz virou asset via `git mv` (o PNG de referência ficou na raiz).
- Seletor: opção "Vitrine da loja" (ícone `Store`); `layoutFlyer.ts` aceita `vitrine`;
  `Flyer.tsx` dispatcha para o novo componente.
- Selo "Sob encomenda" (estoque 0): faixa vertical vermelha na borda direita da linha +
  ESPAÇADOR fixo de 26px quando fora de estoque — o preço nunca fica embaixo dele, em
  qualquer fonte (1ª tentativa com `pr-32` ainda encostava no DejaVu largo do headless).

**Testes:** `tests/flyer_vitrine.test.tsx` (separação marca/modelo, marcas presentes sem
Dunlop/dedup/ordem, render com só Michelin+Bridgestone → nenhum DUNLOP, com Dunlop →
presente, parcela/à vista formatados, selo de encomenda); `flyer_layout` e `app_smoke`
ganharam o layout novo; 253/253 verdes.

**Gotchas:**
- ⚠️ No headless do Playwright (build do Chromium 1248 ATUAL) TODO texto do app renderiza
  "espalhado" — o layout CLÁSSICO (contrato validado anos) sofre o mesmo, então é do
  ambiente (fontes de sistema/fontconfig do contêiner), não do código. Para validar visual,
  injetar `font-family: Arial` no nó do flyer via evaluate (reproduz o Chrome do usuário).
- ⚠️ Índice/aprendizado do contêiner: `dev`/preview usam transform scale(.5)+zoom .75; para
  screenshot fiel remover os dois via JS (`zoom: '1'` e `transform: 'none'`).
- ⚠️ O selo vertical usa `[writing-mode:vertical-rl]` + `rotate-180` (Tailwind v4 aceita
  propriedade arbitrária) e `class` de `aria-hidden` no espaçador.

**Validação:** `npm run typecheck` limpo, lint sem erros novos, `npm test` 253/253,
build OK (asset da foto inline base64, zero referências externas), export PNG real
(Playwright: download de `Promocao-265-60R18.png`, 1500px) com foto e layout corretos.
Selo `v0.141.0`.

---

<a id="v14000"></a>
## 2026-10-13 — Logo na borda esquerda (v0.140.0)

**Pedido:** os 22px da v0.139.0 foram imperceptíveis; logo deve ir bem mais à esquerda,
acima da coluna do MENU DADOS.

**Feito:** célula do logo com `-ml-[30px]` (x=0 do contêiner 1400px; regra confirmada no
bundle). Só interface.

**Validação:** `npm run typecheck` limpo, `npm test` **244/244**, `npm run build` OK.
Selo `v0.140.0`.

---

<a id="v13900"></a>
## 2026-10-13 — Logo colado à esquerda + aba ativa escura no latte (v0.139.0)

**Pedido:** (1) logo Toyota mais à esquerda (estava em `pl-[30px]`, alinhado à coluna do MENU
DADOS). (2) aba selecionada branca no latte → preta/escura como os campos Nº/DATA.

**Feito:** (1) célula do logo com `-ml-[22px]` (logo a 8px da borda, ainda acima da coluna
do menu). (2) `App.tsx`: `claro` agora inclui `latte`; ativa em `#2a1d12` (tom mais escuro do
latte, igual aos campos) e inativa em `#8b7558` — hex literais (slate remapeia no tema).
Só interface.

**Validação:** `npm run typecheck` limpo, `npm test` **244/244**, `npm run build` OK.
Selo `v0.139.0`.

---

<a id="v13800"></a>
## 2026-10-13 — Contraste no latte: % e Sim/Não do relatório escuros (v0.138.0)

**Pedido:** linhas de % do relatório + Sim/Não da coluna APROVADO sem contraste no latte.

**Feito:** overrides `[data-tema='latte'] [data-janela-relatorio] :is(span,td,th,p,label).text-{cor}`
(9 cores → tons escuros, mesma paleta do histórico v0.137.0) em `index.css`. Escopo exclui
botões de propósito (têm só ícone svg). Gancho `data-janela-relatorio` já existia.

**Validação:** `npm run typecheck` limpo, `npm test` **244/244**, `npm run build` OK (autocontido).
Selo `v0.138.0`.

---

<a id="v13700"></a>
## 2026-10-13 — Contraste no latte: textos do histórico em cores escuras (v0.137.0)

**Pedido:** no tema claro Latte, nome/placa/chassi/telefone/Nº/datas dos cartões do histórico
(orçamentos + flyer/CONTATO) sem contraste no bege.

**Feito:** gancho `data-historico="1"` na lista do `HistoricoBase` (vale pros dois históricos)
+ 10 overrides `[data-tema='latte'] [data-historico] .text-{sky,blue,amber,teal,green,violet,
red}-300 e slate-400/500/600` para tons bem escuros em `index.css`. Escopo só-histórico para
não mexer em acentos de outras telas; saídas intactas (não seguem tema).

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**244/244** — inclui teste novo do gancho. `npm run build` OK (~16 MB, autocontido).
Selo `v0.137.0`.

---

<a id="v13600"></a>
## 2026-10-13 — Parcial soma nos Aprovados da linha do mês + Dados sem negrito no azul (v0.136.0)

O usuário pediu uma galeria de direções de layout (20 mockups renderizados fora do repo, SVG→PNG),
escolheu 5 e pediu para **acrescentá-los aos temas existentes** (sem remover nenhum). Como o app
tem **layout fixo**, o sistema de temas só troca **paleta + fonte** — então "implementar os 5" =
adicionar 5 paletas/fontes, não 5 layouts.

- **5 temas novos** (`src/utils/tema.ts` no `Tema`/`TEMAS_VALIDOS`; blocos `[data-tema='x']` em
  `src/index.css`; entradas em `ConfiguracoesTema.tsx`): `meianoite` (navy `#0e1b30` + bege `#e4d5b7`),
  `grafiteterra` (grafite + terracota do Claude `#cc785c`), `chocolate` (espresso + caramelo `#c98a4b`),
  `cobre` (grafite + cobre `#b87333`), `latte` (modo **claro**: latte `#dbc9b0` + café `#6e4a2e`).
- **Fonte serifada:** importei **Fraunces** (`@fontsource/fraunces`, já era dep, só faltava o
  `@import` no index.css; 4 temas a usam como título). Space Grotesk/Inter/Plus Jakarta já existiam.
- **Gotcha de contraste:** o botão primário é `.bg-blue-600.text-white`. Acentos **claros**
  (bege/caramelo/cobre/terracota) ficam ilegíveis com texto branco → regra
  `[data-tema='…'] .bg-blue-600.text-white { color: var(--tema-acento-texto) }` (texto escuro). O
  `latte` tem acento escuro, mantém branco, e por ser claro reusa os overrides do `papel`
  (`.campo-tema` com letra escura, `.subaba-fechada`, `.logo-toyota` escurecido no header).
- **Flat:** os 5 entram nos seletores que tiram neon/sombra (sóbrio).
- **Saída intacta:** o bloco de reset `#printable-quote`/`[data-saida='flyer']` zera os `--tema-*` e
  as fontes voltam a Inter → o **PNG do cliente NÃO muda** (regra-mãe respeitada).
- **Slugs** escolhidos p/ não colidir com o LEGADO (`claude`→azul, `terracota` removido): usei
  `grafiteterra` em vez de `terracota`/`claude`.
- **Validação:** `tsc -b` limpo, `oxlint` só warnings pré-existentes, **242 testes passam** (1 falha
  foi flaky — a suíte de render é pesada ~100s), `npm run build` gera `dist/index.html` 16 MB
  autocontido com os 5 temas embutidos. ⚠️ Sem screenshot headless (não há chromium na máquina) — o
  visual dos 5 foi conferido pelos mockups da galeria, de onde saíram as cores.
Selo `v0.135.0`.

## 2026-10-13 — Parcial soma nos Aprovados da linha do mês + Dados sem negrito no azul (v0.136.0)

**Pedido:** (1) linha do mês mostrava "Aprovados 36% · Não 55%" com 1 parcial de fora (4+6+1=11);
quer "Aprovados 45% · Não 55%". (2) células da aba Dados no tema azul sem negrito.

**Feito:** (1) só na exibição das 2 linhas comparativas do relatório (`RelatorioModal`):
`Aprovados {aprovados + parcial}%`; `percentuaisAprovacao` intacta (cabeçalho geral e Excel
mantêm as 3 fatias). (2) regra `[data-tema='azul'] tbody td input[type='text'], [data-grifo]`
com `font-weight: 400` em `index.css` (mesmo padrão do Técnico v0.29.0; input + grifo juntos
senão as larguras divergem). Cabeçalho segue bold; só interface (saídas não seguem tema).

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**243/243 (16 arquivos)** — inclui teste novo "parcial soma nos Aprovados da linha do mês".
`npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas, regra presente no bundle).
Selo `v0.136.0`.

---

<a id="v13400"></a>
## 2026-10-09 — Botão Parcial + aba Parcial (v0.134.0)

**Pedido:** botão parcial entre V e X (também no histórico); clicar vai para a aba
PARCIAL (nova); no relatório, Sim + Parcial.

**Feito:** marca `parcial` (`V/P/X`): P no documento (preserva os itens), no cartão
e na janelinha; abas Todos|Aprovados|Parcial|Não Aprovados mutuamente exclusivas
(V+desmarque antigo foi para Parcial); relatório Sim + Parcial para P (e X misto);
% parcial conta marcas V/P/X.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**242/242 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.134.0`.

---

<a id="v13300"></a>
## 2026-10-09 — X parcial é Sim + Parcial no relatório (v0.133.0)

**Pedido:** o X é gancho de cobrança ("não fechou tudo"); no relatório do gerente,
se algum item foi aprovado, APROVADO é Sim e a última coluna é Parcial.

**Feito:** coluna APROVADO espelha os itens (V = Sim; X com misto = Sim; X sem nada
aprovado = Não); % parcial conta V e X mistos. Abas inalteradas (X continua em Não
Aprovados para cobrar).

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**241/241 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.133.0`.

---

<a id="v13200"></a>
## 2026-10-09 — V sem nada marcado aprova tudo (v0.132.0)

**Análise (caso ANDRESSA):** V no documento com zero itens marcados salvava V + todos
desmarcados — caía em Não Aprovados sem Parcial (degenerado "zero aprovados"; é o que
acontece logo após o X, que zera a marcação). Na sequência, o V inline aprovava tudo
e o Parcial sumia porque desmarcar na tela não salva no histórico (só V/X salvam).

**Feito:** `votarAprovacao` com nada marcado aprova tudo (zera os desmarcados, igual
ao V inline). V com parcial continua em Não Aprovados (recuperação, v0.107.0).

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**240/240 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.132.0`.

---

<a id="v13100"></a>
## 2026-10-09 — Logo alinhado + sino com hoje + mais largo (v0.131.0)

**Pedido:** logo alinhado à esquerda acima do MENU DADOS; sino abrindo com a data de
hoje; janela do sino mais larga.

**Feito:** header `pl-2` → `pl-[30px]` (mesma origem da coluna do menu);
`hojeHoraInput` (local, sem o deslocamento UTC do `toISOString`) preenche o sino ao
abrir (trocar o dia/hora segue normal); sino `w-[26rem]` → `w-[32rem]`.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**239/239 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.131.0`.

---

<a id="v13000"></a>
## 2026-10-09 — PEÇAS/DESCRIÇÃO MANUAL colapsados + logo no canto (v0.130.0)

**Pedido:** DADOS/ DESCRIÇÃO viram PEÇAS MANUAL e DESCRIÇÃO MANUAL, com o campo
escondido atrás de seta; logo no canto superior esquerdo, acima do MENU DADOS.

**Feito:** `NeonCard` com `collapsible`/`defaultOpen` (seta com `aria-expanded`;
outros cards intactos); os dois cards começam fechados; logo em bloco de 210px
encostado na esquerda (header `pl-2`).

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**238/238 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.130.0`.

**Gotchas / decisões:**
- Fechado = desmontado: testes que achavam os textareas pelo DOM ganharam o clique
  na seta antes (o fluxo de processar usa state, não quebrou).

---

<a id="v12900"></a>
## 2026-10-08 — Data/hora do sino em fonte maior (v0.129.0)

**Pedido:** fonte maior ao preencher data/hora do lembrete (rápido, histórico, flyer).

**Feito:** `datetime-local` do sino `text-sm` → `text-lg` (o editor dos históricos já
era `text-lg` desde a v0.99.0 — sem mudança lá). Só CSS, sem testes novos.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**237/237 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.129.0`.

---

<a id="v12800"></a>
## 2026-10-08 — Cartões do histórico em 2 linhas (v0.128.0)

**Pedido:** nos dois históricos, 1ª linha com data + nome do cliente + botões e 2ª
linha com o resto (Nº, chassi, telefone etc.).

**Feito:** orçamentos (nome com placa como reserva e "(sem nome)" vazio; placa e
medida só na 2ª quando o nome já está na 1ª) e flyer (contato na 1ª, resto na 2ª).
Só JSX, sem lógica.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**237/237 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.128.0`.

---

<a id="v12700"></a>
## 2026-10-08 — AJUSTE curta + logo à esquerda + cantinho direito (v0.127.0)

**Pedido:** "AJUSTES MANUAIS (ID VALOR)" vira "AJUSTE (ID VALOR)"; logo mais no canto
esquerdo, alinhado à esquerda do MENU DADOS; cadeado/sino/config no canto direito.

**Feito:** título trocado (só texto); logo em bloco `w-[210px]` alinhado à esquerda
(mesma origem da coluna do menu); header `pr-4` → `pr-0`. Sem testes novos.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**237/237 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.127.0`.

---

<a id="v12600"></a>
## 2026-10-08 — Chassi colado com dígito vizinho (v0.126.0)

**Bug:** com o Print-5.pdf real, puxava "4027856436MOINHOS" (RG + bairro grudados
entre linhas) em vez do VIN.

**Causa (PDF real):** o VIN vem grudado com o "0" do campo anterior
("09BRBY3BE1T4079731", 18 chars) — o token exato de 17 nunca se forma; e o
falso RG+bairro vencia por vir antes no texto.

**Feito:** `vinDigitoOk` (ISO 3779, posição 9) + `escolherVin` (um candidato vence;
vários, só com dígito único válido; senão em branco): janelas de 17 em trechos de
17–24, e nas demais passadas (quebrado/partido) a escolha também é única-ou-dígito.
Validado contra a extração real do Print-5 (`09BRBY3BE1T4079731` → `9BRBY3BE1T4079731`).

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros novos, `npm test`
**237/237 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.126.0`.

---

<a id="v12500"></a>
## 2026-10-08 — Chassi ignora linha de item (v0.125.0)

**Bug:** puxou "CARE040703AUTOAIR" (código da peça + "AUTO AIR" = 17 com letra e
dígito) em vez do VIN.

**Causa:** a busca de 3 partes juntava quaisquer tokens vizinhos, inclusive em
linha de item — onde código + palavras somam 17 à toa.

**Feito:** avulso/quebrado/partido só valem no cabeçalho (primeiras 40 linhas, fora
de linha de item); rotulado continua valendo no texto todo.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros novos, `npm test`
**235/235 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.125.0`.

---

<a id="v12400"></a>
## 2026-10-08 — Chassi "Nr.Fab + espaços" e VIN em 3 partes (v0.124.0)

**Pedido:** chassi ainda em branco ("Nr.Fab      9BRKYAAG5P0654336", com espaços).

**Causa:** o padrão exato passa no teste — no PDF real o VIN vem quebrado (2–3
partes). A 1ª tentativa com regex consumia o texto e pulava combinações
sobrepostas (ex.: o "VIN" antes do VIN triplo escondia o válido).

**Feito:** 3ª passada por índices (tokens vizinhos separados só por espaço, 2–3
partes de 3+ somando 17 + `ehVin`); 4ª passada (duas linhas). (Bloqueio na seta e
logo no menu já tinham saído na v0.122.0.)

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros novos, `npm test`
**234/234 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.124.0`.

---

<a id="v12300"></a>
## 2026-10-08 — Versão/cadeado/sino/engrenagem mais à direita (v0.123.0)

**Pedido:** o conjunto da direita do header mais para a direita.

**Feito:** header `px-[30px]` → `pl-[30px] pr-4` (só CSS; o logo continua alinhado
ao MENU DADOS). Sem testes novos.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**234/234 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.123.0`.

---

<a id="v12200"></a>
## 2026-10-08 — VIN fragmentado + bloqueio na seta + logo no menu (v0.122.0)

**Pedido (3 itens):** bloqueio atrás de seta; logo centralizado no MENU DADOS; chassi
ainda em branco ao anexar (com o texto exato onde o VIN aparece).

**Causa do chassi:** o texto colado extrai certo — no PDF real o VIN vem fragmentado
(corte do pdf.js ou espaço do OCR, ex.: "8AJYY59G4 F6528539"), então o token de 17
nunca se forma.

**Feito:** 3ª passada na extração (duas partes de 4+ com UM espaço, somando 17);
bloqueio colapsável igual a temas/backup; header em `px-[30px]` com o logo num bloco
`w-[210px]` centralizado (mesma largura/posição da coluna do menu).

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros novos, `npm test`
**234/234 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.122.0`.

**Gotchas / decisões:**
- Partes curtas não valem (`{4,}` + soma exata 17): senão "0 8AJYY59G4F65285"
  viraria falso positivo; e com o VIN inteiro na linha vale ele (não a junção).

---

<a id="v12100"></a>
## 2026-10-08 — Letra escura nos campos e resumo no Claro (v0.121.0)

**Pedido:** no Claro, títulos e preenchimentos de ORÇAMENTO DO SISTEMA, APROVADO E
DESCONTO, RESUMO LÍQUIDO e DADOS DA TABELA (flyer) com letra escura como em DADOS
DO ORÇAMENTO/DESCRIÇÃO.

**Causa:** os bons herdam a cor (escura no papel); os demais usam `text-white` e
`text-blue-300` literais (brancos no claro). Títulos NeonCard já eram escuros
(`text-slate-100` remapeia para o título do tema).

**Feito:** `[data-tema='papel'] .campo-tema { color: #0f172a }` (cobre todos os
preenchimentos de uma vez — botões não usam a classe; saídas não usam, PNG intacto)
+ resumo em tokens (`text-slate-100`, `text-blue-400`: escuros no papel, iguais nos
escuros).

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros novos, `npm test`
**233/233 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.121.0`.

---

<a id="v12000"></a>
## 2026-10-08 — Tema Claro + visibilidade no claro + backup na seta (v0.120.0)

**Pedido:** "Claro Papel" vira só "Claro"; no Claro os campos Nº/Data/Telefone/
Placa/Nome/Chassi sumiam no fundo; aba superior ativa branca (invisível);
sub-abas fechadas claras (invisíveis); backup escondido atrás de seta.

**Causa:** campo e painel ambos `#ffffff` no papel; `text-slate-900`/`text-blue-200`
são remapeados pelo `@theme inline` (viravam branco/azul-claro).

**Feito:** renomeado; `--tema-campo` `#e4e9ef` + borda `#c3ccd6`; abas com hex
literal (`text-[#0f172a]`, que não remapeia); sub-aba fechada com classe própria
(`subaba-fechada`: `#dbeafe`/`#1d4ed8` no papel); backup colapsável igual aos temas.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros novos, `npm test`
**233/233 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.120.0`.

---

<a id="v11900"></a>
## 2026-10-08 — Header só logo + resumo menor + temas na seta + fim do suave (v0.119.0)

**Pedido (5 itens):** tirar "TOYOTA WEIAND LAJEADO" e "Gestão de Vendas" (símbolo fica);
números do RESUMO LÍQUIDO menores (caixinha encolhe junto); temas escondidos atrás de
seta; remover o Suave Arredondado.

**Feito:** header só com o logo (+ selo de versão, que continua); valores do resumo
`text-2xl` → `text-xl`; menu de temas colapsável (`temasAbertos`, seta gira,
`aria-expanded`); suave removido de tudo (`tema.ts`, opções, CSS e fontes Manrope —
Poppins fica, o WhatsApp usa; quem tinha suave salvo cai no azul pela validação).

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros novos, `npm test`
**233/233 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.119.0`.

---

<a id="v11800"></a>
## 2026-10-08 — Ordem de data no relatório + sino mais largo (v0.118.0)

**Pedido:** botão no relatório para alternar a exibição da data (menor→maior e
vice-versa) + janela dos lembretes rápidos (sino) mais larga.

**Feito:** `tempoDoRegistro`/`ordenarPorData` em `relatorio.ts` (data do documento,
cai para a do processamento com hora; ilegível vai para o fim); botão de ordem no
cabeçalho do relatório (recentes↔antigos, vale para a tabela E para o copiar — o %
não depende de ordem); sino de `w-80` para `w-[26rem]` com o texto em até 2 linhas
(`line-clamp-2` + `title` com o texto cheio).

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros novos, `npm test`
**233/233 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.118.0`.

**Gotchas / decisões:**
- Teste do `tempoDoRegistro` sem data precisa `dataDoc: ''` (a base sintética tem
  `dataDoc` preenchido e ele tem prioridade na leitura).

---

<a id="v11700"></a>
## 2026-10-08 — Aba Whats removida (v0.117.0)

**Pedido:** excluir a aba WHATS (sem utilidade: lembretes já existem em orçamentos,
flyer e rápidos).

**Feito:** saíram a aba (`src/whats/` inteiro), o pop-up global de contatos para hoje
(`LembreteContatos` + estado/eventos no `App`), `rotulos` da aba, `whats_scripts.test.ts`
e 4 testes de tela. Mantidos: `wa.me` dos históricos/documento (`telefone.ts`,
`BotaoWhats`) e as chaves `zap_*` no backup (só para restaurar arquivos antigos —
constantes migradas para `backup.ts`).

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros novos, `npm test`
**230/230 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.117.0`.

---

<a id="v11600"></a>
## 2026-10-08 — Alça de 6 pontinhos muda a tabela de lugar (v0.116.0)

**Pedido:** o mesmo botão de 6 pontinhos das notas para mudar a tabela de lugar
(antes só os botões subir/descer, um clique por posição).

**Feito:** `moverBlocoPara` pura em `tabelas.ts` (qualquer bloco para a posição de
qualquer bloco); alça `data-alca-tabela` na barra de baixo do cartão (com
`data-tabela` + esmaecido ao arrastar, igual às notas); estado de arrasto
renomeado `notaArrastando/notaSobre` → `blocoArrastando/blocoSobre` (agora carrega
tabela também); soltar decide `moverNota` x `moverBlocoPara` pelo tipo da origem.
Subir/descer continuam.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros novos, `npm test`
**237/237 (17 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.116.0`.

---

<a id="v11500"></a>
## 2026-10-08 — Chassi ignora palavra de 17 letras (v0.115.0)

**Bug:** chassi puxava "RESPONSABILIZAMOS" em vez do VIN após Nr.Fab. Causa: a
palavra tem exatamente 17 letras e a busca avulsa pegava o primeiro token de 17
do texto (o termo de garantia vem antes dos dados do veículo).

**Feito:** candidato a VIN precisa ter letra E dígito (`ehVin`, nos dois caminhos
— rotulado passa por `matchAll` e o primeiro válido vence). Palavra comum (só
letras) e número longo (só dígitos) não valem.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros novos, `npm test`
**235/235 (17 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.115.0`.

---

<a id="v11400"></a>
## 2026-10-08 — Campos Placa|Nome|Chassi nas larguras de Nº|Data|Telefone (v0.114.0)

**Pedido:** Placa com a largura do Nº, Nome com a da Data, Chassi com a do Telefone.

**Feito:** fileira `Placa|Nome|Chassi` voltou a `grid-cols-3` (igual à de cima) —
só CSS, sem lógica. Sem testes novos.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**234/234 (17 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.114.0`.

---

<a id="v11300"></a>
## 2026-10-08 — Chassi do PDF + regerar antigo sem mudar a data (v0.113.0)

**Pedido:** importar o nº do chassi do PDF (cabeçalho Toyota: rótulos numa linha,
valores noutra — ex.: `Nr.Fab …` / `… 9BRKC3F33R8269071`) e conseguir regerar os
antigos com chassi sem alterar a data. Campo no card à direita do nome, abaixo do
telefone (3 colunas).

**Feito:** `extrairCabecalho` acha VIN de 17 (rotulado CHASSI/Nr.Fab/VIN ou avulso
com ao menos uma letra — 17 só-dígitos não vale); `OrcamentoSalvo.chassi` entra na
busca e no anti-duplicado (como placa); card do sistema em `Placa|Nome|Chassi`
(`110px_1fr_230px`, sem mudar a altura); rascunho guarda junto; cartão do histórico
mostra em teal com `+ CHASSI`/edição inline (`atualizarChassiHistorico`, sem data);
`registroAbertoRef` no app: regerar o aberto mudando SÓ o chassi atualiza no lugar
(mantém data e marcação de itens); resto segue o fluxo normal.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros novos, `npm test`
**234/234 (17 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.113.0`.

**Gotchas / decisões:**
- `toEqual` do cabeçalho quebrou (objeto ganhou `chassi`) — atualizado.
- `novo.chassi` é `string|undefined` no tipo (campo opcional): `?? ''` no in-place.
- Append no fim do `historico.test.ts` casou o `});` errado e fechou o describe
  cedo — conferir o fim do arquivo após edits por âncora.

---

<a id="v11200"></a>
## 2026-10-07 — WhatsApp no resultado + aviso de backup + busca por valor + comparativo mensal (v0.112.0)

**Pedido (só ideias S1/S2/S4 do papo de agilidade):** botão WhatsApp sem texto pronto,
lembrete de backup, faixa de valor pesquisável e comparativo entre meses.

**Feito:** botão WhatsApp verde na fileira do documento (`QuoteTable`, com o telefone
da tela; apagado sem número válido — abre só a conversa); `backup_ultimo_v1`
(carimbado nos dois downloads + viaja no backup geral): bolinha âmbar na engrenagem +
linha "Último backup: …" quando há dados e nunca fez backup ou tem 30+ dias;
busca do histórico aceita `>2000`, `<500`, `1000-3000` (pelo bruto; número sozinho
continua achando o Nº); comparativo no relatório (mês em foco x anterior, com
quantidade e %; "sem orçamentos" quando vazio; `mesAnterior` atravessa o ano).

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros novos, `npm test`
**227/227 (17 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.112.0`.

**Gotchas / decisões:**
- `>`/`<` são sempre valor (não existem em telefone/placa/data); `1000-3000` é
  ambíguo com telefone (`99999-9999`) e placa — o texto tem prioridade e a faixa só
  vale quando o texto não acha ninguém (regressão pega pelo teste de telefone).
- `CHAVES_BACKUP` com a data nova: `BACKUP_DATA_KEY` declarado antes (TDZ) e
  `historico.ts` importa `backup.ts` (sem ciclo: `backup.ts` não importa histórico).
- Base sintética do `relatorio.test.ts` segue com `numItens: 2` (regra estrita).

---

<a id="v11100"></a>
## 2026-10-07 — Parcial só no misto + V/X aprovam tudo + janelas largas (v0.111.0)

**Pedido:** 3 ajustes — (1) 2 orçamentos com X apareciam como "Parcial" no relatório
(parcial devia ser só misto: algum aprovado + algum desmarcado); (2) V no histórico
não limpava os desmarcados nem levava para Aprovados; (3) janelas do histórico e do
relatório estreitas para tantos botões.

**Causa (1):** `linhaRelatorio` marcava PARCIAL com `temNaoRealizados` (qualquer
desmarcado) e o X do documento risca tudo (`naoRealizados` = todos) — X cheio virava
"Não + Parcial". **Feito:** `temParcial` estrito em `historico.ts`
(`0 < desmarcados < total`, com `numItens` caindo para a descrição; sem total confiável
mantém o antigo); coluna PARCIAL e fatia % usam a estrita; % de não aprovados passa a
incluir o degenerado V com tudo desmarcado.

**Feito (2):** V/X inline viraram "aprova/reprova tudo": V = marca + lista zerada
(vai para Aprovados); X = marca + todos desmarcados (risca tudo, igual ao documento);
clicar no ativo desmarca (V puro e X cheio voltam ao comum; com parcial, limpa só a
marca e preserva os itens). Recalcula os totais junto; `id`/`criadoEm`/`dataDoc`
intactos. O V/X do documento segue igual (V preserva a seleção = parcial de
recuperação).

**Feito (3):** `HistoricoBase` (`max-w-4xl` → `max-w-6xl`, vale nos dois históricos) e
`RelatorioModal` (`max-w-5xl` → `max-w-6xl`).

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros novos, `npm test`
**219/219 (17 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.111.0`.

**Gotchas / decisões:**
- Base sintética dos testes ganhou `numItens: 2` (sem total, `[1]` de "1 X" parecia
  cheio na regra estrita); teste de "sumiu da tabela" olha o `tbody` (as `<option>` do
  seletor listam todos os meses).
- Orçamento de 1 item com o item desmarcado é "Não" puro (nada aprovado), não parcial.

---

<a id="v11000"></a>
## 2026-10-07 — Seletor de mês no relatório + V/X e parcial sem abrir (v0.110.0)

**Pedido:** no RELATÓRIO (aba orçamento) os orçamentos vinham separados por mês mas o
copiar levava tudo — faltava um seletor de mês para copiar só aquele mês; e mudar onde
o orçamento cai (V/X, parcial) exigia "Abrir orçamento", o que muda a data/hora dele.

**Feito:** `RelatorioModal` com `<select aria-label="Filtrar por mês">` (Todos + um por
mês com contagem; padrão Todos): tabela, % do topo e "Copiar para Excel" seguem o mês
(esvazia = "Nenhum orçamento neste mês"; limpar-tudo continua global).
`HistoryModal` com V/X inline em cada cartão **e** no topo da janelinha "Itens do
orçamento" (`atualizarAprovacaoHistorico`, clicar no mesmo limpa) + caixinhas por item
na janelinha (`atualizarNaoRealizadosHistorico` novo em `historico.ts`: só troca
`naoRealizados` + totais, `id`/`criadoEm`/`dataDoc` intactos) — desmarcar vira parcial
e muda de aba sem reabrir e sem mudar a data.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros novos (só os warnings
conhecidos de `set-state-in-effect`, inclusive o do seletor), `npm test`
**213/213 (17 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.110.0`.

**Gotchas / decisões:**
- O `<select>` carrega os rótulos dos meses nas `<option>`: teste de "sumiu da tabela"
  tem que olhar o `tbody`, não a janela inteira (a opção continua listando o mês).
- V/X inline só trocam `aprovacao` (X não risca tudo, diferente do V/X do documento —
  parcial mora nas caixinhas); `naoRealizados: []` = sem parcial, igual ao votar.

---

<a id="v10900"></a>
## 2026-10-07 — Varredura docs + limpeza (v0.109.0)

**Pedido:** varredura geral antes de limpar a sessão (documentado? organizado?).

**Achado e feito:** `setModoCriar` sem uso no `Bloqueio.tsx` (removido); `AGENTS.md`
tinha 8 pontos defasados — árvore com `TituloEditavel`/`AtalhosDados` já apagados ou
renomeados, `main 1050px` (é 1400px em tudo), bullets de títulos internos, rótulos,
SUB ATALHOS, "Não Realizados" no visível e contagem de testes. Sem mudança funcional.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros novos (só os warnings
conhecidos de sempre), `npm test` **207/207**, `npm run build` OK (`dist/index.html`
~16 MB, 0 refs externas). Selo `v0.109.0`.

---

<a id="v10800"></a>
## 2026-10-07 — Refino aprovação/relatório/observação (v0.108.0)

**Pedido:** tirar o âmbar; V/X marcado visível; coluna PARCIAL no relatório;
observação continua após o lembrete.

**Feito:** sem `salvarComNaoRealizados`/`onSalvarNaoRealizados` (V/X salvam);
7ª coluna PARCIAL (só com desmarcados); concluir/limpar preservam a nota (apagar a
nota = limpar o texto + confirmar); `aria-pressed` + anel no V/X marcado.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**207/207 (17 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.108.0`.

---

<a id="v10700"></a>
## 2026-10-07 — V com desmarque vai para Não Aprovados (v0.107.0)

**Pedido (refino):** V puro = Aprovados; V com desmarque = Não Aprovados no histórico
(oportunidade de recuperação, vendo o desmarcado); relatório sempre Sim no V e Não
só no X; sem aba Parcial.

**Feito:** `naoAprovados` = desmarcados (qualquer marca) ou X; aba Parcial removida
(% do relatório mantém a fatia parcial informativa); resto intacto.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**206/206 (17 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.107.0`.

**Gotchas / decisões:**
- `npm test` agora com `--testTimeout=20000` (timeouts de 5s sob carga; doc já previa).

---

<a id="v10600"></a>
## 2026-10-07 — Dinâmica de aprovação + relatório turbinado (v0.106.0)

**Pedido:** relatório largo; X risca tudo e salva em Não Aprovados (renomear);
V com desmarcados = parcial (aba nova), V puro = Aprovados; lixeira por linha e
limpar tudo no relatório; meses + % no topo; parcial = Sim no relatório.

**Feito:** `votarAprovacao` salva sempre (X desmarca tudo e recalcula; toggle limpa
salvando); abas Todos|Aprovados|Parcial|Não Aprovados (derivadas, sem migração);
visível renomeado (ids/campos antigos intactos); relatório `max-w-5xl`, grupos por
mês, % + total no topo, lixeiras com confirmação, copiar ícone-only sem meses;
título RELATÓRIO.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**206/206 (17 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.106.0`.

**Gotchas / decisões:**
- Regex de aba sem âncora casa "Não Aprovados" em "Aprovados": ancorar (`^…$`).
- Parcial no relatório = Sim (pedido explícito); a distinção mora na aba.

---

<a id="v10500"></a>
## 2026-10-07 — Aprovação V/X + relatório Excel (v0.105.0)

**Pedido (planejado antes):** marcar aprovado/não aprovado com V/X ícone-only e gerar
relatório `DATA ⇥ NOME ⇥ CSP ⇥ NÚMERO ⇥ Sim/Não ⇥ Vinícios` para colar no Excel.

**Feito:** `aprovacao` no registro + `atualizarAprovacaoHistorico` (preserva ao
reprocessar); V/X no `QuoteTable` (clicar no mesmo limpa) gravando no registro da tela
(`histId`; tela restaurada salva antes se preciso); `relatorio.ts` puro + janela no
histórico com tabela e "Copiar para Excel". Só orçamentos; sem marca = vazio.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**199/199 (17 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.105.0`.

---

<a id="v10400"></a>
## 2026-10-06 — Popup de lembretes com fonte menor (v0.104.0)

**Pedido:** nomes no aviso em fonte menor, para ler mais informações.

**Feito:** itens do `LembreteHistorico` de `text-lg` para `text-sm`.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**194/194 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.104.0`.

**Gotchas / decisões:**
- Flake conhecido (pré-existente, provado na árvore intacta): `aba Whats: cadastra
  contato` expira (5s) rodando isolado com `-t`; no fluxo cheio passa. Não mexer.

---

<a id="v10300"></a>
## 2026-10-06 — Sem títulos internos nas abas (v0.103.0)

**Pedido:** tirar o título centralizado de cada aba (a aba ativa já indica).

**Feito:** removidos os 4 cabeçalhos + `TituloEditavel.tsx` + `renomearTitulo` do
contexto (`titulos` segue no model por compatibilidade com backups); renomear das
abas no topo continua. Smoke sem os headings.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**194/194 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.103.0`.

---

<a id="v10200"></a>
## 2026-10-06 — Abas em sublinhado (v0.102.0)

**Pedido:** ideia 01 de `ideias/abas-estilos.md` (sublinhado).

**Feito:** abas só-texto com traço âmbar na ativa (branca nos escuros, escura no papel);
saíram as pílulas (e o caso especial do grafite). Smoke confere texto + traço único +
tema claro; screenshot conferido.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**194/194 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.102.0`.

**Gotchas / decisões:**
- Seletor do traço no teste: escopado em `header nav` (os spans âmbar do MENU DADOS,
  invisíveis, casavam o seletor solto).

---

<a id="v10100"></a>
## 2026-10-06 — Sino limpa rascunho, menu menor, estilos de abas (v0.101.0)

**Pedido:** (1) fechar o sino limpa texto/data; (2) sub-abas do MENU um pouco menores;
(3) link com 10 estilos para as abas superiores.

**Feito:** `fechar()` no sino (vale para sino, fora e Escape); itens do menu
`text-lg`→`text-sm`; `ideias/abas-estilos.md` + 10 PNGs (link enviado, sem implementar).

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**194/194 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.101.0`.

---

<a id="v10000"></a>
## 2026-10-06 — Play prefere extração nova (v0.100.0)

**Bug:** anexar o 2º orçamento + play gerava os itens do 1º (campos ainda com o
anterior). **Feito:** `decidirFontePlay` pura + fiação (nonce da extração, dirty dos
campos, limpa ao abrir histórico); anexar + play direto gera o novo; edição manual
vence. Smoke com PDF mockado (sem worker) reproduz o cenário. MENU DADOS em
`text-base`.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**193/193 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.100.0`.

---

<a id="v09901"></a>
## 2026-10-06 — Fonte do MENU DADOS igual à dos campos (v0.99.1)

**Pedido:** a fonte do menu não parecia a do conteúdo de DADOS.

**Causa:** o CSS global força `textarea/input/select` em `var(--tema-fonte-conteudo)`
(Inter) — o `font-mono` do menu destoava. **Feito:** itens do menu com a mesma fonte
via inline style (padrão das abas superiores), brancos e sem negrito. Screenshot
conferido.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**187/187 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.99.1`.

---

<a id="v09900"></a>
## 2026-10-06 — Observação no lembrete + menu e filtro (v0.99.0)

**Pedido:** (1) data/hora maior + observação na mesma linha, buscável nos dois
históricos; (2) MENU DADOS branco, mono, sem negrito; (3) filtro de cor na linha,
entre lupa e limpar.

**Feito:** `EditorLembrete` com inputs `text-lg` + campo observação (120 máx.);
`observacao` nos dois registros (busca, cartão, limpar junto); menu em
`font-mono font-normal text-slate-100`; `FiltroCorCliente compacto` na linha de ações
do `HistoricoBase` (vale nos dois modais). Screenshots headless conferidos.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**187/187 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.99.0`.

---

<a id="v09800"></a>
## 2026-10-06 — MENU DADOS à esquerda (ideia 03) (v0.98.0)

**Pedido:** ideia 03 (barra âmbar) no lugar do SUB ATALHOS, em menu lateral esquerdo.

**Feito:** `AtalhosDados.tsx` virou `MenuDados.tsx` (mesma lógica/busca/aria-labels;
visual: painel quase-preto, linhas de texto, barra âmbar no hover, busca com foco
âmbar); grade com sidebar `210px` fixa no topo ao rolar; página de orçamentos em
`max-w-[1400px]`; comentários SUB ATALHOS renomeados. Screenshot headless conferido.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**186/186 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.98.0`.

---

<a id="v09700"></a>
## 2026-10-05 — Selo de vencidos, lembrete no histórico, menu (v0.97.0)

**Pedido:** (1) selo só com atrasados/na tela; (2) +1 linha na DESCRIÇÃO da revisão;
(3) link com 8 menus MENU DADOS; (4) clique no lembrete leva ao histórico, sem gerar.

**Feito:** selo = `vencido` (não total); DESCRIÇÃO `h-28`→`h-[138px]` com review-DADOS
compensado (`277→251`, alinhamentos intactos); clique abre o modal no cartão com ring
âmbar + scroll (`destaqueId`, `data-hist-id`; `abrirLembrete` removido das duas abas);
`ideias/menu-dados.md` + 8 PNGs (link enviado, sem implementar).

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**186/186 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.97.0`.

---

<a id="v09600"></a>
## 2026-10-05 — Sino: lembretes rápidos + lista geral (v0.96.0)

**Pedido:** tirar a frase do PDF; sino entre cadeado e engrenagem com campo de lembrete
rápido + lista de todos os lembretes dos históricos.

**Feito:** sem a frase de sucesso do PDF (OCR mantém a sua); `lembretesRapidos.ts`
(CRUD, máx. 100, chave no backup com merge); `SinoLembretes.tsx` (criar + listar tudo
com excluir + selo de quantidade); vencidos rápidos no popup (clique conclui);
`listarTodosLembretes` para o sino. Nomes do popup por origem (área + botão iguais com
1 item, como no aviso do Whats).

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**185/185 (16 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.96.0`.

**Gotchas / decisões:**
- Rápidos não têm orçamento: no popup o clique só conclui (nome "Concluir…").
- Teste do sino isola as 3 chaves (vazamento do teste do X do flyer quebrava a contagem).

---

<a id="v09500"></a>
## 2026-10-05 — Detalhes do flyer + colunas alinhadas (v0.95.0)

**Pedido:** (1) janelinha de detalhes no histórico do flyer sem reabrir; (2) card vira
só ORÇAMENTO DO SISTEMA; (3) esquerda terminar junto do RESUMO (mais linhas em DADOS)
e DADOS DO ORÇAMENTO junto da DESCRIÇÃO.

**Feito:** `data-janela-flyer` com contato/telefone/medida + marcas (preço prazo/vista,
estoque) via `parseInput`; alturas medidas no Chrome headless a 1600px já com zoom .75
(review `h-[277px]`, campo `h-[216px]`): SISTEMA 688 vs RESUMO 689, DADOS 946 vs
DESCRIÇÃO 946. Precisão varia com conteúdo/tela — aproximado, não cravado.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**179/179 (14 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.95.0`.

---

<a id="v09400"></a>
## 2026-10-05 — Escopo das borrachas + RESUMO colado (v0.94.0)

**Pedido:** APROVADO limpa só revisão+ajustes; SISTEMA limpa também revisão, ajustes,
DADOS e DESCRIÇÃO; PLACA com a largura do Nº e NOME no resto; sem vão entre AJUSTES
e RESUMO.

**Feito:** escopos trocados (`onLimparValores` no card); grade PLACA (1 col) + NOME
(2 cols) na mesma grade do Nº; `mt-auto` fora do RESUMO. Smoke dos dois escopos.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**178/178 (14 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.94.0`.

---

<a id="v09300"></a>
## 2026-10-05 — Play usa revisão + PLACA no card 1 (v0.93.0)

**Pedido:** (1) anexou + play deu alerta mesmo com texto extraído; (2) PLACA ao lado
do NOME no card do sistema.

**Feito:** revisão virou estado do app (`revDesc`/`revDados` controlados): play vazio usa
o extraído (só alerta sem nada em nenhum lugar) e preenche os campos junto; PLACA saiu
do APROVADO para o card (lado do NOME). Smoke do fallback direto.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**178/178 (14 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.93.0`.

---

<a id="v09200"></a>
## 2026-10-05 — Card redondo: +, sem números, telefone/nome (v0.92.0)

**Pedido:** + ícone no lugar de "Novo arquivo", sem frase; Nº/Data/Telefone/Nome no
card; "Usar no orçamento manual"; RESUMO abaixo do AJUSTES; sem números nos títulos.

**Feito:** ações do card = [+][Histórico][borracha]; grid Nº/Data/Telefone + NOME abaixo;
TELEFONE e NOME saíram do APROVADO (placa ficou só PLACA); NOME é campo próprio
(histórico, busca, dedup, rascunho, borrachas); títulos sem números; direita =
APROVADO, AJUSTES, RESUMO, DESCRIÇÃO. Rótulos da revisão viraram só DESCRIÇÃO e
DADOS. Smoke e unidade atualizados.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**177/177 (14 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.92.0`.

---

<a id="v09100"></a>
## 2026-10-05 — Lembretes com data/hora nos históricos (v0.91.0)

**Pedido:** botão relógio nos dois históricos para programar data/hora; no cartão, data
do orçamento + data do lembrete (sem contagem de itens); vencidos piscam no canto
inferior direito e o clique leva ao orçamento.

**Feito:** `lembreteEm` (ISO) nos dois registros + `atualizarLembrete*` (avisa por evento)
+ `utils/lembretes.ts` (vencidos, formatos, rótulos) — reprocessar preserva, backup leva
junto. `LembreteRelogio.tsx` (botão + editor datetime-local) nos dois modais; cartões
sem "N itens/marcas". `LembreteHistorico.tsx` âmbar pulsante empilhado com o aviso do
Whats (casca única no App); clique abre o registro e conclui, X dispensa até mudar.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**176/176 (15 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.91.0`.

**Gotchas / decisões:**
- Área + botão do popup têm o mesmo nome com 1 vencido (padrão herdado do aviso do
  Whats): nos testes, `getAllByRole` + índice.
- ids iguais no mesmo ms quebram testes de atualização: semear ids explícitos.

---

<a id="v09000"></a>
## 2026-10-05 — Bug: play silencioso com campo vazio (v0.90.0)

**Bug:** anexar o PDF e dar play sem nada gerava: sem scroll e sem imagem — porque o
`handleGenerate` saía em silêncio com campo vazio. Reproduzido o fluxo fiel no Chrome
headless (PDF com seções → extração, Usar, play: total 409,52 e scroll OK) — o fluxo
nominal estava são; a falha era o retorno mudo.

**Feito:** alerta orientando (preencher campos 2/3 ou usar o card 1) + smoke que zera os
campos, clica e confere alerta + ausência de `#printable-quote`.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**169/169 (14 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.90.0`.

---

<a id="v08900"></a>
## 2026-10-05 — Padrão 5%/6x, renumeração e Histórico no SISTEMA (v0.89.0)

**Pedido:** borracha mantém desconto 5 e 6x (padrão, só manual alterna); SISTEMA vira 1,
DADOS segue 2 (no lugar da DESCRIÇÃO, mais espaço), DESCRIÇÃO vira 3 (no lugar do DADOS);
botão Histórico ao lado da borracha do SISTEMA.

**Feito:** borracha geral restaura desconto 5/parcelas 6 (padrão novo também na abertura);
cards movidos de coluna (só posição) e renomeados; `onAbrirHistorico` no `SistemaCard`,
botão saiu da DESCRIÇÃO (import `History` removido). Smoke atualizado (nomes, ordem,
6x/5); 2 testes antigos de "primeira textarea" já miravam o campo certo.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**168/168 (14 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.89.0`.

---

<a id="v08800"></a>
## 2026-10-05 — Nova ordem dos cards + borrachas (v0.88.0)

**Pedido:** (1) borracha do card 3 limpa PLACA/NOME/TELEFONE; (2) 3. SISTEMA no topo,
1. DESCRIÇÃO abaixo dele, 2. DADOS abaixo de 3. AJUSTES.

**Feito:** `onLimparContato` no card 3 (zera placa+telefone); esquerda =
SISTEMA + DESCRIÇÃO; direita = APROVADO + AJUSTES + DADOS + RESUMO (só posição,
títulos e lógica intactos). Smoke cobre a ordem (`compareDocumentPosition`) e a
borracha; 2 testes antigos que indexavam "primeira textarea" passaram a mirar o
campo certo.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**168/168 (14 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.88.0`.

---

<a id="v08700"></a>
## 2026-10-05 — Card 3 automático: extrai ao anexar, substitui (v0.87.0)

**Pedido:** botão Novo arquivo que já importa ao anexar (sem botão extrair);
novo anexo sobrepõe o anterior (estava somando conteúdos).

**Feito:** `escolher` dispara `extrairArquivos` direto (PDFs + imagens no mesmo lote);
`aplicarTexto` substitui textos e nº/data; botões manuais removidos (foco some junto).
CDP refeito sem cliques manuais: auto-extração, substituição e 0 erros JS.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**167/167 (14 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.87.0`.

---

<a id="v08600"></a>
## 2026-10-05 — Borrachas e sobrescrita do card 3 (v0.86.0)

**Pedido:** (1) borracha do card 3 apaga Nº e Data; (2) borracha geral no APROVADO;
(3) "Usar" sobrescreve PLACA/NOME e TELEFONE com 55+DDD do Celular.

**Feito:** `limpar` do card 3 chama `onNumero('')`/`onDataDoc('')`; `ClearButton` no
`APROVADO E DESCONTO` (zera revisão/peças, desconto 0, parcelas 1x, limpa placa e
telefone); `extrairCabecalho` ganha `telefone` (prefere `Celular:`, cai para Fone/Tel,
só preenche se válido) e `aplicarCabecalho` sobrescreve placa/telefone com conteúdo.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**167/167 (14 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB, 0 refs externas).
Selo `v0.86.0`.

---

<a id="v08500"></a>
## 2026-10-05 — PDF real: separação por seção (v0.85.0)

**Pedido:** com o PDF de verdade, DADOS = só itens após "It Tipo Código…", DESCRIÇÃO =
reclamações, cliente após "Cliente Cadastro", nº = 1º do documento, resto ignorado.

**Feito:** `extrairSistemaToyota` (seções por marcadores + filtro de linha de item;
cliente sem o "Cadastro" colado; número = 1ª linha só-dígitos; data do cabeçalho).
Card 3 com duas revisões (descrição + dados) e botão único que preenche os campos 1 e 2
(só preenche o não-vazio, sem apagar o digitado). Testes com o texto real colado.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**164/164 (14 arquivos)**, CDP com o fluxo novo OK, `npm run build` OK
(`dist/index.html` ~16 MB, 0 refs externas). Selo `v0.85.0`.

**Gotchas / decisões:**
- Sem os marcadores (layout desconhecido), cai no fluxo integral em DADOS (v0.84.0).
- "NºOrçamento Interno05/10/2026" é a DATA; o número é o solto no topo (20234).

---

<a id="v08400"></a>
## 2026-10-05 — Orçamento do sistema em PDF/print (v0.84.0)

**Pedido:** anexar PDF ou prints do orçamento do sistema, somando como os campos 1 e 2;
transição com os dois fluxos funcionando.

**Feito:** card 3 opcional (`sistema/`): pdf.js embutido (linhas por Y) + OCR tesseract
embutido (1+ prints, português inline) + cabeçalho auto (nº/placa/nome/data, editável;
nº e data no histórico com busca) + revisão antes de virar DADOS. Transição garantida:
campos 1 e 2 intactos. Verificação ponta a ponta de verdade (CDP + Chrome headless +
PDF/PNG gerados): PDF com 2 páginas, OCR do print, soma, nº no histórico, 0 erros JS.

**Achados da verificação (corrigidos):**
- `Peca` sem acento caía em Serviços (zerava peças/desconto) → parser aceita sem
  acento; linhas sem ID numérico (cabeçalho) são ignoradas.
- Fetch do idioma no worker com URL relativa quebrava o OCR → idioma via Blob
  (vale no dev e no build).
- Rolldown/Vite 8 não trata `.gz` como asset → `assetsInclude` no `vite.config.ts`.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**161/161 (14 arquivos)**, `npm run build` OK (`dist/index.html` ~16 MB — pdf.js +
tesseract + português embutidos — 0 refs externas). Selo `v0.84.0`.

**Gotchas / decisões:**
- Sem PDF real do sistema em mãos: cabeçalho por rótulos genéricos + revisão obrigatória;
  mandar exemplo real se nº/placa/nome/data desalinharem (itera na próxima).
- OCR é lento na 1ª vez (parse do wasm+idioma); prints limpos e grandes leem melhor.
- `?raw` (workers/núcleo como string) + asset base64 (idioma) + Blob URLs = offline total.
- Teste do nº com "No" (sem º): regex com lookbehind para não casar "PLANO 123".

---

<a id="v08300"></a>
## 2026-10-05 — Abas em âmbar só no tema grafite (v0.83.0)

**Pedido:** aplicar a ideia 01 (âmbar + preta) apenas no tema grafite.

**Feito:** `App.tsx` escolhe as classes das abas superiores pelo tema
(`abaAtiva`/`abaNormal`/`abaEditandoBorda`): grafite = ativa `bg-amber-500 text-black`,
demais `text-amber-200` em fantasma; outros temas seguem azuis como antes. Teste smoke
confere as classes nos dois temas.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**151/151 (13 arquivos)**, `npm run build` OK (`dist/index.html` autocontido). Selo `v0.83.0`.

---

<a id="bloco-ideias-abas"></a>
## Ideias de cor das abas superiores (sem versão — mockups)

**Pedido:** link com 10 ideias de cor para os botões das abas superiores (usuário sugeriu
âmbar + fonte preta).

**Feito:** `ideias/abas-cores.md` + 10 PNGs (`abas-c01..c10`, PIL + Inter ExtraBold, fundo
`#020617`): 01 âmbar+preta (sugestão do usuário), 02 verde, 03 vermelho, 04 violeta,
05 grafite claro, 06 laranja, 07 ciano, 08 rosa, 09 lima+preta, 10 papel. Cada imagem mostra
a aba ativa preenchida + demais em fantasma. Link enviado (blob do GitHub, sem release —
app não mudou, versão continua `0.82.0`).

---

<a id="v08200"></a>
## 2026-10-05 — Cadeado com senha + históricos mais altos (v0.82.0)

**Pedido:** (1) dúvida: telefone digitado depois de gerar vai ao histórico? (2) históricos
mais altos; (3) botão Sair com senha + lugar para trocar.

**Feito:**
- Telefone: nada a mudar — `Processar` e `Salvar com itens não realizados` leem os campos
  na hora do clique (`OrcamentosApp` nas chamadas de `adicionarAoHistorico`; `TireFlyerApp`
  no `handleProcess`). Comportamento documentado no AGENTS §6.
- Históricos `max-h-[85vh]` → `93vh` (só no `HistoricoBase`, vale para os dois).
- Cadeado: `utils/bloqueio.ts` (criar/trocar/conferir, mín. 4; chave
  `app_bloqueio_senha_v1` no backup geral) + `components/Bloqueio.tsx` (overlay `z-[300]`,
  sem desmontar o app; sem senha o 1º bloqueio cadastra) + botão **Sair** (cadeado) no
  header + troca em Configurações → Bloqueio por senha.
- Testes: `tests/bloqueio.test.ts` (4) + 2 smoke (bloquear/desbloquear, trocar senha).

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**150/150 (13 arquivos)**, `npm run build` OK (`dist/index.html` ~1,30 MB, 0 refs externas).
Selo `v0.82.0`.

**Gotchas / decisões:**
- Privacidade casual (olhar por cima do ombro), não cofre: senha em texto puro no
  localStorage, como o resto dos dados; entra no backup de propósito.
- Overlay em vez de desmontar: o `inputText` do flyer não tem rascunho — se o app
  desmontasse ao bloquear, a tabela digitada e não processada se perderia.

---

<a id="v08100"></a>
## 2026-10-05 — Execução das melhorias da varredura (v0.81.0)

**Pedido:** executar as 8 melhorias sugeridas na v0.80.0 (sem implementar features novas).

**Feito:**
- `utils/busca.ts`: `normalizarBusca` em definição única; `historico.ts` e
  `historicoFlyer.ts` importam de lá (antes duplicada).
- Telefone unificado: `ContactList.formatPhone` (aba Whats) removido — `handleSend` usa
  `normalizarTelefoneParaWhats` (regra idêntica, agora num lugar só).
- Backup mescla listas por id: `restaurarBackup` não apaga mais o que já está no
  navegador — orçamentos, flyers e contatos fazem união por `id` (conflito: vale o
  atual); resto segue sobrescrevendo. `CHAVES_LISTA` marca as chaves-lista;
  `CONTATOS_KEY` reutilizado de `contatosHoje.ts` (antes duplicado). `ResumoBackup`
  ganhou `flyers` (mensagem de restaurado + testes atualizados).
- Modais unificados: novo `components/HistoricoBase.tsx` (overlay, cabeçalho, ações,
  busca, filtro de cor, lista) — `HistoryModal` (485→~440 linhas) e `FlyerHistoryModal`
  (239→~200) entram com título/botões/faixas/cartões. `SeloCor` + `classeBordaCor` em
  `CorCliente.tsx` (borda/bolinha antes inline nos dois). DOM, classes, aria-labels e
  placeholders intactos (é o que o smoke cobre).
- Smoke do selo: header `vX.Y.Z` conferido na tela (`title="Versão do arquivo"`).
- `tsconfig.app.json` inclui `tests/` + `resolveJsonModule` (typecheck agora cobre os
  testes; `@ts-expect-error` do teste de versão removido — passou limpo de primeira).
- Índice de versões no topo deste arquivo (âncoras `<a id>` + marcadores de regeneração;
  rerodar o gerador após cada release).
- `ideias/`: verificado — 63 arquivos, 11 MB, todos os PNGs referenciados pelos 5 `.md`
  (que o AGENTS.md cita por caminho). Zipar quebraria os links das imagens e não
  enxugaria o clone (histórico git mantém tudo): mantido como está, por decisão.

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**144/144 (12 arquivos)**, `npm run build` OK (`dist/index.html` ~1,29 MB, 0 refs externas).
Selo `v0.81.0`.

**Gotchas / decisões:**
- Mesclar backup: conflito de `id` mantém o ATUAL do navegador (nunca apaga dado novo);
  backup inédito entra no fim da lista.
- Unificar modal por render-props/slots em vez de herança: cada modal continua dono do
  estado/pipeline; a base só renderiza a casca.
- Typecheck em `tests/`: `vitest`, `@testing-library` e DOM já tipados; único ajuste foi
  `resolveJsonModule` para o `package.json`.

---

<a id="v08000"></a>
## 2026-10-05 — Varredura: pontas soltas, limpeza e docs (v0.80.0)

**Pedido:** ler o projeto inteiro, achar pontas soltas e coisas por documentar, organizar
arquivos/pastas; sugestões de melhoria só listadas, sem executar.

**Pontas soltas encontradas e corrigidas:**
- `utils/versao.ts` parado em `0.77.0` (package em `0.79.0`): v0.78.0/v0.79.0 saíram com o
  selo do header defasado. Corrigido + travado por `tests/versao.test.ts` (VERSAO ===
  package.json; o tsconfig cobre só `src/`, então o teste importa o JSON com
  `@ts-expect-error` — vitest resolve em runtime).
- Arquivos mortos apagados (eram só peso no repo; nada os importava): `src/assets/hero.png`,
  `react.svg`, `vite.svg`, `logo_toyota.PNG` (duplicata do `.png` usado no header) e
  `public/` inteiro (`favicon.svg`, `icons.svg` — template Vite; `index.html` não referencia).
  Único asset restante: `src/assets/logo_toyota.png`. Build sem `public/` passa normal.
- Tipos mortos em `whats/types.ts` (`Task`, `AppState`, `CampaignStatus` — agenda removida
  na v0.7.4, nada os usava). Ficou só `Contact`.
- Lint: import `Download` sem uso (`QuoteTable.tsx`) e states `revAprovada`/`revPecas`
  escritos mas nunca lidos (`OrcamentosApp.tsx` — saíram os states e as 2 linhas de
  "consistência" no `handleGenerate`; os `*Input` continuam donos do valor). Restam só
  warnings conhecidos (`set-state-in-effect` nos modais/listas = reset ao abrir, padrão
  aceito; `only-export-components` no `RotulosContext`).
- `tire/utils/historicoFlyer.ts`: imports estavam após a interface — movidos para o topo.

**Documentação:**
- `AGENTS.md`: §1"quatro abas" listava 3 → 4 (faltava Dados); §2 testes 94 → 142 + bullets
  v0.78.0/v0.79.0/v0.80.0; §3 árvore reescrita (faltavam ~20 arquivos; `BackupManager`
  listado não existe — backup mora em `ConfiguracoesTema`); §4 `npm test` corrigido para
  `vitest run` + `lint` + aviso de que o typecheck cobre só `src/`; §5 checklist com
  `versao.ts` + lint; §6 regras de telefone/cor/VERSAO; §7 decisões registradas.
- `README.md` era template do Vite — virou resumo do projeto com abas, comandos e entrega.
- `ideias/` mantido (mockups já implementados; histórico das escolhas de layout).

**Validação:** `npm run typecheck` limpo, `npm run lint` sem erros, `npm test`
**142/142 (12 arquivos)**, `npm run build` OK (`dist/index.html` ~1,29 MB, 0 refs externas).
Selo `v0.80.0`.

**Gotchas / decisões:**
- Organização aqui = só remoção de mortos + docs; nenhum arquivo `.tsx/.ts` mudou de pasta
  (mover quebraria ~40 imports por ganho zero — ver sugestões).
- `public/` não faz falta: com `vite-plugin-singlefile` + `assetsInlineLimit` alto, tudo vai
  embutido; nada referencia a pasta.

---

<a id="v07900"></a>
## 2026-10-05 — Cor do cliente nos históricos: verde/vermelho (v0.79.0)

**Pedido:** no histórico (orçamentos e tire flyer), marcar cada contato de verde
(quer fazer em breve) ou vermelho (só orçamento/pesquisou), e filtrar por cor
(clicar no verde mostra só verdes; no vermelho, só vermelhos).

**Feito:**
- Novo `src/utils/corCliente.ts`: `CorCliente` (`verde`|`vermelho`), `FiltroCor`
  (`todas`|cor), `filtrarPorCor`, `corDaBusca` ("verde"/"vermelho"/"vermelha" na busca
  textual) e `ROTULO_COR` (legendas).
- `OrcamentoSalvo.cor?` + `FlyerSalvo.cor?` (só histórico, fora do PNG): entram na busca
  textual e ganham `atualizarCorHistorico`/`atualizarCorFlyer` (salva na hora). A cor NÃO
  entra no anti-duplicado e o reprocessamento preserva a cor marcada
  (`novo.cor ?? antiga`).
- Novo `src/components/CorCliente.tsx`: `MarcadorCor` (2 bolinhas por cartão, clicar na
  ativa limpa, `aria-pressed`) + `FiltroCorCliente` (linha `Cor: Todas | Verdes (N) |
  Vermelhos (N)`, contagens seguem a busca). Nos dois modais; cartão marcado ganha borda
  e bolinha na cor; mensagem de vazio por cor ("Nenhum cliente verde.").
- Testes: +2 unidade (marca/filtra/preserva, nas duas abas) +2 smoke (marcar, filtrar e
  limpar nos dois modais).

**Validação:** `npm run typecheck` limpo, `npm test` **141/141 (11 arquivos)**,
`npm run build` OK (`dist/index.html` ~1,29 MB, 0 refs externas). Selo `v0.79.0`.

**Gotchas / decisões:**
- `String(Date.now())` como id colide se dois `adicionar*` caem no mesmo ms — nos testes
  novos, semear o localStorage com ids explícitos em vez de dois adicionar seguidos.
- Filtro de cor combina com busca textual e com as abas Todos/Não Realizados (tudo
  conjuntivo); sem cor = só aparece em "Todas".

---

<a id="v07800"></a>
## 2026-10-05 — Telefone + botão WhatsApp nos históricos (v0.78.0)

**Pedido:** (1) botão WhatsApp com símbolo nos históricos de Orçamentos e Tire Flyer
(alargar o histórico se preciso); (2) novo campo Telefone nos dois, buscável no histórico,
e o botão abre o WhatsApp Web para chamar o cliente. Decisões do usuário: telefone só
números DDD+número; botão abre só a conversa (`wa.me/<numero>`, sem texto); sem telefone
= botão desabilitado.

**Feito:**
- Novo `src/utils/telefone.ts`: `somenteDigitos` / `normalizarTelefoneParaWhats`
  (10–11 dígitos ganham `55`, igual ao `formatPhone` da aba Whats) / `temTelefoneValido`
  (12–13 dígitos) / `urlWhats` / `abrirWhats` (`window.open`, nova aba).
- `OrcamentoSalvo.telefone?` + `FlyerSalvo.telefone?`: entram na busca
  (`filtrarHistorico`, `filtrarFlyerHistorico` — `normalizarBusca` já ignora máscara) e no
  anti-duplicado (dígitos normalizados; máscara diferente não duplica).
- Entradas: `OrcamentosApp` ganha `TELEFONE (DDD + NÚMERO)` abaixo de PLACA/NOME/CONTATO
  (`type=tel`, `maxLength 20`, salva no rascunho/histórico/não-realizados, restaura ao abrir,
  fora do PNG); `TireFlyerApp` ganha TELEFONE no card CONTATO (mesmo padrão).
  Placeholder da placa voltou a `Ex.: ABC1D23 / JOÃO` (telefone tem campo próprio).
- Novo `src/components/BotaoWhats.tsx` (ícone-only, `aria-label="Chamar no WhatsApp"`):
  SVG da marca WhatsApp (lucide não tem brand icon), verde quando válido, `disabled` +
  `opacity-40` sem número. Nos dois modais, antes do Abrir; telefone exibido em verde no
  cartão; modais `max-w-3xl` → `max-w-4xl`.
- Testes: novo `tests/telefone.test.ts` (5); `historico.test.ts` +2 (busca/dedup por
  telefone); `flyer_historico.test.ts` +2; `app_smoke.test.tsx` +3 (salva/busca/wa.me nas
  duas abas, desabilitado sem número) + correção de 5 placeholders antigos
  (`placa ou item` → prefixo, por causa do novo texto com "telefone").

**Validação:** `npm run typecheck` limpo, `npm test` **136/136 (11 arquivos)**,
`npm run build` OK (`dist/index.html` ~1,29 MB, 0 refs externas). Selo `v0.78.0`.

**Gotchas / decisões:**
- `getByPlaceholderText(/51 99999-9999/)` casa 2 inputs (orçamento + flyer montados juntos)
  — no smoke usar o placeholder exato `Ex.: 51 99999-9999` do orçamento.
- Registros/backups antigos sem `telefone` = `undefined` → botão desabilitado; nada migra.
- `wa.me` é link runtime (precisa internet na hora) — não quebra a regra offline do arquivo único.

---

<a id="v07700"></a>
## 2026-10-02 — Whats: Novo Contato + Relatório um pouco mais largos (v0.77.0)

**Pedido:** Novo Contato um pouco mais largo e Relatório de Envios bem pouquinho.

**Feito:** tela `max-w-[1200px]` → `1300px` e grade `[1fr_1.3fr]` → `[1fr_1.25fr]`:
esquerda ~510px → ~567px (+57), direita ~665px → ~709px (+44). Selo `v0.77.0`.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **124/124**, `npm run build` OK.

---

<a id="v07600"></a>
## 2026-10-02 — Relatório de Envios mais largo (v0.76.0)

**Pedido:** aumentar um pouco a largura da parte Relatório de Envios (Whats).

**Feito:** grade do Whats `lg:grid-cols-2` → `lg:grid-cols-[1fr_1.3fr]` (direita ~665px,
esquerda ~510px em 1200px). Selo `v0.76.0`.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **124/124**, `npm run build` OK.

---

<a id="v07500"></a>
## 2026-10-02 — Whats mais estreito (v0.75.0)

**Pedido:** diminuir a largura das caixas da aba Whats (Novo Contato, Relatório, scripts).

**Feito:** `WhatsApp` `max-w-[1700px]` → `max-w-[1200px]` (o 1700 era resíduo antigo, sem
pedido de largura); `ContactForm` `xl:grid-cols-4` → 2x2 (`sm:grid-cols-2`), senão os 4
campos espremiam (~135px cada, o `date` cortava). Selo `v0.75.0`.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **124/124**, `npm run build` OK.

---

<a id="v07400"></a>
## 2026-10-02 — Abas superiores iguais às sub-abas (v0.74.0)

**Pedido:** botões das abas superiores (Orçamentos/Tire Flyer/Whats/Dados) com o mesmo
layout e tamanhos das sub-abas.

**Feito:** abas do header `px-5 py-2.5 text-sm tracking-[0.15em]` (cinza/blue) →
`px-4 py-1 text-lg font-black uppercase` com o mesmo esquema fantasma/forte
(minimizada `bg-blue-500/10 text-blue-200 border-blue-500/20`, aberta `bg-blue-600`
branca) e `fontFamily conteudo` inline; sombra do ativo removida; renomear acompanha
(`px-3 py-1 text-lg`). Selo `v0.74.0`.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **124/124**, `npm run build` OK.

---

<a id="v07300"></a>
## 2026-10-02 — Logo Toyota azul no tema claro (v0.73.0)

**Pedido:** no tema claro o logo branco sumia no fundo papel; trocar para azul.

**Feito:** `[data-tema='papel'] .logo-toyota` com `filter` que mapeia branco → `#2563eb`
(exato: `brightness(0)` vira preto + cadeia invert/sepia/saturate/hue-rotate/brightness/
contrast resolvida numericamente; núcleo medido (38,100,229), contraste 4.56:1 no papel).
Só vale no papel (nos escuros segue branco); sem asset novo, `img` ganhou a classe
`logo-toyota`. Smoke confere a classe. Selo `v0.73.0`.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **124/124**, `npm run build` OK.

---

<a id="v07200"></a>
## 2026-10-02 — Tire Flyer: COPIAR PNEUS abaixo do CONTATO (v0.72.0)

**Pedido:** "Descrição para WhatsApp" com a largura e logo abaixo do CONTATO (ordem:
DADOS DA TABELA → CONTATO → descrição), no mesmo tipo de janela dos demais, chamada
"COPIAR PNEUS".

**Feito:** descrição virou `NeonCard` "COPIAR PNEUS" (`compact`, botão copiar no `actions`
com `aria-label` "Copiar pneus"/"Pneus copiados") empilhado após o CONTATO na coluna
esquerda; caixinha antiga de 750px abaixo do flyer removida (a coluna do flyer segue
só com preview + layout + download). Smoke: ordem dos títulos + copiar. Selo `v0.72.0`.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **123/123**, `npm run build` OK.

---

<a id="v07100"></a>
## 2026-10-02 — Sub-abas: minimizada fantasma azul (v0.71.0)

**Pedido:** das 12 prévias (`ideias/sub-abas-*.png`), a escolhida foi a **03** (fantasma azul).

**Feito:** sub-aba minimizada `bg-slate-800 text-slate-300 border-slate-700` →
`bg-blue-500/10 text-blue-200 hover:bg-blue-500/20` (moldura `border-blue-500/20`, X
`text-blue-400` sem fundo); aberta segue azul forte preenchido. Selo `v0.71.0`.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **123/123**, `npm run build` OK.

---

<a id="v07000"></a>
## 2026-10-02 — Excluir pede confirmação no histórico (v0.70.0)

**Pedido:** excluir um orçamento no histórico (Todos ou Não Realizados) deve perguntar
antes, como no Tire Flyer.

**Feito:** `handleExcluir` com `window.confirm` no `HistoryModal` (as duas abas usam a
mesma lista, então um ponto cobre as duas; botão ganhou `aria-label="Excluir orçamento"`)
e, por coerência, no `FlyerHistoryModal` (só o "Limpar tudo" confirmava lá). Smoke novo:
negar mantém, confirmar remove (nas duas abas). Selo `v0.70.0`.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **123/123**, `npm run build` OK.

---

<a id="v06900"></a>
## 2026-10-02 — Clique simples sem pintar a célula (v0.69.0)

**Pedido:** clicar numa célula pintava ela inteira na cor do tema (estilo Excel); não
quer mais esse comportamento.

**Feito:** tinta azul (`bg-blue-600/35` + `ring`) só quando a seleção abrange 2+
células (`pintarSelecao`: arrastar/Shift+clique); clique simples/TAB/Enter = só cursor
no texto (+ anel âmbar se for a ocorrência atual da busca). Seleção lógica,
`data-selecionada`, copiar/recortar/apagar em bloco e testes de TAB intactos.
Smoke novo: clique = sem `bg-blue-600/35`; arrastar = bloco pintado. Selo `v0.69.0`
(leva junto a v0.68.0 — sub-abas mais baixas — ainda não publicada).

**Validação:** `npm run typecheck` limpo, `npx vitest run` **122/122**, `npm run build` OK.

---

<a id="v06800"></a>
## 2026-10-02 — Sub-abas mais baixas (v0.68.0)

**Pedido:** botões das sub-abas mais curtos — menos espaço em cima/embaixo.

**Feito:** botões das sub-abas e campo renomear `py-1.5` → `py-1` (fonte `text-lg`
mantida; botão "+" `p-2.5`/ícone 16 já fica na mesma altura final). Selo `v0.68.0`.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **121/121**, `npm run build` OK.

---

<a id="v06700"></a>
## 2026-10-02 — Scripts Pneus/Revisão sem negrito (v0.67.0)

**Pedido:** o conteúdo dentro de Script Pneus e Script Revisão não deve ficar em negrito.

**Feito:** `MessageEditor` (textarea dos dois `ScriptBox`): `font-bold` → `font-normal`
(só o conteúdo; títulos seguem `font-black`). Smoke da aba Whats confere `font-normal`
nos dois textareas. Selo `v0.67.0` (leva junto a v0.66.0 — sub-abas na medida —
ainda não publicada).

**Validação:** `npm run typecheck` limpo, `npx vitest run` **121/121**, `npm run build` OK.

---

<a id="v06600"></a>
## 2026-10-02 — Sub-abas na medida dos títulos + botões proporcionais (v0.66.0)

**Pedido:** sub-abas com a mesma fonte/tamanho da 1ª linha das colunas; botões sem
desproporção (grandes demais para a fonte).

**Feito:** botões das sub-abas `px-6 py-2.5` → `px-4 py-1.5` (mesmo `text-lg font-black
uppercase` e vertical dos títulos `py-1.5`); renomear `px-5 py-2.5` → `px-3 py-1.5`;
"+" criar sub-aba `p-3`/Plus 18 → `p-2.5`/Plus 16 (altura próxima à dos botões).
Selo `v0.66.0` (leva junto a v0.65.0 — ordenar data + autocompletar — ainda não publicada).

**Validação:** `npm run typecheck` limpo, `npx vitest run` **121/121**, `npm run build` OK.

---

<a id="v06500"></a>
## 2026-10-02 — Ordenar entende data + autocompletar na coluna (v0.65.0)

**Pedidos:** (1) ordenar por data saía pelo dia (`02/09` na frente de `03/09` pedindo a
mais recente); (2) ao digitar "PED" numa célula, sugerir "PEDRO" já presente na tabela.

**Feito:**
- `extrairDataPtBr` em `tabelas.ts` (DD/MM[/AAAA] [HH:MM[:SS]] e ISO; ano 2 dígitos →
  20xx; `31/02` dá null): `ordenarPorColuna` compara calendário quando os dois lados
  são data (crescente = mais antiga, decrescente = mais recente — o "mais recente" do
  usuário) e cai no `Intl.Collator numeric` caso contrário; vazios por último nos dois
  sentidos (mantido). Dicas do `OrdenarTabela` citam "data mais antiga/recente".
- Autocompletar via `<datalist>` nativo por coluna (sem JS/overlay: funciona offline,
  filtra ao digitar, Enter/click completa): `sugestoesPorColuna` (distintos da coluna,
  sem case-dup) no `th`, `list=` no input do corpo; uma datalist por coluna.
- Testes: sort cronológico (anos/meses/horas/vazio), `extrairDataPtBr` (DD/MM, ISO,
  inválidas) e smoke do datalist (2ª célula lista `PEDRO`). Selo `v0.65.0` (leva junto
  a v0.64.0 — lupa limpa sozinha — ainda não publicada).

**Validação:** `npm run typecheck` limpo, `npx vitest run` **121/121**, `npm run build` OK.

---

<a id="v06400"></a>
## 2026-10-02 — Lupa limpa sozinha após 1 min (v0.64.0)

**Pedido:** o termo da lupa deve sumir sozinho após 1 min, no BUSCAR (Orçamentos) e no
Pesquisar nas tabelas (Dados).

**Feito:** `BUSCA_AUTO_LIMPA_MS = 60_000` em `tabelas.ts`; `DadosApp` limpa `busca` +
avisa o atalho via `dados:busca-limpa`; `AtalhosDados` limpa só o campo local (sem
`onBuscar`, para o timer nunca trocar de aba sozinho — os Dados têm o próprio timer e
limpam quase junto). Timer é por inatividade (volta a cada letra); Enter não renova.
Testes com fake timers (59s mantém, +1s limpa) nos dois campos. Selo `v0.64.0`.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **118/118**, `npm run build` OK.

---

<a id="v06300"></a>
## 2026-10-02 — Grifo do cabeçalho alinhado + grifo na nota (v0.63.0)

**Pedido:** buscar "FACILITADA" mostrava `FACIL(FACIL)` no título da coluna (5 letras
atrasado); nas células o grifo estava correto; nas notas não grifava nada.

**Causa:** o overlay `data-grifo` é transparente com texto invisível e só o `<mark>`
aparece sobre o input. Três divergências acumulavam no cabeçalho (`text-lg font-black
uppercase`, o mais largo):
- `mark` com `px-0.5` (+4px): o texto do mark nascia 2px à direita do texto de baixo
  e empurrava o sufixo — fantasma/duplicação;
- temas Grafite/Técnico sobrescreviam `thead th input` / `tbody td input` (peso,
  `text-transform`, `letter-spacing`) mas nunca o `div[data-grifo]` — overlay mais
  largo/estreito que o input;
- input rolado (`scrollLeft/scrollTop`) sem espelhar no overlay (texto longo).

**Feito:**
- `grifarTermo` sem `px-0.5`/`rounded` no mark (largura exata do termo) + regra
  `[data-grifo] mark { padding:0; font:inherit; text-transform:inherit }` no `index.css`;
- seletores Grafite/Técnico estendidos ao `[data-grifo]` (mesmo peso/transform do input);
- `sincronizarRolagemGrifo` no `onScroll` dos inputs e textareas (overlay acompanha);
- notas ganharam overlay `data-grifo` (`whitespace-pre-wrap`, primeira ocorrência via
  `destacarTermo`, igual às células) — antes só a borda do card acendia;
- `aria-hidden="true"` nos overlays (decorativos, `pointer-events-none`).
- Regressão: `destacarTermo('FACILITADA','FACILITADA')` + smoke "cabeçalho cobre o termo
  inteiro + nota grifa o termo" (overlay do título tem `textContent` e `mark` exatos;
  mark sem `px-0.5`).

**Validação:** `npm run typecheck` limpo, `npx vitest run` **116/116**, `npm run build` OK
(`dist/index.html` ~1,28 MB, 0 refs externas).

---

<a id="v06200"></a>
## 2026-10-01 — Resumos dos históricos em branco (v0.62.0)

**Pedido:** itens do resumo no Histórico de Orçamentos (Todos/Não Realizados) em branco e sem
negrito; conteúdo do HISTÓRICO — TIRE FLYER em branco.

**Feito:** `HistoryModal` (descrição do cartão): `text-slate-300 font-bold` →
`text-slate-100 font-normal` (grifo de busca âmbar mantido); `FlyerHistoryModal` (linha da
tabela): `text-slate-300` → `text-slate-100` (negrito mantido, como pedido). Selo `v0.62.0`.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **114/114**, `npm run build` OK.

---

<a id="v06100"></a>
## 2026-10-01 — Grifo no lugar certo com acentos + mesma fonte do input (v0.61.0)

**Bug:** com acento antes do termo (ex.: "ÓLEO FÁCIL" buscando "facil"), o grifo saía
deslocado — `destacarTermo` usava o índice da string NFD direto no original (o comentário
"NFD mantém o comprimento" é falso: 'Ó' vira 2 unidades).

**Feito:**
- `destacarTermo` reescrito: monta a base sem acento carregando, em cada unidade, o índice
  de origem (`mapa`) e fatia o ORIGINAL por ele — vale para acento antes E dentro do termo.
  Melhora também o grifo da busca no Histórico (mesma função).
- Overlay do grifo com `font-family: var(--tema-fonte-conteudo)` inline (a regra global só
  cobre `textarea/input/select` — em temas não-Inter a sobreposição descolava do texto).
- Testes unitários com acentos + screenshot headless ("FÁCIL" exato). Selo `v0.61.0`.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **115/115**, `npm run build` OK.

---

<a id="v06000"></a>
## 2026-10-01 — X de Dados limpa atalho + DESCRIÇÃO sem scrollbar (v0.60.0)

**Pedidos:** (1) X do "Pesquisar nas tabelas" limpar também o "buscar" dos Orçamentos;
(2) tirar a barra de rolagem de 1. DESCRIÇÃO DO REPARO (rolar só no mouse).

**Feito:**
- Novo evento `dados:busca-limpa` (tabelas.ts): X de Dados dispara, `AtalhosDados` ouve e
  zera o termo. Sem prop drilling (mesmo padrão dos outros eventos).
- DESCRIÇÃO: `scrollbar-hide` no textarea (igual ao de DADOS DO ORÇAMENTO) — a rolagem por
  mouse/roda continua, só some a barra. Selo `v0.60.0`.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **114/114**, `npm run build` OK.

---

<a id="v05900"></a>
## 2026-10-01 — Grifo sem pintar a célula (v0.59.0)

**Pedido:** clicar na célula mostrava a célula pintada (âmbar da busca + azul da seleção em
camada dupla pelo overlay) em vez do cursor na palavra.

**Feito:** overlay 100% transparente com texto invisível (só o `<mark>` amarelo-opaco aparece,
cobrindo o termo de baixo sem fantasma); input e célula **sem nenhum fundo de busca** (só
`data-*`); ocorrência atual = só contorno `ring` + mark; overlay sem `tabIndex`/handlers
(antes o Tab parava 2x por célula e o azul duplicava). Clique = cursor no texto + tênue azul
de seleção (modelo planilha, mantido). Validado em screenshot headless.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **112/112**, `npm run build` OK.

---

<a id="v05800"></a>
## 2026-10-01 — Lupa leva o foco para os Dados (v0.58.0)

**Bug:** a lupa só pulava na 1ª letra — ao trocar de aba o campo do atalho sumia e o foco
caía no vazio: continuar digitando e dar Enter não iam para lugar nenhum.

**Feito:** efeito de `buscaDados` foca o campo "Pesquisar nas tabelas" (`refBusca`, +60ms
para a aba estar visível) — o fluxo volta a ser contínuo: digita na lupa, pula, segue
digitando e Enter avança. Teste da lupa cobre foco (`document.activeElement`) e continuação.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **112/112**, `npm run build` OK.

---

<a id="v05700"></a>
## 2026-10-01 — Lupa pula ao digitar, X limpa, grifo só no termo (v0.57.0)

**Pedidos:** (1) X do atalho não limpava; (2) atalho não pulava ao digitar como o campo de lá;
(3) célula inteira grifada — grifar só o termo.

**Feito:**
- X: era race `blur` (input) × `click` (o `setBuscando(false)` do blur desmontava o botão
  antes do clique) → `onMouseDown preventDefault` no X (mantém o foco e o clique dispara).
- Pulo ao digitar: `onBuscar(termo, passo, repor)` — `onChange` do atalho chama com
  `repor: true` (efeito em `DadosApp` sempre `handleBusca`, recomeça do 1º); Enter usa
  `repor: false` (mesmo termo avança). Validado em screenshot headless.
- Grifo no termo: overlay `absolute inset-0 pointer-events-none` (`data-grifo`) com `<mark>`
  (via `destacarTermo`, sem quebrar acentos) sobre o input — o input segue montado e
  funcional (editar, TAB, seleção, copiar, `data-marcado/atual` intactos); atual mantém fundo
  forte. Testes do smoke quase intactos (só o fluxo da lupa, que mudou de propósito).

**Validação:** `npm run typecheck` limpo, `npx vitest run` **112/112**, `npm run build` OK.

---

<a id="v05600"></a>
## 2026-10-01 — Lupa do atalho avança no Enter + feedback ao digitar (v0.56.0)

**Pedidos:** (1) Enter na lupa ficava só no 1º termo (no "Pesquisar nas tabelas" o Enter pula
para o próximo); (2) sem feedback ao digitar se o termo existe.

**Feito:**
- `buscaDados` ganhou `passo` (`App.buscarNosDados(termo, passo)`; atalho manda Shift+Enter
  como −1); o campo do atalho **não fecha mais no Enter** (só Esc/blur; X limpa) e a lupa
  **não apaga o termo ao abrir** — fluxo de Enter repetido.
- Efeito em `DadosApp`: termo **novo** (por `normalizarBusca`) = `handleBusca` (vai ao 1º);
  **mesmo termo** = `irParaOcorrencia(passo)` (avança/volta, igual ao campo de lá).
- Contador ao vivo no atalho (`listarOcorrencias` no `dados` já assinado): `N · X em ABA`
  em verde, ou "Nada encontrado" em cinza.
- Teste da lupa estendido (2 ocorrências, contador, Enter avança, Shift+Enter volta).

**Validação:** `npm run typecheck` limpo, `npx vitest run` **111/111**, `npm run build` OK.

---

<a id="v05500"></a>
## 2026-10-01 — Faixa 164px + lupa pesquisa nos Dados (v0.55.0)

**Pedidos:** (1) botões do atalho só um pouco mais largos; (2) lupa como 1º botão, fazendo o
mesmo que "Pesquisar nas tabelas" e levando da aba Orçamentos ao termo nos Dados.

**Feito:**
- Faixa 148px → **164px** (grade `1fr 569px` → **`1fr 601px`**, `main` 1110px → **1125px**;
  esquerda segue ~424px).
- `AtalhosDados` com `onBuscar`: 1º botão (**BUSCAR** + lupa) vira campo inline (Enter confirma
  e navega, Esc/blur cancela, X limpa); `App.buscarNosDados` troca para `dados` e passa
  `buscaDados {termo, vez}` → `DadosApp` aplica `handleBusca` (abre a sub-aba do 1º resultado,
  grifa, e o termo fica no campo de lá para percorrer com Enter). Gotcha: `aria-label`
  "Pesquisar nas tabelas" colidia com o botão do histórico do flyer (`/Pesquisar/i` casa com
  abas montadas mas ocultas) — virou **"Buscar termo nos Dados"**.
- Teste novo cobre o fluxo (termo só em O.S's, estando em PEÇAS: abre O.S's + `data-atual`).

**Validação:** `npm run typecheck` limpo, `npx vitest run` **111/111**, `npm run build` OK.

---

<a id="v05400"></a>
## 2026-10-01 — Esquerda ~425px + faixa 148px (v0.54.0)

**Pedido:** esquerda mais estreita de novo; botões de atalho mais largos de novo.

**Feito:** faixa 132px → **148px** (grade `1fr 569px` → **`1fr 585px`**), `main` 1130px →
**1110px**; esquerda vai de ~461px para **~425px**. Selo `v0.54.0`.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **110/110**, `npm run build` OK.

---

<a id="v05300"></a>
## 2026-10-01 — Tabela preenche o cartão, sem vão à direita (v0.53.0)

**Bug:** com poucas colunas, a tabela (largura fixa = soma das colunas) era mais estreita que
o cartão e a sobra à direita parecia "uma coluna fantasma".

**Feito:** tabela e barra de baixo com `width: 100%` + `minWidth: larguraTotal` (soma das
colunas + 92px de ações) — preenchem o cartão; se passar, rola como antes. `table-layout`
segue `fixed` (testei `auto` no Chrome headless: render idêntico aqui, e o `fixed` mantém o
resize por arrasto exato). Efeito colateral conhecido: com poucas colunas a coluna de ações
também estica (células continuam centralizadas).
Validado com screenshot headless (playwright-core + chromium do cache, seed via
`addInitScript`, depois removidos): tabela 860px = cartão 862px (antes 432px).
Teste da barra agora confere `width: 100%` + `minWidth 432px`. Selo `v0.53.0`.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **110/110**, `npm run build` OK.

---

<a id="v05200"></a>
## 2026-10-01 — Botões subir/descer tabela na aba Dados (v0.52.0)

**Pedido:** botão para mover as tabelas para cima/baixo, mudando a ordem (as notas já tinham
arrastar pela alça; tabelas não tinham como trocar de lugar).

**Feito:**
- Novo `moverBloco(dados, abaId, blocoId, ±1)` puro em `tabelas.ts` (troca com o vizinho na
  `ordem`; nas bordas não faz nada; vale para tabela ou nota).
- Barra de baixo da tabela: `+` à esquerda e, à direita, **subir / descer / excluir**
  (`ChevronUp`/`ChevronDown`, `aria-label` "Mover tabela para cima/baixo", `disabled` com
  `opacity-30` nas bordas). A barra segue com a largura da tabela.
- Testes: ajuste no da barra (botões agora num `span` dentro dela + presença do subir/descer)
  e novo teste (2 tabelas, trava nas bordas, sobe a 2ª, desce de volta). Gotcha: `textContent`
  de `tbody` não inclui valor de `<input>` — ler `.value` dos inputs.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **110/110**, `npm run build` OK.

---

<a id="v05100"></a>
## 2026-10-01 — Esquerda ~461px (v0.51.0)

**Pedido:** estreitar mais um pouco 1. DESCRIÇÃO / 2. DADOS.

**Feito:** `main` de orçamentos 1170px → **1130px** (grade segue `1fr 569px`); esquerda vai de
~501px para **~461px**. Selo `v0.51.0`.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **109/109**, `npm run build` OK.

---

<a id="v05000"></a>
## 2026-10-01 — Esquerda ~501px + faixa 132px (v0.50.0)

**Pedido:** esquerda um pouco mais estreita; botões de atalho um pouco mais largos.

**Feito:** faixa 116px → **132px** (botões `px-4`), grade `1fr 553px` → **`1fr 569px`**,
`main` 1190px → **1170px**; esquerda vai de ~537px para **~501px**. Selo `v0.50.0`.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **109/109**, `npm run build` OK.

---

<a id="v04900"></a>
## 2026-10-01 — Coluna esquerda bem mais estreita (v0.49.0)

**Contexto:** o selo v0.48.0 provou que o usuário estava no arquivo novo — as diferenças de
20px (v0.47.0) eram sutis demais para perceber. Pedido: estreitar de forma visível.

**Feito:** `main` de orçamentos 1280px → **1190px** (grade segue `1fr 553px`); coluna
1. DESCRIÇÃO / 2. DADOS vai de ~627px para **~537px** (−90px). Selo agora `v0.49.0`.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **109/109**, `npm run build` OK.

---

<a id="v04800"></a>
## 2026-10-01 — Selo de versão no cabeçalho (v0.48.0)

**Contexto:** usuário reportou 2x que "não mudou nada" (v0.47.0) mesmo com o release correto
(conferido: bytes idênticos ao build, com as mudanças dentro). Hipótese: abrindo arquivo
antigo/cache — sem versão visível, impossível confirmar.

**Feito:**
- Novo `utils/versao.ts` (`VERSAO`, espelho manual do package.json) + selo `vX.Y.Z` discreto
  no header ao lado de "Gestão de Vendas" (`text-[10px] text-slate-600`, com `title`).
- Regra: bump de versão = package.json + `VERSAO` juntos.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **109/109**, `npm run build` OK.

---

<a id="v04700"></a>
## 2026-10-01 — Coluna esquerda mais estreita + botões de atalho maiores (v0.47.0)

**Pedido:** diminuir a largura de 1. DESCRIÇÃO DO REPARO / 2. DADOS DO ORÇAMENTO e aumentar um
pouquinho os botões do SUB ATALHOS.

**Feito:**
- Grade: `1fr 533px` → **`1fr 553px`** (faixa 96px → **116px**); coluna esquerda vai de ~647px
  para **~627px** (main segue 1280px).
- Botões: `px-2 py-2 text-xs` → **`px-3 py-2.5 text-sm`**, ícone 12 → 14, título `text-[10px]`.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **109/109**, `npm run build` OK.

---

<a id="v04600"></a>
## 2026-10-01 — Faixa de atalhos fora da largura dos cards (v0.46.0)

**Pedido:** APROVADO E DESCONTO com a **mesma largura do 3. AJUSTES MANUAIS**; a faixa não pode
roubar largura do card (a página tem que acomodar, não o card).

**Feito:**
- Coluna direita virou linha: **pilha** `xl:w-[425px]` (APROVADO + AJUSTES + RESUMO, todos com
  a mesma largura) + **faixa de 96px ao lado** da pilha (top-alinhada). `self-stretch` na pilha
  mantém o `mt-auto` do RESUMO funcionando.
- Página de orçamentos: `main 1180px` → **1280px**, grade `1fr 425px` → **`1fr 533px`**
  (425 + 12 + 96); coluna esquerda vai de ~633px para ~647px (diferença irrelevante).
- Abaixo de `xl` continua fluido/empilhado como antes.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **109/109**, `npm run build` OK.

---

<a id="v04500"></a>
## 2026-10-01 — APROVADO E DESCONTO com largura original + faixa ao lado (v0.45.0)

**Pedido:** os atalhos ao lado estreitaram o card; o card deve manter a largura original.

**Feito:**
- Página de orçamentos: `main max-w-[1050px]` → **`1180px`** e grade da direita
  `xl:grid-cols-12 (8/4)` → **`xl:grid-cols-[minmax(0,1fr)_425px]`**; card APROVADO fixo em
  **`xl:w-[317px]`** (= os 4/12 de antes) e faixa de atalhos em 96px — o espaço extra veio do
  alargamento da página, não do card (a coluna esquerda vai de ~633px para ~655px).
- Abaixo de `xl` (empilhado) continua fluido como antes.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **109/109**, `npm run build` OK.

---

<a id="v04400"></a>
## 2026-10-01 — SUB ATALHOS ao lado do APROVADO E DESCONTO (v0.44.0)

**Pedido:** atalhos à **direita** do card APROVADO E DESCONTO (estavam abaixo dele), podendo
diminuir a largura dos botões.

**Feito:**
- `OrcamentosApp`: card APROVADO + `AtalhosDados` numa linha `flex` (`flex-1 min-w-0` no card,
  faixa `w-[104px] shrink-0` nos atalhos, `items-start`).
- `AtalhosDados`: botões compactos (`px-2 py-2 text-xs`, ícone 12, título `text-[9px]`);
  nomes longos truncam com `title` (tooltip) — `aria-label`s inalterados, testes intactos.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **109/109**, `npm run build` OK.

---

<a id="v04300"></a>
## 2026-10-01 — Lembrete menor/todo clicável + SUB ATALHOS p/ sub-abas de Dados (v0.43.0)

**Pedidos:** (1) janelinha do lembrete menor e inteiramente clicável; (2) na aba Orçamentos,
botões de atalho (lado do APROVADO E DESCONTO, fora das caixas) para cada sub-aba de Dados.

**Feito:**
- `LembreteContatos`: menor (`p-4`, ícone 24, nomes `text-lg`, `max-w-[240px]`) e a área toda
  virou `role="button"` (com Enter/Espaço) levando ao 1º contato da lista; cada nome continua
  levando ao seu (`stopPropagation`; a área externa é `div`, então sem botão aninhado). O X
  dispensa como antes.
- `SUB ATALHOS` (`components/AtalhosDados.tsx`, sem caixa — só titulozinho `text-[10px]` +
  botões `w-full` empilhados com `aria-label="Ir para sub-aba X"`): lê `lerDados()` e se
  atualiza via evento `dados:atualizados` (novo em `tabelas.ts`, disparado no persist do
  `DadosApp`) + `storage` entre janelas — nova sub-aba (ex.: SENHAS, MEMÓRIA) vira botão sozinha.
- Navegação: `App.irParaSubAbaDados` troca para `dados` e passa `subAba {id, vez}` →
  `DadosApp` abre a sub-aba (com guarda para id inexistente). Fica logo abaixo do card
  APROVADO E DESCONTO, antes de AJUSTES MANUAIS.
- Testes: ajuste nos 2 do lembrete (agora 2 botões por contato) + novo dos atalhos (3 sub-abas
  semeadas, clica MEMÓRIA e confere ativa em azul).

**Validação:** `npm run typecheck` limpo, `npx vitest run` **109/109**, `npm run build` OK.

---

<a id="v04200"></a>
## 2026-10-01 — Lembrete global vinculado aos contatos de hoje (v0.42.0)

**Pedido:** descartar o lembrete mensal (v0.41.0); o aviso deve (1) disparar pela **data do
contato** no Relatório de Envios, (2) **levar até o contato** ao clicar e (3) aparecer em
**todas as abas**.

**Feito:**
- Novo `whats/utils/contatosHoje.ts`: `lerContatos` (lê `zap_contacts` sem depender do state
  da aba), `contatosParaHoje` (data = hoje e não concluído no mês) e evento `zap:contatos`
  (o `storage` event não avisa a própria janela, então a aba Whats o dispara ao salvar).
- Novo `components/LembreteContatos.tsx` renderizado no `App` (fora das abas): lista cada
  contato de hoje como botão + X que dispensa até a lista mudar.
- Clique: `App` troca para `whats` e passa `destaque {id, vez}` → `ContactList` rola até
  `[data-contato-id]` e acende o cartão em azul por ~4s (`data-destaque="1"`).
- Removidos `whats/utils/lembrete.ts`, `LembreteDisparo.tsx` e `zap_lembrete_v1` do backup
  (backups antigos que tenham a chave são ignorados sem erro).
- Testes: 2 novos (avisa em qualquer aba + navega/destaca; concluído/outra data não dispara
  + dispensar) e ajuste no "cadastra contato" (nome aparece no cartão e no aviso).

**Validação:** `npm run typecheck` limpo, `npx vitest run` **108/108**, `npm run build` OK.

---

<a id="v04100"></a>
## 2026-10-01 — Lembrete de disparo configurável na aba Whats (v0.41.0)

**Pedido:** o aviso "HOJE É DIA 01 · Disparar Agora!" era fixo no dia 01; tornar configurável
(dia + texto + liga/desliga).

**Feito:**
- Novo `whats/utils/lembrete.ts` (`zap_lembrete_v1`): `{ dia, titulo, mensagem, ativo }`
  (padrão = dia 1, textos atuais, ativo); `lerLembrete` mescla salvo + padrão e limita o dia a
  1–31.
- Novo cartão `whats/components/LembreteDisparo.tsx` na coluna esquerda da aba Whats (abaixo
  dos scripts): Dia do mês (number 1–31), Título, Mensagem e checkbox Ativo (padrão `Caixinhas`).
- `WhatsApp.tsx`: pop-up usa `lembrete.ativo && hoje === lembrete.dia` e os textos salvos;
  persiste via `salvarLembrete` e sincroniza entre abas (`storage` event, como os scripts).
- `zap_lembrete_v1` entrou no backup geral (`CHAVES_BACKUP`).
- 2 testes novos no smoke (config salva no localStorage; pop-up aparece no dia com `vi.setSystemTime`
  e some quando desligado).

**Gotchas:** dia 29–31 não existe em todo mês — nesses meses o aviso simplesmente não pula;
a dica está no próprio cartão. `getByLabelText` com `<label htmlFor>` + `aria-label` no mesmo
input resolve para um único controle (sem duplicidade).

**Validação:** `npm run typecheck` limpo, `npx vitest run` **108/108**, `npm run build` OK.

---

<a id="v04000"></a>
## 2026-10-01 — Histórico mostra os itens em duas linhas (v0.40.0)

**Pedido:** no Histórico da aba Orçamentos (abas TODOS e NÃO REALIZADOS), o resumo dos itens
aparecia numa linha só; mostrar em **duas linhas**.

**Feito:**
- `HistoryModal.tsx`: resumo da descrição no cartão (`descReparo` unida com ` · `):
  `truncate` (1 linha) → **`line-clamp-2`** (até 2 linhas, com reticências). Preços
  (Revisão/Peças/Serviços/Bruto) continuam logo abaixo, inalterados.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **106/106**, `npm run build` OK.

---

<a id="v03900"></a>
## 2026-10-01 — Títulos internos padrão NeonCard + sub-abas Dados padrão cabeçalho (v0.39.0)

**Pedido:** títulos **ORÇAMENTOS, TIRE FLYER, PAINEL WHATSAPP, DADOS** no mesmo tamanho/fonte de
**DESCRIÇÃO DO REPARO**; sub-abas da aba **DADOS** no mesmo tamanho/fonte dos títulos das colunas
das tabelas.

**Feito:**
- 4 `TituloEditavel` internos (`OrcamentosApp`, `TireFlyerApp`, `WhatsApp`, `DadosApp`):
  `text-2xl tracking-tighter` → **`text-xl tracking-widest`** (igual ao `h3` do `NeonCard`
  "1. DESCRIÇÃO DO REPARO"; ambos já usam `titulo-tema`, então a fonte do tema continua igual;
  só tamanho/tracking mudaram — cor/estilo `acento`/`duas-cores`/`simples` preservados).
- Sub-abas em `DadosApp`: botão `text-base tracking-widest` → **`text-lg` sem tracking** +
  `style={{ fontFamily: 'var(--tema-fonte-conteudo)' }}` (igual ao `input` do `thead th`:
  `text-lg font-black uppercase` com a fonte de conteúdo do tema; botões não herdam a regra
  global `textarea,input,select`, por isso o inline). Input de renomear da sub-aba também
  `text-base tracking-widest` → `text-lg` (input já tem a fonte de conteúdo via CSS global).
- Teste `app_smoke`: expectativa do título `text-2xl` → `text-xl`.

**Validação:** `npm run typecheck` limpo, `npx vitest run` **106/106**, `npm run build` OK
(dist/index.html ~1,27 MB autocontido).

---

<a id="v03800"></a>
## 2026-09-29 — Títulos das abas menores + lista desliga removendo a bolinha (v0.38.0)

**Pedidos:** (1) os títulos **ORÇAMENTOS, TIRE FLYER, PAINEL WHATSAPP e DADOS** com fonte menor;
(2) clicar de novo no **ícone de lista** numa linha que já tem a bolinha deve **removê-la**.

**Feito:**
- Títulos das 4 abas (os `TituloEditavel` de cada tela): `text-3xl` → **`text-2xl`** (30 → 24px).
- `alternarListaNota`: quando o modo lista está ativo e a linha do cursor já tem `•`, o clique
  agora **tira a bolinha** (`linha.replace(/^(\s*)•\s?/, '$1')`) e desliga o modo, em vez de só
  desligar; o caret fica em `pos - 2` (ou no começo da linha) e o textarea volta ao foco.

**Validação:** typecheck/lint limpos; **106 testes** (o smoke confere `text-2xl` no título e a
sequência clicar-lista → `• conferir freio`, clicar de novo → `conferir freio`, reativar → `• …`);
build autocontido; Chromium headless: títulos **24px** nas 4 abas e `COM LISTA "• conferir freio"`
/ `SEM LISTA "conferir freio"`.

<a id="v03700"></a>
## 2026-09-29 — Lista da nota na linha do cursor + barra maior (v0.37.0)

**Pedidos:** (1) o ícone de lista deve criar a bolinha **na linha onde está o cursor** (não numa
linha abaixo); (2) **com uma linha selecionada**, a bolinha tem que entrar **nessa linha** (estava
aparecendo duas linhas abaixo da última); (3) **aumentar minimamente** a barra de ferramentas da
nota (rótulo "NOTA …" + botões).

**Feito (`DadosApp.tsx`):**
- `alternarListaNota` agora lê `selectionStart` do textarea (mesmo sem foco, o valor persiste),
  acha a **linha do cursor/seleção** (`lastIndexOf('\n', pos-1)+1` até o próximo `\n`) e insere
  `• ` **no começo dessa linha**; o caret vai para depois da bolinha (`inicioLinha + 2`, com
  `focus()`). Se a linha já é um item, o clique só garante o modo lista (ou **desliga**, se já
  estiver ativo). O Enter continua criando o próximo item e o item vazio encerra.
- Barra da nota: `px-2.5 py-2` (era `px-2 py-1.5`), alça `p-1` e botões `p-1.5` (eram `p-0.5`/
  `p-1`) — só engorda a barra, sem mexer nos ícones de 12px.

**Validação:** typecheck/lint limpos; **106 testes** (o smoke da nota agora seleciona a 1ª linha
e clica na lista esperando `• conferir freio` na própria linha, deixa o Enter criar o item de
baixo e encerrar no item vazio; copiar confere o texto da lista); build autocontido; Chromium
headless: cursor na 2ª linha → `primeira linha\n• segunda linha`; seleção da 1ª → `• primeira
linha\n• segunda linha`; Enter no fim → `…\n• `; barra com **31px** de altura.

<a id="v03600"></a>
## 2026-09-29 — Clique edita a nota e alça de 6 pontinhos reordena (até entre tabelas) (v0.36.0)

**Pedidos:** (1) clicar dentro da nota deve colocar o **cursor de edição no ponto clicado**;
(2) um botão/ícone de **6 pontinhos** para arrastar a nota e trocar a ordem, inclusive
**colocando entre duas tabelas ou acima de uma tabela**.

**Feito:**
- **Clique edita**: a nota agora tem **um textarea sempre montado** (`readOnly={!editando}` +
  `onFocus → setEditandoNota`), então o clique posiciona o caret nativamente no ponto clicado e
  já libera a digitação (validado: clique no fim de "Primeira nota" → `selectionStart 13` e o
  texto digitado entrou ali). O lápis continua alternando (foca/desfoca) e o `<p>` de leitura
  saiu; o vazio virou `placeholder="(vazia)"`.
- **Reordenação por blocos**: `AbaDados` ganhou **`ordem: string[]`** (ids de tabelas + notas
  misturados). `criarTabela`/`criarNota` acrescentam o id, `removerTabela`/`removerNota` tiram,
  e `normalizarOrdem` no `lerDados` descarta ids mortos e anexa o que não tem posição
  (compatível com dados antigos). O `DadosApp` agrupa blocos consecutivos de notas numa linha
  `flex-wrap` (tabelas viram cards entre eles).
- **Arrastar**: alça `GripVertical` (`data-alca-nota`, `draggable`) no header da nota; o card
  inteiro é imagem do drag (`setDragImage`). Cada bloco (nota **e tabela**) tem
  `onDragOver/onDragLeave/onDrop` (destaque `ring` azul; a nota arrastada fica `opacity-50`).
  `moverNota(dados, abaId, notaId, destinoId)` reordena `ordem` por splice — arrastar para cima
  solta antes do alvo, para baixo solta depois (DnD clássico), permitindo acima/entre tabelas.

**Validação:** typecheck/lint limpos; **106 testes** (+1 puro do `moverNota` cobrindo acima/entre
as duas tabelas, ids inexistentes e `ordem` no criar/remover/migrar; smoke reescrito: clique →
`readOnly=false` e edição, lista, copiar, resize, **drag da 1ª nota na 2ª**, **drop da nota na
tabela** (nota passa a vir antes no DOM), busca com `data-atual`, borracha, fechar); build
autocontido; Chromium headless: clique no fim da linha deixou o caret em 13 e digitou ali, e o
`dragTo` da 2ª nota na tabela resultou em `["n2","TABELA","n1"]`.

**Gotchas:**
- Ao reordenar, o grupo `flex-wrap` das notas troca de key (primeiro id) e o DOM remonta — em
  teste, **re-consultar** o textarea/botões depois de arrastar (referências antigas ficam
  destacadas). Sem perda de dados (o estado mora no React).
- `dragTo` do Playwright não funciona no meio da cadeia se o alvo casar um card escondido da
  outra aba — usar um alvo visível (ex.: `table`) e deixar o evento borbulhar até o card.

<a id="v03500"></a>
## 2026-09-29 — Nota sem negrito, ícone de lista e DESCRIÇÃO = DADOS DO ORÇAMENTO (v0.35.0)

**Pedidos:** (1) o texto da **nota** sem negrito, como as células das tabelas; (2) novo **ícone
de lista** na nota (bolinha no início dos itens; clicar mostra a bolinha e **Enter cria o item
de baixo**); (3) o conteúdo de **DESCRIÇÃO DO REPARO** com o **mesmo tamanho de fonte** de DADOS
DO ORÇAMENTO (“são parentes”).

**Feito:**
- **Notas**: tirei o `font-bold` do `<textarea>` e do `<p>` (leitura e edição) — texto em peso
  normal (400), igual às células do tema Técnico.
- **Lista na nota**: botão `List` no header (antes do lápis, verde quando ativo). Ao clicar,
  entra em edição e **acrescenta `• `** no fim (nova linha se preciso); com o modo lista ligado,
  o `onKeyDown` do textarea intercepta Enter e insere `\n• ` no cursor (cursor reposicionado com
  `setTimeout(0)`); Enter num item vazio (`•`) remove a bolinha e **encerra o modo lista**.
  Estado `listaNota` (uma nota por vez), limpo no fechar da nota; Shift+Enter segue normal.
- **Orçamentos**: textarea de DESCRIÇÃO DO REPARO `text-xl` → **`text-lg`**, o mesmo de DADOS DO
  ORÇAMENTO (18px).

**Validação:** typecheck/lint limpos; **105 testes** (o smoke da nota confere `font-bold` fora,
`Conferir freio de mão\n• ` ao clicar na lista, Enter criando `\n• ` e Enter no item vazio
encerrando; o smoke inicial confere os dois textareas com `text-lg`); build autocontido; Chromium
headless: 18px = 18px nos dois campos, peso 400 na nota e a sequência de itens
(`• trocar óleo`, `• alinhar pneus`, bolinha extra removida no fim).

<a id="v03400"></a>
## 2026-09-29 — Notas na aba Dados, data antes do nome e fonte da descrição (v0.34.0)

**Pedidos:** (1) a **descrição para WhatsApp** deve usar a mesma fonte (nome/estilo/tamanho) do
conteúdo de **DADOS DA TABELA**; (2) no Relatório de Envios a **data vem antes do nome**;
(3) **"CRIAR TABELA"** vira botão **ícone-only** e nasce um botão ao lado para criar uma **nota**
(caixa), redimensionável **arrastando as bordas**, com **copiar, editar, borracha (limpar) e
fechar**, e o conteúdo das notas **entra na lupa**.

**Feito:**
- **Descrição**: `<pre>` com `text-lg leading-relaxed` e `fontFamily: var(--tema-fonte-conteudo)`
  inline. ⚠️ O CSS global (sem `@layer`) de `textarea/input/select` vence o `.font-mono` do
  Tailwind 4 — por isso a textarea de DADOS DA TABELA renderiza **Inter**, não mono; medido
  **18px / 400 / Inter** iguais nos dois.
- **Whats**: a badge de data (com o `input date`) virou o **primeiro item da linha 1**, antes do
  nome ("10/10/2026JOAO DA SILVA").
- **Dados — notas**: `NotaDados` em `AbaDados.notas` (dentro de `dados_tabelas_v1`, já no
  backup): `criarNota`, `atualizarTextoNota` (borracha = texto vazio), `atualizarTamanhoNota`
  (limites `NOTA_LARGURA_*`/`NOTA_ALTURA_*`), `removerNota` + normalização no `lerDados`
  (registros antigos viram `notas: []`). UI: botão **StickyNote** ao lado do "Criar tabela"
  (agora **ícone-only**, `aria-label` mantém os testes), caixas com `data-nota`, header com
  **copiar/editar (vira v)/borracha/x**, edição em `textarea` (salva a cada mudança) e leitura em
  `<p>`, **handles** de borda direita/baixo/canto (cursor resize; delta `/0.75` pelo `ui-compacta`)
  e destaque `data-atual`/âmbar quando a lupa acha. `listarOcorrencias` ganhou o tipo `nota`
  (`tabelaId/linha/coluna` agora opcionais) — a busca conta, o Enter navega e rola até ela.

**Validação:** typecheck/lint limpos; **105 testes** (+1 puro: criar/escrever/redimensionar com
limites/limpar/remover, `listarOcorrencias` com nota e `notas: []` na migração; +1 smoke: criar,
escrever, copiar, redimensionar (340→440px com zoom compensado), buscar (1 de 1 + `data-atual`),
limpar e fechar); build autocontido (1.265 kB); Chromium headless: botões de 30px sem texto, nota
seguindo o mouse no resize, `data-atual=1` na busca e fontes Inter/18/400 idênticas.

**Gotchas:**
- CSS sem `@layer` vence as utilities do Tailwind 4 — para a fonte "idêntica", usei o mesmo token
  `--tema-fonte-conteudo` inline em vez de classes.
- O resize da nota compensa o zoom .75 igual ao das colunas: a borda acompanha o ponteiro 1:1.

<a id="v03300"></a>
## 2026-09-29 — Enter na última linha da tabela cria linha nova (v0.33.0)

**Pedido:** na tabela Dados, dar **Enter na última linha** (em qualquer coluna) deve **abrir uma
linha nova** (antes não fazia nada, pois `moverSelecao('baixo')` parava na borda).

**Feito (`DadosApp.tsx`)**: no handler do Enter, se `!shiftKey && r === tabela.linhas.length - 1`,
faz `setDados(adicionarLinha)`, `setSelecao` para `(r+1, c)` e foca o input novo via
`setTimeout(0)` + `refsCelulas` (o ref só existe depois do render). Shift+Enter na última linha
continua apenas voltando (não cria).

**Validação:** typecheck/lint limpos; **103 testes** (o smoke do TAB/Enter ficou `async` e agora
dá Enter na última linha esperando 8 células (4×2) e o foco na nova (coluna 2) com
`data-selecionada`); build autocontido (1.258 kB); Chromium headless: 2 → 3 linhas e a célula
nova focada (linha 2, coluna 1, vazia).

**Gotcha:** o `vi.waitFor` deixou o arquivo vivo além dos `setTimeout` do app e apareceram 6
erros "unhandled" de `scrollIntoView` (jsdom não implementa) — resolvido com o stub
`Element.prototype.scrollIntoView ??= () => {}` no topo do `app_smoke.test.tsx`.

<a id="v03200"></a>
## 2026-09-29 — Itens do orçamento com valores/resumo e descrição do flyer (v0.32.0)

**Pedidos:** (1) no histórico (não realizados), embaixo da janela de itens, a soma de
**aprovado, não aprovado, percentual (aprovado) e total**; (2) **valor de cada id no canto
direito da descrição** em ITENS DO ORÇAMENTO; (3) ITENS DO ORÇAMENTO com a **mesma fonte do
título HISTÓRICO**; (4) no Tire Flyer, abaixo do flyer e **na mesma largura do PNG (750px)**,
uma **caixinha com a descrição** (medida + marcas com 10x e à vista) e **botão copiar** para
mandar no WhatsApp — com a bolinha **•**.

**Feito:**
- **`resumoAprovacao` (puro, `quoteLogic`)**: valor por id + aprovado, não aprovado, percentual
  e total (ids em `naoRealizados` = não aprovados). O `HistoryModal` recalcula o registro aberto
  com `processQuote` (useMemo) e usa no rodapé do `data-janela-itens`; cada linha ganhou o valor
  `R$ …` com `ml-auto` (riscado/vermelho quando não aprovado) e o título virou `text-xl` (igual
  ao "HISTÓRICO"; era `text-[26px]`).
- **`montarDescricaoWhats` (puro, `tire/utils/descricaoWhats.ts`)**: `MEDIDA PNEU: …`, linha em
  branco e uma linha por marca no formato `• MARCA - R$ 10x (em até 10x no Cartão) ou R$ à
  vista (Dinheiro, Pix, Débito).` (preços com `formatarPreco`). A caixinha no `TireFlyerApp`
  (`max-w-[750px]`, título "Descrição para WhatsApp") tem botão de copiar com feedback verde.

**Validação:** typecheck/lint limpos; **103 testes** (+2 puros do `resumoAprovacao`, +1 do
`montarDescricaoWhats`, +1 smoke do histórico conferindo valores 2.203,04 / 209,60 / 217,00 e
resumo 426,60 · 2.203,04 · 16% · 2.629,64, +descrição/copiar no smoke do flyer); build
autocontido (1.258 kB); Chromium headless: título 20px = HISTÓRICO 20px, resumo correto, caixinha
com **562px na tela = 750px CSS** (zoom .75) e clipboard com o texto da descrição.

<a id="v03100"></a>
## 2026-09-29 — Abas sem contagem, títulos no tamanho do orçamento e células menores (v0.31.0)

**Pedidos:** (1) na aba Dados, **tirar a quantidade de tabelas** do lado do nome da sub-aba
("PEÇAS (1)" → "PEÇAS"); (2) **Novo Contato** e **Relatório de Envios** com a mesma fonte do
título **"DESCRIÇÃO DO REPARO"**; (3) **diminuir um pouco a fonte do conteúdo das células** e,
junto, a altura das células (sem espaços em branco).

**Feito:**
- **Dados**: o botão da sub-aba mostra só `{a.rotulo}` (saiu `({a.tabelas.length})`).
- **Whats**: `<h2>` do Novo Contato `text-2xl` → **`text-xl`** e o do Relatório de Envios
  `text-3xl` → **`text-xl`** — igual ao `h3` do NeonCard ("1. DESCRIÇÃO DO REPARO", 20px).
- **Células**: input do corpo `text-lg`/`px-3 pr-9` → **`text-base`/`px-2.5 pr-8`** (cabeçalho
  fica `text-lg`). Linha real caiu de ~37px para ~33px; 16px de fonte.

**Validação:** typecheck/lint limpos; **99 testes** (o smoke da aba Dados agora exige "PEÇAS"/
"O.S'S" sem contagem — `queryByRole(/PEÇAS \(/)` nulo — e o da célula confere `text-base`);
build autocontido (1.254 kB); Chromium headless: fontes medidas **20px = 20px = 20px**
(DESCRIÇÃO DO REPARO / Novo Contato / Relatório de Envios), abas `["PEÇAS","O.S'S"]` e célula
16px com linha 25px no zoom (33 reais).

<a id="v03000"></a>
## 2026-09-29 — Whats: janelinhas de observação e mensagem no cartão (v0.30.0)

**Pedido:** no Relatório de Envios, criar um **ícone para a observação** e um **ícone para a
mensagem**, entre o status (Agendado/Hoje/…) e o botão de telefone/chassi; clicando, abre uma
**janelinha** com o conteúdo, com **lápis** (editar), **v** (confirmar), **x** (fechar) e
**copiar** — todos bem pequenos.

**Feito (`ContactList.tsx`):**
- Ícones `StickyNote` (observação) e `MessageSquare` (mensagem) na linha 1, **entre o badge de
  situação e o `List` (telefone/chassi)**; ficam coloridos quando o campo tem conteúdo (azul /
  esmeralda) e com moldura azul quando a janelinha está aberta.
- **Janelinha** inline alinhada à direita (`ml-auto w-80`, borda + sombra): modo leitura mostra o
  texto (ou "Sem observação." / "Se vazio, usa o script de revisão…") e um header com os
  botõezinhos `p-1`/ícones `size 12`: **Pencil** → textarea (autoFocus) com **Check** para salvar
  via `onUpdateNote`/`onUpdateMessage`, **Copy** (verde por 2s; na mensagem vazia copia o
  `messageTemplate`) e **X** para fechar. Estado `popup {id, campo}`, `editando`, `rascunho`,
  `copiadoPopup` — uma janelinha por vez, abrir de novo alterna.
- **Saíram** os dois textareas inline de observação/mensagem (o cartão fechado agora tem só a
  linha 1: nome + situação + ícones + data). O `data-neon-box`/overflow do painel não atrapalha
  porque a janelinha é inline (não é dropdown absoluto, que seria cortado pelo `overflow-hidden`).

**Validação:** typecheck/lint limpos; **99 testes** (o smoke do Whats agora confere: sem campos
inline, ícones na linha, janelinha vazia → edita → confirma → copia → fecha, mensagem vazia copia
o script com "revisão", e `internalNote` salvo no localStorage); build autocontido (1.254 kB);
Chromium headless: ordem dos botões = status · observação · mensagem · lista · telefone · excluir ·
data, clipboard com a observação copiada, edição visível e fechamento funcionando.

**Gotchas:**
- Os botões de copiar ficaram com `aria-label` específico (**"Copiar observação"** / **"Copiar
  mensagem"**) porque já existe um "Copiar" no editor de scripts — nomes genéricos quebravam os
  testes `getByRole`.
- A janelinha é **inline** (não `absolute`): o painel do relatório tem `overflow-hidden` e cortaria
  um dropdown nas últimas linhas.

<a id="v02900"></a>
## 2026-09-28 — Flyer "MARCAS", temas removidos, técnico sem negrito e TAB/Enter (v0.29.0)

**Pedidos:** (1) no histórico do Tire Flyer, trocar "N PNEUS" por **"N MARCAS"** (a contagem é a
quantidade de marcas cotadas); (2) **remover os temas Terracota e Executivo Premium**; (3) no
**Monocromático Técnico**, tirar o **negrito do conteúdo digitado nas células**; (4) **TAB/Enter**
na tabela Dados devem levar o **destaque** junto com o foco (hoje o grifado ficava parado e só o
foco andava).

**Feito:**
- **Flyer**: campo renomeado `numPneus` → `numMarcas` (migração ao ler em
  `listarFlyerHistorico`: `numMarcas ?? numPneus ?? 0`); o modal mostra `N marca(s)`.
- **Temas**: `terracota`/`executivo` saíram do type, da lista do `ConfiguracoesTema` e os blocos
  CSS (+ imports `source-serif-4` e `fraunces`); quem tinha um deles salvo cai no **azul**
  (`TEMAS_VALIDOS`) e `claude` legado mapeia para `azul`.
- **Técnico**: `[data-tema='tecnico'] tbody td input[type='text'] { font-weight: 400 }` — só o
  corpo da tabela Dados (cabeçalho continua negrito; saídas não mudam).
- **TAB/Enter**: `moverSelecao` (direita/esquerda com quebra de linha, baixo/cima) + mapa
  `refsCelulas` (`id:linha:coluna` → input): TAB/Shift+Tab e Enter/Shift+Enter levam `setSelecao`
  de célula única **e** `.focus()`; nas bordas da tabela não move. O handler virou
  `aoTeclarCelula(e, tabela, r, c)`.

**Validação:** typecheck/lint limpos; **99 testes** (+2: migração `numPneus→numMarcas`; smoke do
TAB/Enter conferindo foco + `data-selecionada`, quebra de linha e Shift); build caiu de 1.546 kB
para **1.251 kB** (as fontes serifadas embutidas saíram); Chromium headless: menu com os **6
temas**, célula do técnico `font-weight: 400`, TAB/Enter movendo destaque + `activeElement`, e
histórico semeado com `numPneus: 4` exibindo **"4 MARCAS"**.

**Gotchas:**
- Tipo do registro antigo: `Omit<FlyerSalvo,'numMarcas'> & { numMarcas?: number; numPneus?: number }`
  — **não** usar `Partial` (deixa `id`/`criadoEm` opcionais e o TS quebra).
- O destaque e o foco agora são sempre movidos juntos; o `focus:bg-slate-900` continua para
  indicar onde se edita.

<a id="v02800"></a>
## 2026-09-28 — Dados: contador na busca; Whats: cartão compacto com lista (v0.28.0)

**Pedidos:** (1) Dados: mostrar a **quantidade de termos dentro do próprio campo de pesquisa**,
no canto direito antes do X; (2) Whats/Relatório de Envios: **remover o copiar mensagem**,
acrescentar um **ícone de lista**, mover **Agendado + lista + ligar + excluir para cima, ao lado
da data**, abrir **telefone e chassi** (copiáveis) pelo ícone de lista e **tirar telefone/chassi
de baixo da Observação**, deixando o cartão mais baixo; (3) Novo Contato: "Mensagem Especial"
vira só **"Mensagem"**. Pergunta respondida: o backup leva **tudo da aba Dados**
(`dados_tabelas_v1` está em `CHAVES_BACKUP` — sub-abas, tabelas, linhas, larguras e caixinhas).

**Feito:**
- **Dados**: o `<span>` do contador saiu de fora do campo e virou `absolute right-10` (antes do
  X, que fica em `right-3`) dentro do `div.relative` da busca; input com `pr-24`; contador com
  `max-w-[55%] truncate` e `pointer-events-none` (só `1 de 2 · 2 em PEÇAS`/“Nenhum resultado”).
  O span externo que mostrava o resumo foi removido (não duplica).
- **Whats — cartão do relatório** (`ContactList.tsx`): linha 1 ganhou o `span` de ações
  (situação, lista, notificar, excluir, data — data editável como antes); o bloco de baixo
  (telefone/chassi + copiar mensagem) saiu; `copiedId` deu lugar a `copiadoCampo`
  (`id:phone`/`id:chassis`) e ao estado `detalhesId`; o **ícone de lista** (`List`,
  `aria-label="Telefone e chassi"`) abre um painel com **telefone** e **chassi** (ou "Sem
  chassi") em botões que **copiam** com feedback verde de 2s. Cartão fechado = 2 linhas
  (nome/ações + observação/mensagem), bem mais baixo.
- **Whats — rótulos**: "Mensagem Especial" → **"Mensagem"** no formulário
  (`ContactForm.tsx`) e no cartão; o campo continua `customMessage` (dados antigos intactos).
- **Backup**: conferido que `utils/backup.ts` exporta/restaura `dados_tabelas_v1` — o backup
  geral **inclui tudo da aba Dados** (e demais chaves).

**Validação:** typecheck/lint limpos; **97 testes** (o smoke do Whats agora: sem "Mensagem
especial", sem "Copiar mensagem", lista abre e copia telefone/chassi com o clipboard mockado e
fecha de novo); build autocontido (1.546 kB); Chromium headless (1600px): cartões curtos com
ações na linha do nome, painel lista visível, `navigator.clipboard.readText()` devolveu
`51999999999`, e o contador da busca lido direto do campo = `1 de 2 · 2 em PEÇAS`.

**Gotchas:**
- O painel de detalhes usa os MESMOS botões para ver/copiar (sem modal) — mais simples e não
  quebra o tema; o chassi ausente mostra "Sem chassi" em vez de some (evita cartão “vazio”).
- O contador dentro do campo precisa de `pointer-events-none`, senão rouba o clique do X.

<a id="v02700"></a>
## 2026-09-28 — Dados: busca com Enter (N de M) + células na fonte do orçamento (v0.27.0)

**Pedidos:** (1) na busca, **Enter deve pular para a próxima ocorrência**, rolando até ela e
deixando-a evidente, com contador estilo "1 de 2"; (2) o **conteúdo das tabelas** deve ter a
**mesma fonte do conteúdo do campo "2. DADOS DO ORÇAMENTO"** (`text-lg` = 18px) — e as células
devem encolher junto (senão sobra espaço em branco ao redor do texto).

**Feito:**
- **`listarOcorrencias` (puro, `dados/utils/tabelas.ts`)**: lista as células com o termo na
  ordem da tela (títulos da tabela, depois linhas; por sub-aba e tabela) —
  `{ abaId, tabelaId, tipo, linha, coluna }`. `encontrar` passou a contar a partir dela (mesmo
  resultado de antes).
- **Enter/Shift+Enter no campo de busca** (`irParaOcorrencia`): avança/volta com wrap; se a
  ocorrência está em outra sub-aba, **troca a sub-aba**. Contador ao lado da busca:
  `N de M · X em PEÇAS · …`; sem resultado continua "Nenhum resultado". Clicar numa sub-aba
  pula para a 1ª ocorrência dela (quando há busca ativa).
- **Destaque da ocorrência atual**: `data-atual="1"` + `bg-amber-400/80 text-slate-950` com
  `ring` âmbar (bem mais forte que o grifo normal `bg-amber-500/20`); a rolagem antiga
  (`[data-marcado]`) passou a mirar `[data-atual]`.
- **Células compactas**: input das células `text-lg` (`px-3 py-1 pr-9`), cabeçalho `text-lg`
  com `px-3 py-1.5` (era `text-xl`/`px-4 py-2` e `px-4 py-2.5`), botão de copiar célula
  `right-1 p-1`. Medido no headless: fonte da célula = 18px = fonte do textarea do orçamento;
  linha 37px reais (era ~46) — o mesmo `text-lg` nas duas telas porque ambas estão sob o
  `ui-compacta` (zoom .75).

**Validação:** typecheck/lint limpos; **97 testes** (+1 puro de `listarOcorrencias` com ordem e
coordenadas; +1 smoke: digita "freio" → "1 de 2", Enter → "2 de 2" com `[data-atual]` na 2ª
célula, Enter de novo volta e Shift+Enter desfaz); build autocontido (1.546 kB); Chromium
headless: contador `1 de 2 · 2 em PEÇAS` → Enter → `2 de 2` com "FREIO TRASEIRO COMPLETO",
fontes 18px = 18px, linha 28px no zoom (37 reais) e screenshot com o destaque forte na atual.

**Gotchas:**
- O índice é **modular** (`ocorrenciaAtual % length`): editar uma célula durante a busca pode
  encurtar a lista sem quebrar a tela.
- `getByPlaceholderText` não funcionou no playwright-core 1.63 usado no teste visual (cache
  chromium-1243) — usar `locator('input[placeholder*=…]')`.

<a id="v02600"></a>
## 2026-09-28 — Dados: Ctrl+X/Delete no bloco + barra de baixo sob a última coluna (v0.26.0)

**Pedidos:** (1) **Ctrl+X não funcionava** quando havia várias células selecionadas, assim como
**deletar várias células** (Delete/Backspace); (2) o **botão de excluir tabela** deve ficar
sempre **abaixo da última coluna e linha** (não lá na direita do card quando a tabela é estreita).

**Feito:**
- **`limparBloco` (puro, `dados/utils/tabelas.ts`)**: apaga o conteúdo de um retângulo de células
  existentes; aceita coordenadas invertidas (como vêm da seleção), **não** mexe nos títulos, nas
  caixinhas nem fora do bloco, e ignora retângulos fora dos limites.
- **`aoTeclarCelula` (DadosApp)**: além do Ctrl+C, agora trata **Ctrl+X** (escreve no clipboard o
  mesmo texto do Ctrl+C e chama `limparBloco`) e **Delete/Backspace** (limpa o bloco). Com **uma
  célula só** nada é interceptado — Ctrl+C/X e Backspace/Delete continuam nativos para editar o
  texto dentro da célula. O texto do bloco saiu para o helper `textoDoBloco` (TAB entre colunas,
  Enter entre linhas).
- **Barra de baixo**: saiu de baixo do card e entrou **dentro do `overflow-x-auto`**, com
  `style={{ width: larguraTotal }}` (mesma largura da `<table>`, `border-x border-b`): o **+**
  fica sob a 1ª coluna e a **lixeira sob a última coluna**, logo abaixo da última linha; quando a
  tabela é mais larga que o card, a barra **rola junto** com ela.

**Validação:** `typecheck` + `lint` limpos (só warnings antigos); **95 testes** (+1 puro do
`limparBloco`; o smoke da seleção agora cobre Delete e Ctrl+X e garante que célula única segue
editável, e o smoke da barra confere que a largura da barra = largura da tabela); build
`dist/index.html` autocontido (1.545 kB); conferido no **Chromium headless** (Playwright por CDP
com o chromium-1243 do cache): tabela 452 / barra 451 px (1px de borda colapsada), `barTop ===
tableBottom`, lixeira **dentro** do intervalo da última coluna, e arrastar 2×2 + Delete /
2 células + Ctrl+X apagam exatamente o bloco.

**Gotchas:**
- O input é sempre "edição": por isso os atalhos só valem para **bloco com mais de uma célula** —
  senão o usuário não conseguiria apagar/cortar parte do texto de uma célula.
- `navigator.clipboard.writeText` no headless pode rejeitar (sem permissão) — o recorte **continua
  limpando** as células (a rejeição não é awaitada, igual ao Ctrl+C existente).
- A barra com `width: larguraTotal` pode ficar ~1px menor que a `<table>` no modelo de bordas
  colapsadas — imperceptível (medido: 451 vs 452).

<a id="v02501"></a>
## 2026-09-28 — Dados: excluir tabela na barra de baixo + dica removida (v0.25.1)

**Pedidos:** (1) remover a frase "Arraste sobre as células para selecionar · Ctrl+C copia · cole
uma planilha que o TAB distribui"; (2) tirar o **excluir tabela** do cabeçalho e colocá-lo na
**mesma barra do adicionar linha, no lado oposto** (à direita).

**Feito:** a barra inferior virou `flex items-center justify-between` com o **+** (adicionar
linha) à esquerda e a **lixeira** (excluir tabela) à direita — o botão continua com
`aria-label`/`title` "Excluir tabela" e `tabIndex={-1}`. O `<th>` de opções ficou só com
**adicionar coluna +** e **ordenar**. O `span` da dica foi removido.

**Validação:** typecheck limpo; **94 testes** (o smoke do excluir tabela agora confere que ele
**não** está no `thead` e que divide a barra com o adicionar linha); build ok; screenshot do
`dist` confirma **+** à esquerda e lixeira à direita, sem a frase.

<a id="v02500"></a>
## 2026-09-28 — Dados: adicionar coluna no cabeçalho + espaçamento das ações da linha (v0.25.0)

**Pedidos:** (1) botão para **adicionar coluna** ao lado do ordenar e do excluir tabela;
(2) **distribuir melhor** os botões da linha (caixinha, copiar e excluir) — o excluir parecia mais
afastado do copiar do que a caixinha.

**Feito:**
- `adicionarColuna` (puro, em `dados/utils/tabelas.ts`): acrescenta **título "Coluna N" +
  largura padrão + célula vazia** em cada linha; respeita `MAX_COLUNAS` (12). Botão **`+`** no
  `<th>` de opções (mesmo estilo dos outros), escondido quando a tabela já tem 12 colunas.
- **Espaçamento das ações:** o copiar e o excluir agora são **quadradinhos `w-6 h-6`** com
  `gap-1.5` (e o excluir ganhou o mesmo `hover:bg-slate-800` do copiar) — os três ficam com o
  mesmo tamanho e mesmo vão. A largura da coluna de ações virou **92px fixos** (antes 92/64),
  que comporta os 3 botões do cabeçalho (86px) e as ações da linha (76px com caixinha).

**Validação:** typecheck limpo; **94 testes** (+1 puro de `adicionarColuna` incluindo o limite;
+1 smoke clicando no "+" e conferindo 2→3 colunas em `thead`/`tbody`); build ok; screenshot do
`dist` mostra os 3 botões no cabeçalho (+, ordenar, excluir), a coluna nova criada e as ações da
linha alinhadas.

**Gotchas:**
- `larguraAcoes` fixo em 92 simplifica o cálculo (as tabelas antigas não guardam essa largura;
  só as `larguras[]` das colunas de dados são persistidas).
- Os botões novos também levam `tabIndex={-1}` (TAB continua indo de célula em célula).

<a id="v02401"></a>
## 2026-09-28 — Ajustes de texto nos flyers (v0.24.1)

**Pedidos do usuário:**
1. **Tabela de ofertas** e **Amarelo Encarte**: o título da coluna já diz "EM ATÉ 10X", então a
   célula não deve repetir "10x de R$ …" — deve mostrar **só o valor**, como a coluna do à vista.
2. **Etiqueta de preço**: na plaquinha azul-escura, o "10x" deve ficar **na mesma linha do
   "OU EM ATÉ"** (senão parece "10x de um valor que é unidade").

**Feito:**
- `FlyerTabela.tsx` e `FlyerEncarte.tsx`: célula do 10x agora imprime só
  `formatarPreco(tire.priceInstallment)`.
- `FlyerEtiqueta.tsx`: plaquinha ficou com a 1ª linha **"ou em até 10x"** e a 2ª com o valor.

**Validação:** typecheck limpo; 92 testes passando; build ok; screenshots do `dist` conferidos nos
3 layouts (tabela, etiqueta e encarte) — as alturas caíram um pouco porque o texto encurtou
(tabela 897→852, encarte 953→928).

<a id="v02400"></a>
## 2026-09-28 — Dados: ordenar por coluna + ajustes na seleção (v0.24.0)

**Pedidos:** (1) um botão **ao lado do excluir tabela** para **ordenar uma coluna** (ex.: ordem
alfabética); (2) **bug**: ao arrastar a seleção, o destaque começava da **2ª coluna em diante** (a
1ª só aparecia no que era copiado); (3) ao **clicar numa célula já selecionada**, deixar só ela
marcada (**desmarcar as demais**).

**Feito:**
- **Ordenar** (`ordenarPorColuna` em `dados/utils/tabelas.ts`): `Intl.Collator('pt-BR',
  { numeric: true, sensitivity: 'base' })` — compara "8 UN" < "10 UN" (numérico), ignora
  acentos/caixa e joga vazios para o fim; reordena `linhas` e `marcados` **juntos**; direção
  `asc`/`desc`.
- **UI** (`dados/components/OrdenarTabela.tsx`): botão `ArrowUpDown` no `<th>` de opções (ao lado
  da lixeira; a lixeira virou `p-1.5` para caberem os dois) que abre a janelinha **"Ordenar por
  coluna"** com **↑AZ / ↓AZ** por coluna. Como o `.overflow-x-auto` da tabela **cliparia** um
  dropdown, o painel é **fixo e centrado**, renderizado **fora do `ui-compacta`** (mesmo padrão do
  toast do Desfazer — o zoom 75% deformaria um `position: fixed` dentro). Fecha no X, no overlay
  e no Esc.
- **Bug do destaque:** o `<td>` ficava com `bg-blue-600/30`, mas o input focado tem
  `focus:bg-slate-900` opaco por cima → a célula âncora (a focada) parecia não selecionada.
  Passei o destaque para **o próprio input**: quando `selecionada`, ele usa
  `bg-blue-600/35 ring-2 ring-inset ring-blue-500` (e não aplica o `focus:bg-slate-900`).
- **Clique desmarca as demais:** `iniciarSelecao` agora sempre faz seleção de **uma célula**
  (antes, clicar dentro do bloco mantinha o bloco); Shift+clique continua estendendo. Para copiar
  o bloco: arrastar e logo Ctrl+C (sem clicar de novo).

**Validação:** typecheck limpo; **92 testes** (+1 puro de `ordenarPorColuna` com numérico/vazio/
caixinha acompanhando; +1 smoke abrindo a janelinha e conferindo A–Z/Z–A; o smoke de seleção
ganhou o "clicar numa desmarca as demais"); build ok; no Chromium: arrastar marcou **3 células
com a 1ª destacada** (fundo computado azul 35%), clicar numa deixou **1**, e ordenar a coluna 1
deu **ARROZ, MORANGO, ZEBRA**.

**Gotchas:**
- Painel de ordenação dentro do `overflow-x-auto` **não funciona** (clip): fixo + fora do
  `ui-compacta` resolve sem portal.
- O destaque tem de ficar no **input**, não no `<td>`: o input preenche a célula e cobre o fundo
  do `<td>` quando focado (era a causa do "bug" relatado).

<a id="v02300"></a>
## 2026-09-28 — Dados: selecionar várias células (arrastar/Ctrl+C) e colar de planilha (v0.23.0)

**Pedido:** não dava para **selecionar várias células** para copiar; e ao **colar de uma planilha
do Notion** (`CARE042501\tVIA TANQUE FLEX\tTUNAP 939\tR$ 199,89\t R$ 5,00`) tudo caía numa
célula só — cada item deveria ir para uma célula.

**Feito:**
- **Colar bloco:** novo **`colarBloco`** em `dados/utils/tabelas.ts` (puro): recebe a matriz,
  começa na célula do paste, **cria linhas** quando o bloco passa do fim (com `marcados: false`),
  escreve o que couber nas colunas existentes e **apara** cada valor. No `DadosApp`, o `onPaste`
  só intercepta quando o texto tem **TAB/CR/LF** (senão deixa o paste normal, ex.: valor único).
- **Seleção de bloco:** estado `selecao { tabelaId, r1,c1,r2,c2 }` + `arrastandoSelecao` (ref):
  `onMouseDown` na célula ancora (Shift+clique estende; clicar **dentro** da seleção **mantém** o
  bloco — sem isso, focar a célula para copiar zerava a seleção), `onMouseEnter` no `<td>` estende
  enquanto arrasta, `mouseup` na janela encerra. Destaque `bg-blue-600/30 ring-2 ring-inset` +
  `data-selecionada` (testes). **Ctrl+C** com +1 célula copia `linhas.slice(...).map(join('\t')).join('\n')`
  (uma célula só continua sendo o copiar normal do navegador); **Esc** limpa.
- **Dica** embaixo da tabela: "Arraste sobre as células para selecionar · Ctrl+C copia · cole uma
  planilha que o TAB distribui".

**Validação:** typecheck limpo; **90 testes** (+1 puro de `colarBloco` cobrindo criação de linha,
coluna a mais ignorada e paste no meio; +1 smoke com o texto real do Notion, arrastar 3 células e
Ctrl+C); build ok; no Chromium (Ctrl+V de verdade via clipboard): a linha colou em **5 células**,
o arrastar marcou **3 células** e o Ctrl+C devolveu `"CARE042501\tVIA TANQUE FLEX\tTUNAP 939"`.

**Gotchas:**
- `mouseenter` não borbulha; o React trata via delegação e o `fireEvent.mouseEnter` do Testing
  Library funciona com `onMouseEnter` (usado no teste).
- `document.getSelection()?.removeAllRanges()` durante o arrastar evita a seleção azul de texto
  atravessando os inputs.
- A seleção é por tabela (`tabelaId`); em outra tabela nada fica marcado.

<a id="v02201"></a>
## 2026-09-28 — Botões "Limpar" com borracha (v0.22.1)

**Pedido:** trocar a **lixeira** pelo **ícone de borracha** nos cards **DESCRIÇÃO DO REPARO**,
**DADOS DO ORÇAMENTO** e **DADOS DA TABELA** (Tire Flyer).

**Feito:** como os três (e também o **AJUSTES MANUAIS**, que usa o mesmo botão) vêm do
`components/ClearButton.tsx`, bastou trocar `Trash2` → **`Eraser`** lá dentro — os quatro
botões "Limpar" ficam iguais, no mesmo padrão já adotado na v0.19.2 para os limpadores de
campo. `aria-label`/`title` não mudaram (testes e Playwright seguem iguais).

**Validação:** typecheck limpo; 88 testes passando; build ok; no Chromium, os 4 botões
(Limpar ×3 + Limpar Texto do Tire Flyer) renderizam o `path` do `Eraser`.

<a id="v02200"></a>
## 2026-09-28 — Aba Dados: ações por linha/coluna + excluir tabela no cabeçalho + TAB (v0.22.0)

**Pedido (4 itens):** (1) excluir linha deve pedir **"tem certeza?"**; (2) botão do lado da
caixinha/excluir para **copiar a linha toda** de uma vez; (3) o **excluir tabela** deve subir
para a **célula do cabeçalho da coluna de opções** (como se fosse o título dela), sumindo com a
barra que existia só para ele; (4) por fim, uma opção para **excluir coluna**. Depois: (5) com
**TAB** dentro da célula o foco ia para o **botão copiar** da célula — deve ir para a **célula ao
lado**.

**Feito (`src/dados/`):**
- **Excluir linha** (`excluirLinha` no `DadosApp`): `window.confirm('Tem certeza que deseja
  excluir esta linha?')` antes de `removerLinha`.
- **Copiar linha** (`copiarLinha`): junta as células com **TAB** (`linha.join('\t').trim()`) e usa
  o mesmo feedback verde (✓) do copiar célula; botão na célula de ações, entre a caixinha e o X.
- **Excluir tabela** saiu da barra superior (a `div` inteira foi removida) e virou o conteúdo do
  `<th>` da coluna de opções (`thead button[aria-label="Excluir tabela"]`).
- **Excluir coluna** (novo `removerColuna` em `utils/tabelas.ts`): remove título, largura e a
  célula correspondente em cada linha; **nunca deixa 0 colunas** (guarda `colunas <= 1`); botão
  X no hover do `<th>` (só aparece com >1 coluna) com `window.confirm` antes.
- **TAB célula → célula:** todos os botões-ícone de ação (copiar célula, excluir coluna, copiar
  linha, excluir linha e excluir tabela) receberam **`tabIndex={-1}`** — o TAB agora segue o fluxo
  natural dos inputs (cabeçalho → linhas). A caixinha continua tabulável.
- Largura da coluna de ações subiu de 88/44 para **92 (com caixinhas) / 64 (sem)** para caber o
  terceiro botão.

**Validação:** typecheck limpo; **88 testes** (+1 puro de `removerColuna`; o smoke cobre
TAB fora da ordem (`tabIndex -1`), copiar linha com TAB, confirmação de linha/coluna e o botão
de excluir tabela no `thead`); build ok; no Chromium, TAB na 1ª célula foca a 2ª célula
(`INPUT` com o valor ao lado), copiar linha devolve `"PNEU A\tR$ 100"`, excluir coluna pede
confirmação e remove (2→1 colunas), e o diário de diálogos registrou só
`"Tem certeza que deseja excluir esta coluna?"`.

**Gotchas:**
- Os botões com `opacity-0 group-hover:opacity-100` **continuam clicáveis mesmo invisíveis** —
  por isso o `<th>` ganhou `pr-10` no input de título (o X de excluir coluna não cobre o texto).
- `removerColuna` devolve a mesma tabela quando `colunas <= 1` (referência igual): o `setDados`
  não muda nada, evitando estado inconsistente com o botão escondido.
- Nos testes jsdom, `navigator.clipboard` não existe: o teste define
  `Object.defineProperty(navigator, 'clipboard', ...)` antes de clicar em copiar.

<a id="v02100"></a>
## 2026-09-27 — Tire Flyer: +3 layouts coloridos (laranja, racing, encarte) (v0.21.0)

**Pedido:** o usuário aprovou 3 ideias da galeria de cores nova
(`ideias/tire-flyer-cores.md`) para entrarem nas opções que já existiam (clássico, tabela e
etiqueta): **01 Laranja Queima-Estoque**, **02 Vermelho Racing** e **09 Amarelo Encarte**.

**Feito:**
- `layoutFlyer.ts`: `LayoutFlyer` agora é `atual | tabela | etiqueta | laranja | racing |
  encarte` (a validação de valor salvo continua: desconhecido cai em `atual`).
- **Layouts coloridos são flyers completos** (`FlyerLaranja.tsx`, `FlyerRacing.tsx`,
  `FlyerEncarte.tsx`): cada um traz **cabeçalho, corpo e rodapé próprios** (paleta fixa em
  valores hexadecimais/arbitrários — não usam as variáveis de tema, então o tema não vaza e o
  PNG sai sempre igual). O `Flyer.tsx` virou dispatcher: `LAYOUTS_COLORIDOS` decide entre o
  corpo colorido (com `data.tires.length > 0`) e o fluxo clássico (Header/Footer compartilhados
  + `FlyerAtual`/`FlyerTabela`/`FlyerEtiqueta`).
- `SeletorLayoutFlyer.tsx`: 6 opções com ícones `Flame`/`Flag`/`Newspaper` (+ lista com
  `max-h-[52vh] overflow-y-auto`, pois agora não cabe tudo sem rolar).
- Port fiel dos mockups: laranja com dois quadros (10x branco/borda e à vista laranja cheio);
  racing com listra quadriculada (`repeating-linear-gradient` inline), faixa vermelha do à vista
  e faixa preta do 10x; encarte com listra hazard, tabela de borda preta, carimbos de estoque e
  chamada "Consulte disponibilidade".

**Validação:** typecheck limpo; **86 testes** (+1 de leitura dos 3 layouts novos; o smoke agora
percorre as 6 opções); build single-file ok; no Chromium as 3 saídas batem com os mockups
aprovados e o clássico segue **pixel-idêntico** (0 diferenças, 1500×3632).

**Gotchas:**
- Os coloridos **não podem usar as variáveis `--tema-*`** (nem classes que o `@theme inline`
  remapeia, tipo `bg-emerald-600`): como eles trocam `--acc`/`--hdr` etc. por conta própria,
  o jeito seguro foi hex literal (`bg-[#ea580c]`, `text-[#b91c1c]`…). O reset de
  `[data-saida='flyer']` continua valendo para o que sobrou de slate/emerald.
- O smoke do jsdom não renderiza gradiente/quebra de linha, então a checagem visual desses 3
  depende do Playwright (feito) — o teste de tela checa `data-layout` + persistência.

<a id="v02000"></a>
## 2026-09-27 — Tire Flyer: seletor de layout de saída (clássico + tabela + etiqueta) (v0.20.0)

**Pedido:** dos 10 mockups publicados em `ideias/tire-flyer-valores.md`, o usuário escolheu as
ideias **4 (Tabela de ofertas)** e **7 (Etiqueta de preço)** — mas **sem substituir o layout
atual**: um **ícone** troca o layout de saída entre **Clássico (atual) + os dois novos**.

**Feito:**
- `tire/utils/layoutFlyer.ts` (`flyer_layout_v1`): `LayoutFlyer = 'atual' | 'tabela' | 'etiqueta'`;
  sem nada salvo (ou valor inválido) cai em `atual` — o comportamento de sempre é o padrão.
  Entrou no `CHAVES_BACKUP`.
- `Flyer.tsx` virou dispatcher: header/footer extraídos (`Header`/`Footer`), `data-layout` no nó
  de saída (é o que os testes usam) e o clássico isolado em `FlyerAtual` **sem tocar em nenhuma
  classe**.
- `FlyerTabela.tsx` (ideia 4: `Pneu · Em até 10x · À vista · Estoque`, zebrada — o layout mais
  compacto) e `FlyerEtiqueta.tsx` (ideia 7: etiqueta com furo, à vista em destaque e plaquinha
  escura do 10x). O `getBrandStyle` saiu do `Flyer.tsx` para `tire/utils/marcas.ts`
  (compartilhado pelos 3 layouts, evita import circular).
- `SeletorLayoutFlyer.tsx`: botão **ícone-only** (`LayoutTemplate`, `aria-label="Layout do
  flyer"`) com menu no padrão do `ConfiguracoesTema` (abre para cima, fecha clicando fora/Esc,
  opções com nome + descrição). Fica **ao lado do download** (linha `flex`, o download virou
  `flex-1`, mesma altura). A escolha é salva no navegador e vale para o PNG exportado.

**Validação:** typecheck limpo; **85 testes** (+3 de `layoutFlyer` em jsdom, +1 smoke trocando
os 3 layouts e conferindo a persistência); build single-file ok; no Chromium: troca os 3
layouts, persiste após reload e o clássico continua **pixel-idêntico** (diff de **0 pixels**,
1500×3632, contra a captura da v0.19.2).

**Gotchas:**
- Neste headless Linux, o `font-sans` do flyer caiu no fallback e o **Noto Color Emoji** (instalado
  no dia) "rouba" os dígitos: saem espaçados, como se fosse fonte monoespaçada larga. É só do
  fontconfig da VPS — para validar visualmente, injetar `Inter` no nó do flyer (mesma substituição
  da captura de referência); no Chrome/Windows a stack resolve em Segoe UI e não acontece.
- O menu do seletor abre **para cima** (`bottom-full`) de propósito: o botão fica embaixo do
  preview, que pode ser mais alto que a viewport.

<a id="v01902"></a>
## 2026-09-27 — Ícone Borracha nos "limpar" + Desfazer na exclusão de sub-aba (v0.19.2)

Escolhas do usuário (após a galeria de ícones):
- **Ícone "limpar campo" = Borracha (`Eraser`)** no lugar da vassoura (`Broom`). Aplicado em:
  Total Revisão e Peças na Revisão (`OrcamentosApp`), **novo botão** em PLACA/NOME/CONTATO
  (`OrcamentosApp`) e **novo botão** no **Contato do Tire Flyer** (`TireFlyerApp`) — todos com o
  mesmo padrão (botão absoluto à direita do input, `pr-10`, `text-slate-600 hover:text-red-400`).
- **Desfazer na exclusão de sub-aba (Dados):** troquei o `window.confirm` por **exclusão imediata
  + toast "Desfazer"** (~6s), no padrão dos outros apps VinyApps (Taskix: sem diálogo, com undo).
  `excluirAba` captura `{aba, idx}` e `removerAba`; `restaurarAba` reinsere na posição original
  (`abas.slice(0,idx)+aba+slice(idx)`). Toast renderizado **fora do `ui-compacta`** (fragmento no
  return) p/ o `zoom:0.75` não encolher/reposicionar o `position:fixed`. Timer limpo no unmount.

<a id="v01901"></a>
## 2026-09-27 — Ajustes Grafite: negrito nos títulos + botão "+" (v0.19.1)

Feedback do usuário sobre o tema Grafite:
- **Tabela (aba Dados):** estava "célula em negrito, título não" (estranho). Invertido SÓ no
  grafite: `[data-tema='grafite'] thead th input { font-weight:700 }` (títulos das colunas em
  **negrito**, caixa normal) + `tbody td input { font-weight:400 }` (células em peso normal).
- **Botão "Adicionar linha"** virou só um **"+"** (ícone, `w-9 h-9`, `aria-label`), sem o texto.
- **Item 3 (dúvida do usuário):** excluir sub-aba em Dados **tem confirmação** (`window.confirm`
  em `excluirAba`) mas **NÃO tem desfazer** (exclusão direta). Oferecido adicionar undo se quiser.
- **Item 2 (ícone de vassoura):** o usuário não gostou do `Broom` (Total Revisão/Peças na Revisão)
  e quer ver opções + aplicar um ícone de limpar em PLACA/NOME/CONTATO e no Contato do Tire Flyer.
  Entregue como **galeria-Artifact de opções de ícone** ([[feedback-ideias-layout-link-imagens]]);
  aplicar após a escolha.

<a id="v01900"></a>
## 2026-09-27 — 8º tema "Grafite" (estilo das tabelas do Claude.ai) (v0.19.0)

**Pedido:** copiar o estilo de tabela do Claude.ai (print que o usuário mandou: dashboard
CSV→tabela) para um NOVO tema — "principalmente nas tabelas": quase-preto, **barra de título/
cabeçalho mais claro**, linhas de grade sutis, fonte limpa, texto claro.

**Feito:**
- Novo tema **`grafite`** (8º) — `tema.ts` (type + lista válida), `ConfiguracoesTema.tsx`
  (opção + amostra), bloco `[data-tema='grafite']` no `index.css` com a paleta amostrada do
  print: fundo `#0c0c0c`, painel/cabeçalho `#161616` (mais claro), bordas `#242424` (grade
  sutil), texto `#ecece8`/`#f7f5f6`, muted `#8c8c88`, acento **azul suave `#4c7ef3`** (a
  referência é grayscale, mas os botões precisam de contraste com texto branco).
- **Fonte `Plus Jakarta Sans`** (nova, `@fontsource`, latin 400/500/700) — a mais próxima do
  Google-Sans do print (comparada headless contra Manrope/Figtree antes de escolher).
- **Tabela (aba Dados) igual ao Claude:** as células já usavam `border-slate-800`
  (`--tema-borda-forte`) → grade sutil automática; adicionei regras SÓ do grafite:
  `thead th { background: var(--tema-painel) }` (cabeçalho mais claro) e
  `thead th input { color: muted; font-weight:500; text-transform:none }` (cabeçalho **cinza,
  peso normal, caixa normal** — a marca do estilo Claude, vs. o branco/bold/maiúsculo dos
  outros temas).
- Estrutural chapado (sem neon/sombra) como os demais temas novos.

**Validação:** typecheck limpo; **81 testes** (o smoke de troca de tema cobre `grafite`);
**preview headless** do `dist` com uma tabela semeada (Dimensão | Valores) no `localStorage`
→ bateu com o print (cabeçalho claro, grade sutil, cabeçalho cinza sentence-case).

**Gotchas:**
- Regra base `textarea,input,select { font-family: var(--tema-fonte-conteudo) }` já aplica a
  fonte do tema nos campos comuns E preserva o **mono** dos dados (`.font-mono-data`, spec maior).
  ⚠️ NÃO adicionar `[data-tema='x'] textarea` (spec (0,1,1) > `.font-mono-data` (0,1,0)) senão os
  dados colados perdem o alinhamento mono (foi o que quase fiz e removi).
- **O tema NÃO vaza para as saídas** segue valendo — o PNG do cliente (`#printable-quote`) e o
  flyer resetam os tokens; este tema muda só a INTERFACE (a tabela estilizada é a da aba Dados).

<a id="v01801"></a>
## 2026-09-27 — Busca do histórico também por item (v0.18.1)

**Pedido:** na lupa do histórico, além de data/placa, poder procurar pelo **item** — ex.:
buscar "freio" e achar todos os orçamentos com pastilhas de freio (útil na aba **Não
Realizados**, para saber quem já recusou/tem aquele serviço).

**Feito:**
- **`utils/historico.ts`:** `filtrarHistorico` agora também testa `r.descReparo` (era só placa
  + `criadoEm`) — mesma normalização sem acentos/separadores (`normalizarBusca`), então
  "pastilhas"/"PASTILHAS" e "retifica"/"retífica" funcionam.
- **`destacarTermo`** (novo, puro): divide o texto em `[antes, termo, depois]` para grifar a
  parte encontrada. Comparação com `normalize('NFD').toLowerCase()` nos **dois** lados — o NFD
  **preserva o comprimento**, então os índices do texto original batem (extrair por índice
  funciona, sem regex/split problemático).
- **`HistoryModal.tsx`:** o cartão grifa o termo na descrição (`<mark>` âmbar) e o placeholder
  virou "Pesquisar por data, placa ou item… (ex.: 24/09, ABC1D23, freio)". Os testes que
  procuravam o placeholder antigo foram atualizados.
- **Testes:** 81 passando — novo teste puro em `historico.test.ts` (acha por "freio"/"FREIO",
  não acha termo inexistente) e smoke com fixture de pastilhas conferindo contador + `<mark>`.

**Gotchas / decisões:**
- O grifo usa comparação NFD (índices alinhados com o original); o **filtro** normaliza mais
  forte (remove separadores), então uma busca com hífen ("abc-1d23") filtra mas pode não
  grifar — comportamento aceitável (grifo é dica visual).
- Validação no Chromium (`valida_busca_item.mjs`, no dir de repro): busca "freio" → "1 de 2"
  com `<mark>FREIO</mark>`; "palhetas" → "1 de 2" com `PALHETAS` grifado.

<a id="v01800"></a>
## 2026-09-26 — 5 temas novos + renomear os 2 antigos (v0.18.0)

**Pedido:** integrar 5 temas da galeria de mockups (Claro Papel, Executivo Premium, Verde
WhatsApp, Monocromático Técnico, Suave Arredondado) ao seletor de Configurações, ao lado dos
dois atuais — que passam a se chamar **Azul** (era "Original") e **Terracota** (era "Claude").

**Feito:**
- **`utils/tema.ts`:** o type `Tema` virou união de 7 (`azul`, `terracota`, `papel`,
  `executivo`, `whatsapp`, `tecnico`, `suave`). `lerTemaSalvo` agora **migra** os nomes antigos
  (`original→azul`, `claude→terracota`) e valida contra a lista — quem já tinha um tema salvo
  não perde nada.
- **`index.css`:** renomeei todos os `[data-tema='claude']` → `[data-tema='terracota']` e
  acrescentei **5 blocos de paleta** novos (os mesmos ~26 tokens `--tema-*` de sempre), mais
  regras estruturais: interface chapada (sem brilho neon / sem sombra de botão) nos 5 temas
  novos; Executivo com títulos serifados em caixa normal (como o Terracota); Suave com cantos
  1,5rem e Técnico com 0,375rem. Regra base nova `textarea,input,select { font-family:
  var(--tema-fonte-conteudo) }` — os campos de dados **mono continuam mono** porque
  `.font-mono-data` tem especificidade maior; as saídas resetam a fonte (PNG do cliente igual).
- **Fontes:** 5 famílias novas via `@fontsource` (space-grotesk, fraunces, manrope, poppins,
  chivo), pesos 400–700 — **embutidas no build** (regra de offline mantida). O `dist` cresceu de
  ~0,68 MB para ~1,4 MB por causa disso (aceitável p/ uso local).
- **`ConfiguracoesTema.tsx`:** 7 opções com **mini-amostra de cor** (quadradinho do fundo +
  ponto do acento) e lista com **rolagem** (`max-h-[46vh] overflow-y-auto`), já que agora são 7.
- **Contraste no tema claro (Papel):** único ponto que quebrava era o textarea "mensagem
  especial" (Whats) com `text-emerald-100` (verde claríssimo, some no branco) — não passava
  pelos tokens. Troquei por `text-emerald-600`, que É remapeado p/ `--tema-sucesso` e fica
  legível em todos os temas.

**Gotchas / decisões:**
- **`text-emerald-100` não é remapeado** pelo `@theme inline` (só 600/500/400/900 são). Literais
  fora da lista não seguem o tema — cuidado ao introduzir modo claro.
- **Validação por screenshot headless** do `dist` (sem Playwright): script injeta
  `document.documentElement.dataset.tema` num `setInterval` + clica a aba, e renderiza com
  `chrome-headless-shell --virtual-time-budget`. Conferido: os 5 temas nas abas Orçamentos/Whats
  + Papel também no Tire Flyer. Sem branco-no-branco nem placeholder ilegível.
- **O tema NÃO vaza para as saídas** segue valendo (o reset de `#printable-quote` e
  `[data-saida='flyer']` já cobre todos os tokens + as fontes).
- Testes: **79** (o smoke de tema foi atualizado p/ os nomes novos + teste de migração).

---

<a id="v01700"></a>
## 2026-09-24 — Excluir cada sub-aba, caixinhas por linha e renomear abas/títulos (v0.17.0)

**Pedidos:** excluir **uma** sub-aba por vez (o botão antigo parecia apagar tudo); caixinha de
seleção que **risca a linha** (tabelas com e sem — "até poderia ser sempre"); poder **renomear
sub-abas**; e **renomear também as abas/títulos principais** (ORÇAMENTOS, TIRE FLYER, PAINEL
WHATSAPP etc.).

**Feito:**
- **Excluir sub-aba:** agora cada sub-aba tem o seu próprio **X** (ao lado do nome) — apaga
  exatamente aquela (com `confirm`); o botão único de lixeira foi removido. `removerAba` nunca
  deixa a lista vazia.
- **Caixinhas de seleção:** opção **"Caixinhas"** na criação da tabela (`comCaixas`, padrão
  ligado) e `marcados: boolean[]` por linha; ao marcar, a **linha fica riscada** (cinza
  `line-through`). A caixinha fica **no fim da linha**, junto do X de excluir. Registros antigos
  assumem `comCaixas: true`.
- **Renomear sub-abas:** **duplo clique** no nome abre um campo (Enter confirma, Esc cancela) —
  `renomearAba()` em maiúsculas.
- **Renomear abas e títulos:** novo `utils/rotulos.ts` (`rotulos_v1`) +
  `RotulosProvider/useRotulos` + `<TituloEditavel>` (duplo clique no título, com o mesmo visual:
  tudo azul, duas cores ou simples). O shell usa os rótulos nos botões das abas; os títulos
  internos das 4 telas são editáveis. Entrou no **backup geral**.
- Testes: **78** (caixinhas com/sem/riscar/legado, renomear sub-aba, exclusão por aba).
  Validado no Chromium: renomear aba do topo, sub-aba, título interno; marcar linha risca; e
  excluir apenas a sub-aba escolhida (as outras ficam).

<a id="v01601"></a>
## 2026-09-24 — Dados: proporção fonte/célula, excluir sub-aba e header ajustado (v0.16.1)

**Pedidos:** o aumento da v0.16.0 foi só de fonte — o usuário queria a **relação fonte/altura**
(a letra preenchendo a célula/botão, sem tanto espaço acima e abaixo); e poder **excluir
sub-abas**.

**Feito:**
- **Células:** corpo `text-lg py-3` → **`text-xl py-2`** (a fonte passou a ocupar ~59% da altura
  da célula, medido no Chromium) e títulos `text-base py-3` → `text-lg py-2.5`.
- **Botões:** sub-abas `text-base py-2.5`; "Criar tabela"/"Adicionar linha" `text-sm px-5 py-2.5`;
  abas do topo `text-sm px-5 py-2.5` (com `whitespace-nowrap`). O header voltou a caber
  (container 1050px físicos, sem sobrepor a marca em 1366/1600/1920 — medido).
- **Excluir sub-aba:** botão de lixeira ao lado do "+" apaga a sub-aba aberta (com `confirm`),
  selecionando a primeira restante. `removerAba()` nunca deixa a lista vazia (se apagar todas,
  volta PEÇAS/O.S's) e o loader deixou de "ressuscitar" abas apagadas.
- Testes: **76** (novo caso de `removerAba` + exclusão no smoke com `confirm` mockado).

<a id="v01600"></a>
## 2026-09-24 — Dados: sub-abas dinâmicas, copiar célula, largura de coluna e fontes maiores (v0.16.0)

**Pedidos (em sequência):** tirar o texto "Tabela 1 · O.S's / data · colunas · linhas"; aumentar
a letra dentro das células; **ajustar a largura de cada coluna**; aumentar as letras das abas e
sub-abas; **criar mais sub-abas** por um botão ao lado das existentes; e um **botão de copiar**
dentro de cada célula.

**Feito:**
- Removido o cabeçalho com texto de cada tabela (ficou só o botão de excluir, à direita).
- Células: `text-sm` → **`text-lg`** (corpo) e **`text-base`** (títulos), `px-3 py-2` →
  `px-4 py-3`, coluna mínima 150 → **170px**.
- **Largura por coluna**: `larguras: number[]` na tabela (padrão 170, limites 80–600),
  `<colgroup>` + `table-layout: fixed` e uma **alça de arrastar** na borda direita de cada
  cabeçalho (`data-redimensionar`, delta do mouse dividido pelo zoom 0.75).
- **Abas e sub-abas maiores**: shell `text-xs px-6 py-3` → `text-sm px-7 py-3.5` (+
  `whitespace-nowrap` para não quebrar linha); sub-abas `text-xs` → `text-sm px-6 py-3`.
- **Sub-abas dinâmicas**: modelo mudou para `{ abas: [{ id, rotulo, tabelas }] }` (PEÇAS e O.S's
  fixas + criadas), com **migração automática** do formato antigo `{ pecas, os }`; botão **“+”**
  ao lado das sub-abas abre um campo de nome e cria a nova aba. A busca e o contador passaram a
  considerar todas as abas (ex.: `2 em PREVENTIVA`).
- **Copiar célula**: botãozinho (aparece no hover/foco) dentro de cada célula com conteúdo,
  com ✓ por 2s — copia só o valor daquela célula.
- Testes: **75** (novos: larguras, sub-abas, migração, copiar célula); validado no Chromium
  (arrastar a coluna 170→330 e persistir, criar sub-aba, copiar "FILTRO DE OLEO", busca
  trocando de aba). O backup das Configurações inclui `dados_tabelas_v1` (todas as sub-abas).

<a id="v01500"></a>
## 2026-09-24 — Nova aba "DADOS" (tabelas de Peças e O.S's) (v0.15.0)

**Pedido:** uma aba **DADOS** com sub-abas **PEÇAS** e **O.S's**; botão **Criar tabela** no alto
com escolha do **número de colunas**; **adicionar linhas** por um botão embaixo da tabela; a
**primeira linha é o cabeçalho em negrito**; e uma **lupa** no alto que abre a sub-aba onde o
termo está, com o termo **grifado**.

**Feito:**
- `src/dados/utils/tabelas.ts` (`dados_tabelas_v1`): modelo `{ pecas: TabelaDados[], os: [...] }`
  com `colunas/titulos/linhas`; funções puras `criarTabela` (colunas 1–12), `adicionarLinha`,
  `removerLinha`, `atualizarTitulo/Celula`, `removerTabela`, `lerDados/salvarDados` e
  **`encontrar()`** (conta células/títulos que contêm o termo, **sem acento**).
- `src/dados/DadosApp.tsx`: barra com a **lupa** (+contador "N em Peças · M em O.S's"), seletor
  de **colunas** e **Criar tabela**; sub-abas com contagem; tabelas com cabeçalho editável em
  **negrito**, células editáveis, botão **Adicionar linha** embaixo (e X para excluir a linha);
  ao pesquisar, **troca sozinho para a sub-aba que tem o termo**, **grifa** a célula
  (`data-marcado="1"` + fundo âmbar) e rola até ela.
- Aba **Dados** adicionada ao shell (4ª aba); a chave entrou no **backup geral**.
- Testes: **73** (6 novos em `tests/dados.test.ts` + caso de UI no smoke); validado no Chromium
  (criar 4 colunas, títulos em peso 900, busca "pastilhas" grifa 1 célula e "maria" troca para
  O.S's).

<a id="v01406"></a>
## 2026-09-24 — Whats em 2 colunas: contato+scripts à esquerda, relatório à direita (v0.14.6)

**Pedidos:** observação/mensagem com **1 linha** (estavam com 3) e novo layout: **NOVO CONTATO à
esquerda**, **RELATÓRIO DE ENVIOS à direita** (lado a lado), com o relatório em **uma coluna só**
(um contato por linha); **SCRIPT PNEUS/REVISÃO abaixo do NOVO CONTATO**, na mesma largura.

**Feito (`WhatsApp` + `ContactList`):**
- Grid do topo virou `lg:grid-cols-2` (antes 12 colunas com 4/8): esquerda = `ContactForm` +
  `MessageEditor` (empilhados), direita = `ContactList` (agora dentro da coluna, sem a linha
  separada abaixo).
- Cartões do relatório: `lg:grid-cols-2` → **`grid-cols-1`** (uma coluna).
- Campos Observação/Mensagem Especial: `h-20` → **`h-9`** (1 linha, com `overflow-y-auto`).
- Validado no Chromium: colunas lado a lado (629px cada), um cartão por linha (603px) e os dois
  campos com 27px de altura (1 linha). Testes: 67.

<a id="v01405"></a>
## 2026-09-24 — Títulos menores + observação e mensagem lado a lado no contato (v0.14.5)

**Pedidos:** (1) diminuir a fonte dos títulos **ORÇAMENTOS / TIRE FLYER / PAINEL WHATSAPP**;
(2) no Relatório de Envios, **Observação e Mensagem Especial lado a lado** (abaixo do nome),
podendo ler/escrever várias linhas com **barra de rolagem** aparecendo quando passar da altura.

**Feito:**
- Títulos das abas: `text-4xl` → **`text-3xl`** (36px → 30px) nas três telas.
- Cartão do contato: abaixo do nome agora tem **dois campos** (`grid-cols-2`), cada um com
  rótulo discreto: **Observação** (internalNote) e **Mensagem especial** (`customMessage`),
  ambos `h-20` com `overflow-y-auto` (a barra lateral aparece ao passar das linhas).
- `WhatsApp.tsx` ganhou `updateContactMessage` (não existia: só a observação era editável) e
  passou `onUpdateMessage` para o `ContactList`. O copiar/notificar já usava
  `customMessage || script de revisão`, então a mensagem salva continua sendo a usada.
- Validado no Chromium: campos no mesmo `top` (lado a lado), valores carregados do
  localStorage e `overflow-y: auto`. Testes: 67.

<a id="v01404"></a>
## 2026-09-24 — Relatório de Envios: layout "Foco na observação" (v0.14.4)

**Pedido:** o usuário escolheu, entre 10 mockups publicados em `ideias/relatorio-2colunas.md`, a
**opção 7 — Foco na observação** para a lista de contatos da aba Whats.

**Feito (`ContactList`):** a tabela de linha comprida virou **cartões em 2 colunas**
(`grid lg:grid-cols-2`), cada contato com:
- **nome** (18px, riscado quando concluído) + **data editável** (chip com input `date` invisível);
- **observação em destaque** (caixa editável, mesmo comportamento de antes);
- rodapé com **telefone**, chip de **chassi copiável**, selo de situação
  (Concluído/Hoje/Atrasado/Agendado) e as ações (copiar mensagem, notificar, excluir) — todas
  ícone-only com `aria-label`/`title`, como no resto do app.
Cabeçalho (Processo mensal / %) e estado vazio mantidos; ordenação por data mantida.
Os mockups ficaram em `ideias/` com um `.md` para navegação. Testes: 67 (o smoke já cobria
cadastro/busca do contato); validado no Chromium com 6 contatos em situações diferentes.

<a id="v01403"></a>
## 2026-09-24 — RESUMO LÍQUIDO compacto e rente ao card 2 (v0.14.3)

**Pedidos:** diminuir a altura dos valores do RESUMO LÍQUIDO, deixá-lo **rente ao final do
card 2. DADOS DO ORÇAMENTO** e diminuir um pouco a altura do botão play.

**Feito:** caixas do RESUMO com `p-4` → **`px-3 py-2`** (e label `mb-1.5` → `mb-0.5`); play com
`py-5` → **`py-3`** (ícone 26). A coluna direita virou `flex flex-col gap-4` e o RESUMO ganhou
**`mt-auto`** — ele encosta no fim da coluna; medido no Chromium, o rodapé do RESUMO ficou a
**6px** do fim do card 2 (praticamente rente). Testes: 67.

<a id="v01402"></a>
## 2026-09-24 — Coluna direita mais junta e Ajustes com 2 linhas (v0.14.2)

**Pedido:** menos espaço do card **3. AJUSTES MANUAIS (ID VALOR)** em relação ao APROVADO E
DESCONTO e ao RESUMO LÍQUIDO; e o campo dos ajustes com espaço para **duas linhas**.

**Feito:** coluna direita `space-y-8` → **`space-y-4`** (vão entre os cards caiu de 24px para
**12px físicos**, medido) e o textarea dos ajustes de `rows={3}` → **`rows={2}`** (altura 68px
físicos, 2 linhas). Testes: 67.

<a id="v01401"></a>
## 2026-09-24 — Vassoura/formatador nos valores e Ajustes na coluna direita (v0.14.1)

**Pedidos:** (1) botãozinho de **vassoura** para limpar "Total Revisão (R$)" e "Peças na
Revisão (R$)"; (2) ao colar, o valor vira milhar com ponto e centavos com vírgula
("1000" → "1.000,00"; "2.188,92" → "2.188,92"); (3) o card **3. AJUSTES MANUAIS (ID VALOR)**
entre o APROVADO E DESCONTO e o RESUMO LÍQUIDO, com o campo mostrando **só 3 linhas**.

**Feito:**
- `formatarValorInput()` em `quoteLogic.ts` (reusa `parseBrazilianNumber` + `formatCurrency`;
  vazio/sem dígito fica como veio). Aplicado no **onPaste** e no **onBlur** dos dois campos
  (digitar continua livre, como antes).
- Botão **vassoura** (`Broom` da lucide) dentro de cada campo, ícone-only com
  `aria-label`/`title` ("Limpar Total Revisão"/"Limpar Peças na Revisão").
- Card dos ajustes movido para a coluna direita (entre APROVADO E DESCONTO e RESUMO LÍQUIDO) e
  o textarea trocou `h-32` por **`rows={3}`** + `p-4` — conferido no Chromium: 3 linhas visíveis
  (altura 89px) e a ordem certa na coluna.
- Testes: **67** (4 novos de formatação/paste/vassoura).

<a id="v01400"></a>
## 2026-09-24 — Campos em pares no orçamento + scripts Pneus/Revisão no Whats (v0.14.0)

**Pedidos:** (1) no orçamento, **Total Revisão | Peças na Revisão** lado a lado, **Desconto |
Parcelas** lado a lado e, no RESUMO LÍQUIDO, **Total Peças | Total Serviços** e **Desc. | Valor
Líquido** lado a lado; (2) na aba Whats, **Nome, WhatsApp, Dia do Envio e Chassi na mesma
linha** e o "Script de Prospecção" dividido em **SCRIPT PNEUS** e **SCRIPT REVISÃO** (estreitando
a coluna dos scripts se preciso).

**Feito:**
- Orçamentos: pares em `grid-cols-2` (cards APROVADO E DESCONTO e RESUMO LÍQUIDO) — conferido
  no Chromium que os pares ficam na mesma linha.
- Whats: formulário em `xl:grid-cols-4` (uma linha); coluna dos scripts de `col-span-5` → **4**
  e a do formulário de `7` → **8**; `MessageEditor` virou **dois blocos** (cada um com o seu
  copiar): `src/whats/utils/scripts.ts` (`zap_script_pneus_v1`/`zap_script_revisao_v1`,
  **migrando** o `zap_template` antigo para o de revisão). O contato (copiar/NOTIFICAR) usa o
  **script de revisão**; o de pneus é para copiar no editor.
- Backup geral ganhou as duas chaves (mantendo `zap_template` para compatibilidade).
- Testes: **63** (`tests/whats_scripts.test.ts` novo, com migração e persistência);
  flyer segue **0 diferenças**.

<a id="v01305"></a>
## 2026-09-24 — Formulário do Whats mais compacto (v0.13.5)

**Pedido:** na aba Whats, WhatsApp ao lado direito de **Nome Completo**, **Número do Chassi**
ao lado direito de **Dia do Envio**, e remover o máximo de espaço entre os campos.

**Feito (`ContactForm`):** dois grids de 2 colunas — `[Nome | WhatsApp]` e
`[Dia do Envio | Chassi]`; formulário `space-y-6` → **`space-y-3`**, `gap-6` → `gap-3`,
inputs `px-5 py-4` → `px-4 py-3`, rótulo `mb-1.5 ml-4` → `mb-1 ml-2` e cabeçalho `mb-10` →
`mb-5`. Validado no Chromium (campos na mesma linha e vão entre linhas ~23px). Testes: 60.

<a id="v01304"></a>
## 2026-09-24 — Títulos dos históricos em maiúsculas e popup menor (v0.13.4)

**Pedido:** onde diz "Histórico" em maiúsculas; e reduzir a fonte de "ITENS DO ORÇAMENTO".

**Feito:** títulos em maiúsculas **no texto-fonte** (o tema Claude tira o `text-transform` do
`.titulo-tema`): `HISTÓRICO` e `HISTÓRICO — TIRE FLYER`. O título do popup foi de 30px →
**26px** (`text-[26px]`). Testes: 60.

<a id="v01303"></a>
## 2026-09-24 — Contagem das abas segue a pesquisa (v0.13.3)

**Pedido:** ao pesquisar no histórico, as abas mostravam o total geral (`Todos (N)`); o correto
é mostrar a quantidade de resultados da pesquisa.

**Feito:** `HistoryModal` calcula por aba **já com o filtro da busca**
(`porAba.todos` / `porAba.naoRealizados`) e os rótulos usam essas contagens — sem busca, os
números continuam sendo os totais. O indicador `N de M` do campo de busca foi mantido.
Validado no Chromium: 3 registros → `Todos (3) / Não Realizados (2)`; busca "abc" →
`Todos (1) / Não Realizados (1)`; busca "zzz" → `(0) / (0)`. Testes: 60.

<a id="v01302"></a>
## 2026-09-24 — "Aprovado/Não aprovado" só nos registros salvos + título maior (v0.13.2)

**Pedido:** no "Ver itens do orçamento" da aba **Todos** não deve aparecer "Aprovado pelo
cliente"/"Não aprovado" (o orçamento recém-gerado ainda não foi aprovado) — só nos registros
salvos em **Não Realizados**; e aumentar/maiúscular o título.

**Feito:**
- `temSelecao = (itensDe?.naoRealizados?.length ?? 0) > 0`: a legenda e os ícones ✓/✕ só
  aparecem quando o registro foi salvo pelo botão âmbar; nos demais os itens ficam
  `data-situacao="neutro"` (lista simples, texto claro).
- Título **ITENS DO ORÇAMENTO**: `text-2xl` → **`text-3xl`** (30px) e texto-fonte em maiúsculas
  (novamente: no tema Claude o `.titulo-tema` tira o `text-transform`).
- Testes: **60** (o caso das abas agora confere os dois cenários); flyer com PNG idêntico.

<a id="v01301"></a>
## 2026-09-24 — Título do popup maior + data/hora do histórico no documento (v0.13.1)

**Pedidos:** (1) no "Ver itens do orçamento", título **ITENS DO ORÇAMENTO** maior e tudo em
maiúsculas; (2) ao abrir um orçamento do histórico, o documento deve mostrar a **data/hora do
registro** (de quando foi criado), não a de agora.

**Feito:**
- Título do popup: `text-lg` → **`text-2xl`** e texto-fonte em maiúsculas (no tema Claude o
  `.titulo-tema` tira o `text-transform`, então precisa estar maiúsculo no código).
- `abrirDoHistorico` faz `setSummary({ ...result, currentTime: r.criadoEm })` — o "Data:" do
  documento (e o nome do arquivo do PNG) passam a refletir a criação. O registro **não** é
  re-salvo com a data atual.
- Testes: **60** (novo caso conferindo a data do registro no documento); flyer com PNG idêntico.

<a id="v01300"></a>
## 2026-09-24 — Busca por nome, itens aprovados/recusados no histórico + zoom do modal (v0.13.0)

**Pedidos:** (1) no orçamento, o campo "PLACA" vira **PLACA, NOME, CONTATO** com limite maior,
para puxar qualquer coisa na lupa do histórico; (2) no "Ver itens do orçamento", **sinalizar os
itens aprovados e não aprovados** pelo cliente. (3) bônus: o histórico do Flyer estava com a
fonte menor que o dos orçamentos.

**Feito:**
- Campo: rótulo **PLACA, NOME, CONTATO**, `maxLength` 8 → **60**, placeholder
  "Ex.: ABC1D23 / JOÃO / 51 99999-9999" (continua indo só para o histórico, não muda o PNG).
- `filtrarHistorico` ficou **à prova de acento** (`normalize('NFD')`): buscar `joao` acha
  **JOÃO** (antes só placa/data não tinham acento, então não aparecia).
- Janelinha "Ver itens do orçamento": cada linha ganhou **ícone + cor** por situação
  (`data-situacao="aprovado|naoAprovado"`), com legenda "✓ Aprovado pelo cliente ·
  ✕ Não aprovado"; quem está em `naoRealizados` sai em vermelho/riscado.
- **Zoom do histórico do Flyer:** o modal estava DENTRO do `ui-compacta` da aba e recebia o
  zoom duas vezes (0,75 × 0,75). Agora ele fica fora do container (como no de orçamentos) —
  fonte igual à do histórico de orçamentos (16px/zoom 1, conferido no Chromium).
- Testes: **59** (asserts novos no popup e no campo); flyer segue **0 diferenças** no PNG.

<a id="v01200"></a>
## 2026-09-24 — Histórico do Tire Flyer + card CONTATO (v0.12.0)

**Pedidos:** (1) botão **Histórico** no card "DADOS DA TABELA" do Tire Flyer; (2) trocar
"LAYOUT DE EXPORTAÇÃO" por um card **CONTATO** com campo livre (número, placa, nome do cliente);
(3) esse contato fica **ao lado de data/hora** para pesquisar no histórico do Tire Flyer.

**Feito:**
- `src/tire/utils/historicoFlyer.ts` (`flyer_historico_v1`, máx. 100): guarda
  `criadoEm · contato · medida · inputText · numPneus`; **não duplica** se a tabela e o contato
  forem os mesmos; `filtrarFlyerHistorico` busca por **contato, data ou medida** e é
  **à prova de acento** (`normalize('NFD')`, "JOÃO" casa com "joao").
- `TireFlyerApp`: botão **Histórico** (ícone, ao lado do Limpar Texto) no card da tabela; card
  **CONTATO** no lugar do LAYOUT (campo livre + aviso "fica só no histórico"); o "Processar e
  Atualizar Flyer" salva automaticamente no histórico; "Abrir" do histórico restaura tabela e
  contato (sem re-salvar).
- `FlyerHistoryModal` (mesmo padrão do histórico de orçamentos, sem abas): lista
  `data/hora · contato · medida · N pneus`, Pesquisar (contato/data/medida), Abrir, Excluir e
  Limpar tudo — tudo ícone-only.
- Backup geral ganhou a chave `flyer_historico_v1`.
- Testes: **59** (3 novos de histórico + 1 de UI); validado no Chromium (busca "joao" e
  "265/60" acham; backup lista a chave). Flyer segue **0 diferenças** no PNG.

<a id="v01100"></a>
## 2026-09-24 — Histórico com abas + salvar não realizados + ver itens (v0.11.0)

**Pedidos:** (1) no histórico, duas abas: **Todos** e **Não Realizados**; (2) um botão ao lado
do PDF/PNG para **salvar** um orçamento que contém itens desmarcados, que vai para a aba "Não
Realizados"; (3) um botão ao lado de **Abrir orçamento** que abre uma **janelinha com os itens**
(a descrição do reparo, linha a linha).

**Feito:**
- `OrcamentoSalvo.naoRealizados?: number[]` (ids desmarcados) + `temNaoRealizados()` e
  `filtrarPorAba()` em `utils/historico.ts`; `abrirDoHistorico` **restaura a marcação** salva.
- `HistoryModal`: abas **Todos (N)** / **Não Realizados (M)**; selo vermelho
  "N não realizado(s)" no cartão; estado vazio próprio por aba.
- `QuoteTable`: botão novo (âmbar, ícone-only) ao lado de PDF/PNG —
  **"Salvar com itens não realizados"** (desabilitado sem desmarcados; vira ✓ por 2s).
  `OrcamentosApp` monta o registro com `naoRealizados` e o retrato do resumo atual.
- `HistoryModal`: botão **"Ver itens do orçamento"** (ícone `List`) ao lado do "Abrir" →
  janelinha sobreposta (z-210) com as linhas de `descReparo` uma embaixo da outra; fecha no X
  ou clicando fora.
- Testes: **55** (3 novos) — inclui salvar com desmarcados indo para a aba e a janelinha.
  Flyer segue **0 diferenças**; o orçamento já tinha mudado na v0.8.5 (pedido).

<a id="v01000"></a>
## 2026-09-24 — Último orçamento gerado fica salvo ao reabrir (v0.10.0)

**Pedido:** o visual do orçamento gerado sumia ao reabrir o app ("tenho que gerar sempre para
ver"); o último deve ficar salvo.

**Feito:** `src/utils/ultimoOrcamento.ts` (`orcamento_ultimo_v1`) guarda o **resumo gerado +
a marcação dos itens** (`selecionados`). O `OrcamentosApp` inicializa `summary`/`selecionados`
por ele e re-salva a cada mudança (`summary`/`selecionados`) — o documento aparece ao abrir,
sem clicar em play. A chave entrou no **backup geral** (`CHAVES_BACKUP`).
Validado no Chromium: processar → desmarcar item → recarregar → documento presente e com o
item desmarcado; backup lista `orcamento_ultimo_v1`. Testes: **52**; flyer segue com PNG
idêntico.

<a id="v00901"></a>
## 2026-09-24 — Histórico com valor bruto (v0.9.1)

**Pedido:** no resumo que aparece nos cartões do histórico, não mostrar valor líquido — mostrar
**bruto**.

**Feito:** o item "Líquido" (`valorLiquidoFinal`) virou **"Bruto"** usando `totalGeral`
(revisão aprovada + orçamento adicional, sem o desconto). Os outros itens (Revisão, Peças,
Serviços) já eram brutos. Testes: 51; nada mudou nos PNGs de saída.

<a id="v00900"></a>
## 2026-09-24 — Backup geral dentro de Configurações (v0.9.0)

**Pedido:** o "Centro de Dados" (backup) deve ficar na engrenagem **Configurações**, depois do
tema, e salvar **tudo de todas as abas** — histórico de orçamentos, contatos do Painel Whats,
etc.

**Feito:**
- `src/utils/backup.ts`: `montarBackup()` junta num único JSON **todas** as chaves locais —
  `orcamentos_historico_v1`, `orcamento_rascunho_v1`, `orcamentos_tema_v1`, `zap_contacts`,
  `zap_template`; `restaurarBackup()` valida e grava de volta (e ainda aceita o **backup antigo**
  do histórico, lista direta ou `{ orcamentos }`); `nomeArquivoBackup()` gera
  `backup-toyota-DD-MM-AAAA.json`.
- `ConfiguracoesTema`: seção **"BACKUP DOS DADOS"** logo abaixo do tema, com botões
  (ícone-only) **Exportar** e **Importar**; a importação avisa o resumo e **recarrega o app**
  para aplicar tudo.
- O card **"Centro de Dados" foi removido da aba Whats** (o backup agora é global) — o
  `BackupManager.tsx` foi apagado.
- **Gotcha corrigido no teste:** o tema e o template são **texto puro** no localStorage (não
  JSON); o `JSON.parse` falhava e a chave ficava de fora do backup. Agora tenta JSON e cai para
  a string crua (teste cobre).
- Testes: **51** (4 de backup + asserts no smoke); flyer continua **0 diferenças** no PNG.

<a id="v00805"></a>
## 2026-09-24 — TOTAL no resumo + caixa TOTAL GERAL + correção da fonte gigante (v0.8.5)

**Pedido:** no documento gerado, o "TOTAL GERAL" do Resumo Financeiro vira **"TOTAL"** = itens
**marcados** + revisão aprovada; e **abaixo da caixa "Itens Não Realizados"** criar uma caixa
**"TOTAL GERAL"** (só quando houver item desmarcado) com **tudo** (todos os itens + revisão).

**Feito (`QuoteTable`):**
- `totalSelecionado = revisaoAprovada + totalOrcamento` (marcados) → **"TOTAL:"** no Resumo
  Financeiro.
- `totalCompleto = revisaoAprovada + soma de todos os itens` → nova caixa **"TOTAL GERAL:"**
  (fundo `slate-50`, borda `slate-300`) depois da caixa de não realizados, condicional a
  `naoRealizados.itens.length > 0`.
- O **Parcelamento** passa a usar `totalSelecionado / numParcelas` (antes vinha do valor cheio e
  destoava do TOTAL). Com tudo marcado, o valor é idêntico ao de antes.
- **⚠️ Bug pego no teste (e corrigido):** o valor do novo TOTAL GERAL saiu **gigante** no PNG.
  Causa: `restaurarFontesReduzidas` trocava por substring e o reduzido de 10px (`9.9px`) casava
  dentro do de 30px (`29.9px`), virando **210px**. Fix: regex com limite numérico
  (`(?<![\d.])`) + teste de colisão 10px/30px.
- O **PNG do orçamento mudou de propósito** (rótulo "TOTAL" + caixa nova); o **flyer segue
  0 diferenças**. Testes: **46**.

**Gotcha:** a checagem "PNG idêntico à v0.4.2" deixa de valer para o orçamento a partir daqui —
foi uma mudança pedida no layout de saída.

<a id="v00804"></a>
## 2026-09-24 — Lembrar o último orçamento digitado (v0.8.4)

**Pedido:** ao reabrir o app, em vez do exemplo embutido, vir o **último orçamento** que o
usuário estava fazendo. (Também perguntou se algo vai para VPS/Firebase/nuvem: **não** — tudo é
`localStorage` do navegador, local.)

**Feito:** `src/utils/rascunho.ts` (`orcamento_rascunho_v1`) lê/salva os campos em edição
(descrição, dados do orçamento, ajustes, revisão/peças, desconto, parcelas e placa).
O `OrcamentosApp` inicializa os estados pelo rascunho (com fallback no exemplo) e salva a cada
mudança. Comportamento validado no Chromium: 1ª abertura sem rascunho mostra o exemplo;
digitar + recarregar restaura o que foi digitado; **"Limpar" + recarregar fica vazio** (não
volta o exemplo). É leve (poucos KB) e independente do histórico e do backup JSON.
Testes: **45** (1 novo); PNGs do orçamento/flyer: **0 diferenças**.

**Resposta ao usuário (memória):** nada sai do PC — o app é um HTML offline; histórico,
rascunho, tema e contatos ficam no `localStorage` do Chrome (típico 5–10 MB por arquivo/origem;
o histórico guarda até 100 orçamentos). Limpar dados do navegador apaga → usar o backup JSON.

<a id="v00803"></a>
## 2026-09-24 — Claude mais escuro + títulos das abas sem a linha embaixo (v0.8.3)

**Pedidos:** (1) o fundo do Claude (o que fica atrás das caixinhas) um pouco mais escuro;
(2) tirar a **linha horizontal** que corria embaixo dos títulos das abas e o espaço — o conteúdo
deve vir logo abaixo do título (como nos cards "1. DESCRIÇÃO DO REPARO"/"DADOS DA TABELA").

**Feito:**
- A **página já estava `#000000`** desde a v0.8.0 (quando o pedido foi "o que está atrás das
  caixinhas") — não dá para escurecer mais. O que ainda tinha folga era o **painel dos cards**
  (o cinza atrás dos campos) e as bordas: `--tema-painel #0a0a09 → #060605`,
  `--tema-borda-forte #171715 → #141412`, `--tema-borda-media #262624 → #212120`.
- Headers das três abas: removidos o `border-b border-slate-800` e o `pb-6`; agora são
  `mb-4 text-center` (vão de ~12px até o conteúdo). O subtítulo "Automação mensal de contatos"
  da aba Whats também saiu, para as três ficarem iguais.
- PNGs do orçamento/flyer: **0 diferenças**; testes: 44.

<a id="v00802"></a>
## 2026-09-24 — Impressão idêntica ao PNG + RESUMO LÍQUIDO compacto (v0.8.2)

**Pedidos:** (1) a **impressão** saía em formato diferente do PNG — maior, colunas com
proporção diferente e "HIGIENIZAÇÃO DO AR CONDICIONADO" quebrava em 2 linhas; (2) diminuir o
espaço **acima e abaixo** do RESUMO LÍQUIDO.

**Causa da impressão:** o navegador re-renderiza o HTML na largura do papel (o layout muda →
reflui o texto e as colunas), enquanto o PNG é capturado na largura fixa do documento (896px).

**Fix (impressão = imagem do PNG):** o botão IMPRIMIR/PDF agora gera o PNG (via `exportarPng`,
`pixelRatio: 3`) e imprime **essa imagem a 100% da largura da folha** — mesmo layout, mesmas
quebras e proporções; a única mudança é a escala para o papel. Implementação:
`QuoteTable` guarda o data URL em estado, mostra um `.area-impressao` (só `display:block` no
`@media print`) com a `<img>`, esconde o documento ao vivo
(`[data-impressao='imagem'] .preview-orcamento-holder { display:none }`) e chama
`window.print()` após o `img.decode()`; limpa no `afterprint`. Se a geração falhar, cai no
`window.print()` antigo.
- `@page { margin: 10mm }`; no print, `main`/`#result-section`/wrapper perdem `max-width` e
  padding para a imagem ocupar a largura útil; `.min-h-screen` vira branco (senão o fundo
  escuro do app pintava a folha, mesmo com o body branco).
- Validado gerando o PDF no Chromium e renderizando a página (pymupdf): 1 página A4, branca,
  "HIGIENIZAÇÃO DO AR CONDICIONADO" em **uma linha**, colunas idênticas ao PNG.

**RESUMO LÍQUIDO:** ganhou `compact` (era o único card da coluna direita sem) — o vão
título→1ª caixa caiu de ~42px para **18px** e o de baixo para **13px**.

**Testes:** 44; PNGs do orçamento/flyer: **0 diferenças**.

<a id="v00801"></a>
## 2026-09-24 — Menos espaço acima do título ORÇAMENTOS (v0.8.1)

**Pedido:** reduzir o espaço acima do título "ORÇAMENTOS".

**Feito:** o `main` do shell usava `pt-8` na aba de orçamentos; agora é **`pt-3` para as três
abas** (o Tire Flyer/Whats já somavam o `pt-1` do root). Gap medido: **32px → 12px**. PNGs:
0 diferenças. Testes: 44.

<a id="v00800"></a>
## 2026-09-24 — Botões só com ícone + fundo do Claude atrás dos cards em preto (v0.8.0)

**Pedidos:** (1) os botões devem ser **apenas ícone** (Histórico, Limpar, Limpar Texto,
Imprimir/PDF, Baixar imagem etc.); (2) o fundo do tema Claude — o que fica **atrás das
caixinhas** — mais escuro.

**Feito:**
- Todos os botões de ação ficaram **ícone-only**, com `aria-label` + `title` mantendo o texto
  (acessibilidade, tooltip e testes/Playwright por `getByRole('button', { name })`):
  ClearButton ("Limpar"/"Limpar Texto"), Histórico, Configurações, Imprimir/PDF, Baixar imagem,
  play do processar (orçamento e flyer), Confirmar e Baixar Imagem, Salvar Cliente, Exportar
  base, Importar, Copiar/Copiado, Pesquisar, Backup (JSON), Restaurar backup, Fechar,
  Limpar tudo e Abrir orçamento. O "NOTIFICAR" da aba Whats virou ícone com rótulo por estado
  (Notificar / Atrasado — notificar / Concluído).
- Abas e opções de tema (que são escolha, não ação) continuam com texto.
- Testes atualizados para clicar por `getByRole` — **44**; PNGs: **0 diferenças**.
- Claude: `--tema-fundo` → **`#000000`** (o que aparece atrás dos cards); painel `#0a0a09` e
  bordas `#171715/#262624` mantêm os cards visíveis.

<a id="v00708"></a>
## 2026-09-24 — Títulos centralizados, cards compactos e botão play (v0.7.8)

**Pedidos (em sequência):** (1) remover o subtítulo "Painel de Controle de Ofertas";
(2) padronizar os títulos **ORÇAMENTOS / PAINEL WHATSAPP / TIRE FLYER** no centro e com o mesmo
tamanho; (3) **remover o espaço** entre o título dos cards 1, 2 e 3 e o campo (rolar menos);
(4) trocar o texto **"PROCESSAR TUDO"** por um **ícone play**.

**Feito:**
- Headers das 3 abas com `text-center` e `text-4xl` (mesmo tamanho); subtítulo do Tire Flyer
  removido. **Mantive "ORÇAMENTOS" no plural** (como pedido na v0.7.7) — se quiser "ORÇAMENTO",
  é trocar uma palavra.
- Cards 1, 2 e 3 com **`compact`** (e o "DADOS DA TABELA" do Tire Flyer também). No `NeonCard`
  o `compact` passou a `px-6 py-3` (cabeçalho) e `px-6 pt-2 pb-4` (conteúdo) — o vão
  título→campo caiu de ~46px para **22px**. A coluna esquerda também foi de `space-y-10` → `space-y-6`.
- Botão de processar virou **ícone de play** (`Play` do lucide, preenchido), com
  `aria-label`/`title` "Processar Tudo" (o nome acessível é o que os testes e o Playwright usam).
  Testes atualizados de `getByText` para `getByRole('button', { name: … })`.
- Testes: **44**; PNGs do orçamento/flyer: **0 diferenças**.

<a id="v00707"></a>
## 2026-09-24 — Títulos das abas, maiúsculas no orçamento, histórico maior, Claude mais escuro (v0.7.7)

**Pedidos (em sequência):** (1) "TIRE FLYER" no lugar de "DASHBOARD TIRE FLYER" (TIRE branco,
FLYER na cor do tema); (2) título **"ORÇAMENTOS"** acima do card 1, na cor do tema;
(3) cards **"1. DESCRIÇÃO DO REPARO"** e **"3. AJUSTES MANUAIS (ID VALOR)"** só em maiúsculas
como o card 2; (4) **fonte maior dentro do histórico**; (5) fundo do **Claude mais escuro**.

**Feito:**
- Tire Flyer: `<h1>TIRE <span class="text-blue-500">FLYER</span></h1>` (o acento vira laranja no
  tema Claude via remap).
- Orçamentos: header interno `ORÇAMENTOS` (texto todo na cor de acento) dentro de `.ui-compacta`,
  com a mesma borda inferior das outras abas.
- Títulos dos cards 1 e 3 passaram a ser **maiúsculos no código-fonte** — o tema Claude remove o
  `text-transform` dos títulos (`.titulo-tema`), então só o texto-fonte garante maiúsculas nos
  dois temas.
- Histórico: data `13px→16px`, descrição `base→lg`, linha de valores `sm→base` (Líquido `base→lg`),
  busca/mensagens `sm→base`.
- Claude: fundo `#0a0a09 → #070706`, campo `#030303`, painel `#0e0e0d`, bordas
  `#1c1c1a/#2b2b28`.
- Testes atualizados (título da aba com `getByRole('heading', …)` e título do card 1 maiúsculo):
  **44**. PNGs do orçamento/flyer: **0 diferenças**.

<a id="v00706"></a>
## 2026-09-24 — Aba Whats com o título colado no topo (v0.7.6)

**Pedido:** reduzir o espaço entre "PAINEL WHATSAPP" e a barra superior (Toyota Weiand Lajeado).

**Feito:** root da aba Whats de `py-10` → **`pt-1 pb-20`** e o cabeçalho interno de
`mb-10 pb-8` → `mb-8 pb-6` — mesmo padrão do Tire Flyer. Gap medido no Chromium: **15px**
(antes ~42px). PNGs do orçamento/flyer: **0 diferenças**. Testes: 44.

<a id="v00705"></a>
## 2026-09-24 — Ajustes de layout do Orçamentos + Claude mais escuro (v0.7.5)

**Pedidos (em sequência):** (1) Histórico no cabeçalho do card **1. Descrição do Reparo**, ao
lado do "Limpar"; (2) **fundo do tema Claude mais escuro**; (3) o **visual** do orçamento gerado
com **metade do tamanho** (PNG igual); (4) **RESUMO LÍQUIDO na coluna da direita**, logo abaixo
do APROVADO E DESCONTO, com os valores **empilhados**.

**Feito:**
- Histórico agora fica no `actions` do card 1 (`[Histórico] [Limpar]`), saiu de cima do card
  APROVADO E DESCONTO.
- Claude: fundo `#0f0f0e → #0a0a09`, campo `#050504`, painel `#121211`, bordas
  `#222220/#333330` (mais escuro, mantendo o contraste painel > página > campo).
- **Preview do orçamento:** `.preview-orcamento { transform: scale(.5); transform-origin: top
  center }` com a altura do container medida por `ResizeObserver` (mesma técnica do flyer);
  `@media print` reseta o transform/altura → **impressão/PDF saem no tamanho normal** e o
  **PNG continua idêntico** (validado: 0 diferenças).
- **RESUMO LÍQUIDO** foi para dentro da coluna direita (`xl:col-span-4`), condicional ao
  `visivel`, com `space-y-3` (Total Peças, Total Serviços, Desc., Valor Líquido um abaixo do
  outro; padding `p-4` por causa da coluna estreita). Medido: mesma coluna/largura do APROVADO
  e gap de 24px físicos.
- Testes: 44. PNGs do orçamento/flyer: **0 diferenças** nos dois temas.

<a id="v00704"></a>
## 2026-09-24 — Aba Whats sem a "Agenda de Tarefas" + Limpar nos Ajustes Manuais (v0.7.4)

**Pedidos:** (1) remover toda a parte de **Agenda de Tarefas** (Controle Operacional Weiand,
cronômetros, "Pátio limpo: Sem tarefas pendentes"); (2) o card **3. Ajustes Manuais (ID VALOR)**
também precisa do botão "Limpar".

**Feito:**
- Card dos ajustes ganhou o mesmo **`ClearButton`** dos cards 1 e 2 (`actions=`, limpa só aquele
  campo).
- `TaskManager.tsx` **apagado**; saíram o estado `tasks`, os efeitos/handlers de tarefa e a
  chave `zap_tasks` do `localStorage` (a antiga fica no navegador, sem uso).
- `BackupManager`: backup/restauração agora só com **contatos + mensagem padrão** (arquivos
  antigos com `tasks` importam normalmente, o campo é ignorado; o alerta não fala mais em
  tarefas).
- Textos ajustados: subtítulo "Automação mensal de contatos" e "contatos e da mensagem padrão"
  no Centro de Dados.
- Testes: os 2 casos da aba Whats foram atualizados (um deles agora garante que não existe mais
  "Agenda de Tarefas"). Seguem **44** e os PNGs do orçamento/flyer com **0 diferenças**.

<a id="v00703"></a>
## 2026-09-24 — Fonte do campo de pneus = campo do orçamento + Histórico fora da caixa (v0.7.3)

**Pedido:** (1) o conteúdo de "DADOS DA TABELA" (pneus) com a **mesma fonte/tamanho** do campo
de "DADOS DO ORÇAMENTO"; (2) o botão **Histórico** estava atrás do card APROVADO E DESCONTO —
deixá-lo à direita, fora da caixinha.

**Feito:**
- Textarea dos pneus: `text-base` → **`text-lg leading-relaxed`** (agora igual ao do orçamento:
  mono 18px, line-height 29,25px — conferido por `getComputedStyle`).
- Histórico: removido o `-mb-4` que puxava o card por cima do botão (o card pinta depois e
  cobria a borda inferior). Agora fica **acima e à direita** do card, fora da caixa (vão ~25px).
- PNGs do orçamento/flyer seguem **0 diferenças**. Testes: 44.

<a id="v00702"></a>
## 2026-09-24 — Cabeçalho padrão nas 3 abas + Histórico ao lado do APROVADO E DESCONTO (v0.7.2)

**Pedido:** padronizar o cabeçalho das abas (no Orçamentos o botão Histórico fazia o título
"TOYOTA WEIAND LAJEADO" quebrar em duas linhas, diferente do Flyer/Whats) e, como o botão
Histórico cabe ao lado da tabela **APROVADO E DESCONTO**, tirá-lo do topo.

**Feito:**
- Botão **Histórico saiu do header** (que agora é idêntico nas três abas) e foi para a coluna
  da direita, **logo acima do card APROVADO E DESCONTO** (`OrcamentosApp`, prop nova
  `onAbrirHistorico`). O modal continua o mesmo.
- Marca do header com `whitespace-nowrap` — nunca mais quebra em duas linhas.
- Validado no Chromium: nas 3 abas a marca tem 1 linha e não há botão de histórico no header;
  o botão novo abre o modal. PNGs do orçamento/flyer seguem **0 diferenças**. Testes: 44.
- (Aba Tire Flyer também ganhou o conteúdo centralizado com margens laterais na v0.7.2 —
  largura útil do painel ~pela metade, `max-w-[1150px] mx-auto`.)

<a id="v00701"></a>
## 2026-09-24 — Tire Flyer mais compacto (campo, preview e topo) (v0.7.1)

**Pedido:** (1) reduzir pela metade a altura do campo "DADOS DA TABELA"; (2) reduzir pela
metade o **visual** do flyer (o PNG não); (3) deixar pouco espaço entre "DASHBOARD TIRE FLYER"
e a barra de cima.

**Feito:**
- Textarea `h-[500px]` → **`h-[250px]`** (altura do campo pela metade).
- Preview: coluna passou de `w-[750px]` → **`w-[375px]`** e o flyer visual com
  **`transform: scale(0.5)`** (transform não afeta a captura). A altura do container é medida
  com `ResizeObserver` (`alturaFlyer * 0.5`) para não sobrar buraco no layout.
- Topo: `main` usa `pt-3` nas abas que não são orçamentos e o root do Tire Flyer `pt-1` →
  **gap de ~68px para 15px** entre o header e o título.
- **⚠️ Pegadinha resolvida:** a primeira tentativa usou `zoom: 0.5` aninhado (0,75 × 0,5) e o
  **PNG saiu 1500x3724** (4px menor) — o zoom aninhado arredonda o `clientHeight` que o
  html-to-image usa. Com `transform` + altura medida, o PNG voltou a **1500x3728 com 0
  diferenças** (nos dois temas). Testes: 44.

<a id="v00700"></a>
## 2026-09-24 — Nova aba "Whats" (contatos/agenda do WhatsApp) (v0.7.0)

**Pedido:** terceira aba (ao lado de Tire Flyer) com o app **ZapZap Manager** do AI Studio —
gerenciador de contatos, template de mensagem, agenda com cronômetros por tarefa e
backup/restauração JSON. Nome da aba: **Whats**. Visual unificado às outras abas.

**Feito:**
- Portado 1:1 para `src/whats/` (`WhatsApp.tsx` + `types.ts` + `components/`
  `TaskManager`, `ContactForm`, `MessageEditor`, `BackupManager`, `ContactList`) — só as
  classes mudaram.
- **Visual**: cartões `bg-slate-900/60 border-slate-800`, campos `campo-tema` (mais escuros no
  Claude), textos `slate-*`, títulos com `titulo-tema` (serifada no Claude), acento do app
  azul → **laranja no tema Claude** (via remap). Status "concluído" em `green-*` (não remapeado,
  senão viraria laranja no Claude e confundiria com o "NOTIFICAR").
- **Logica intacta**: localStorage `zap_contacts`/`zap_tasks`/`zap_template` (separado do
  histórico/tema), sincronização entre abas, `wa.me` abre em nova aba, backup JSON por
  Blob/FileReader. `@google/genai` do template **não** foi trazido (nenhum componente usa).
- Testes: **44** (2 novos: render dos painéis; cadastrar contato e tarefa com persistência).
  E2E no Chromium: copiar (clipboard ok em `file://`), `wa.me` abre com telefone formatado,
  "CONCLUÍDO" após notificar; PNGs do orçamento/flyer seguem **0 diferenças**.

**Gotchas:**
- `navigator.clipboard` funciona no `file://` (contexto seguro no Chrome) — validado.
- Cuidado ao usar `emerald-*` em estados semânticos: no Claude ele é remapeado para o laranja
  do tema; use `green-*` quando precisar de verde de verdade.

<a id="v00603"></a>
## 2026-09-24 — Tema Claude: textos em branco (v0.6.3)

**Pedido:** no tema Claude, as fontes devem ser de cor **branca**.

**Feito:** `--tema-texto`/`--tema-titulo` (texto principal, títulos e valores) passaram para
`#ffffff` e a escala secundária ficou em cinzas neutros (`#ededed`/`#cccccc`/`#a1a1a1`/`#787878`)
em vez dos tons quentes — mantém a hierarquia (rótulos um pouco mais apagados) com o texto
branco. Saídas revalidadas pixel a pixel vs v0.4.2: **0 diferenças**. Testes: 42.

<a id="v00602"></a>
## 2026-09-24 — Tema Claude ainda mais escuro + "Limpar Texto" sem confirmação (v0.6.2)

**Pedidos:** (1) fundo do Claude mais escuro; (2) o que acontece no "Limpar Texto" da tabela de
pneus — por que aparece a janela de confirmação?

**Feito:**
- Paleta do Claude escurecida de novo: fundo `#191918 → #0f0f0e`, campo `#111110 → #080807`,
  painel `#232321 → #171716`, bordas `#343430/#45443e → #292926/#3b3b36`.
- **Limpar Texto:** o `window.confirm` tinha vindo do app original do AI Studio e, ao confirmar,
  apagava o campo **e** o flyer. Agora é igual à aba de orçamentos: **sem janela**, limpa só o
  texto e mantém o flyer (que só muda no "Processar e Atualizar Flyer") — evita perder o último
  preview por engano. Validado no Chromium (nenhum diálogo; campo vazio; flyer intacto).
- Saídas revalidadas pixel a pixel vs v0.4.2: **0 diferenças**. Testes: 42.

<a id="v00601"></a>
## 2026-09-24 — Tema Claude: fonte no conteúdo dos campos + fundo mais escuro (v0.6.1)

**Pedido:** (1) o que é digitado/colado nos campos também com as fontes do Claude; (2) o fundo
do Claude mais escuro.

**Feito:**
- `--tema-fonte-conteudo` (Original = Inter; Claude = Source Serif 4) + regra
  `[data-tema='claude'] textarea, input, select { font-family: var(--tema-fonte-conteudo) }`.
  A serifada entra em tudo que se digita/cola: descrição, **DADOS DO ORÇAMENTO**, ajustes,
  tabela de pneus, placa e busca do histórico. Na tabela de pneus as colunas continuam
  alinhadas porque os TABs viram paradas fixas (não depende da fonte ser mono).
- **Fundo mais escuro** (a pedido): Claude passou de `#262624` → **`#191918`** no fundo,
  `#111110` no campo, `#232321` no painel; bordas/textos reajustados para manter contraste.
- Saídas revalidadas pixel a pixel contra a v0.4.2: **0 diferenças** (a regra dos campos só
  existe sob `[data-tema='claude']`, e os documentos de saída não têm campos). Testes: 42.

**Gotcha:** se algum dia quiser a tabela de pneus em fonte mono no tema Claude, é só remover
`textarea` da regra (o campo continua com a classe `font-mono` no tema Original).

<a id="v00600"></a>
## 2026-09-24 — Tema Claude com tipografia e acabamento do Claude (v0.6.0)

**Pedido:** o tema Claude não devia ser só cores — "quero letras e estilo Claude".

**Feito:**
- **Serifada:** `@fontsource/source-serif-4` (400/600/700, embutida) importada no `index.css` —
  aproximação livre da **Tiempos** do Claude (paga, não dá para embutir). Variável
  `--tema-fonte-titulo` (Original = Inter; Claude = Source Serif 4) aplicada pela classe
  `.titulo-tema` nos títulos da interface: `NeonCard`, marca do header, "DASHBOARD TIRE FLYER",
  os 4 valores do resumo e o título do histórico. No Claude a classe também tira o caixa-alta e o
  peso 900 (`text-transform: none; font-weight: 600; letter-spacing: -0.01em`) — a marca vira
  **"Toyota Weiand Lajeado"** em serifada, no espírito do Claude.
- **Espaçamento das maiúsculas:** `--tracking-widest` remapeado por `@theme inline` (Claude =
  0.05em) e **resetado nas saídas** (o rótulo do orçamento e as tags do flyer usam a classe).
- **Acabamento chapado (estilo Claude):** sem glow nos `NeonCard` (`data-neon-glow` oculto),
  bolinha laranja sem brilho, **sem sombra em botões** no Claude e cantos dos cards 24px → 20px
  (`data-neon-card`/`data-neon-box`, também no painel do histórico).
- **Saídas intactas:** revalidado pixel a pixel contra a v0.4.2 — **0 diferenças** no PNG do
  orçamento (2688x2736) e do flyer (1500x3728), nos **dois** temas. Testes: 42.

**Gotchas:**
- `[data-tema='claude'] button { box-shadow: none }` é seguro porque os **documentos de saída
  não têm botões** (as ações ficam fora do `#printable-quote` e do flyer).
- Ao marcar um título novo da interface, usar `.titulo-tema`; **não** usar a classe dentro das
  saídas (mudaria o PNG).
- Build subiu de ~715 kB para ~901 kB por causa da serifada embutida (aceitável para uso local).

<a id="v00500"></a>
## 2026-09-24 — Temas Original/Claude + logo Toyota + aba de pneus unificada (v0.5.0)

**Pedido (3 partes):** (1) as duas abas com o **mesmo estilo**; (2) **botão de configurações**
para trocar o tema entre **Original** e um segundo estilo que é **cópia do visual do Claude
(tema escuro: cinzas + laranja)**, com contraste de cinzas entre a "barra" do card e o campo;
(3) trocar o carrinho do header pelo **logo novo** (`logo_toyota.PNG`, enviado no repo).

**Decisões do usuário:** o tema muda **só a interface** (os PNGs enviados ao cliente continuam
iguais); **dois** temas (Original/Claude); no Original a aba de pneus **iguala aos orçamentos**.

**Feito:**
- **Logo:** o PNG do repo é branco com **fundo preto opaco** (viraria um retângulo no header).
  Gerei `src/assets/logo_toyota.png` com fundo transparente (alpha = luminância, RGB branco) e
  usei no lugar do `<Car>` (`h-11 w-auto`). O original ficou em `src/assets/logo_toyota.PNG`.
- **Aba de pneus unificada:** `TireFlyerApp` agora usa `NeonCard`, tipografia e botões da aba de
  orçamentos (acento azul); `ClearButton` extraído para componente compartilhado. O **flyer
  (output) não mudou**.
- **Sistema de tema:** `data-tema` no `<html>` + `@theme inline` no `index.css` remapeando os
  tokens do Tailwind para variáveis `--tema-*` (`--color-slate-950: var(--tema-fundo)` etc.).
  `src/utils/tema.ts` (tipo/leitura/persistência em `localStorage["orcamentos_tema_v1"]`,
  aplicado **antes do primeiro render** no `main.tsx` para não piscar). Componente
  `ConfiguracoesTema` (engrenagem no header; fecha com clique fora/Esc).
- **Saídas intactas (regra dura):** `#printable-quote` e o flyer (`data-saida="flyer"`)
  **resetam as variáveis** para os valores originais do Tailwind, então o remap global não os
  atinge. Validado pixel a pixel contra a v0.4.2: **0 pixels diferentes** no orçamento
  (2688x2736) e no flyer (1500x3728), nos **dois** temas.
- **Contraste pedido:** campos usam `.campo-tema` (`--tema-campo`) — no Claude (#1f1f1e) ficam
  mais escuros que o painel (#30302e); o cabeçalho do NeonCard e o fundo do card têm cinzas
  distintos. `NeonCard` ganhou `data-neon-glow`/`data-neon-dot` para o Claude trocar o brilho
  colorido por laranja neutro.
- Testes: **42** (2 novos: alterna e persiste o tema; documentos de saída marcados com os
  atributos que o CSS usa para o reset).

**Gotchas:**
- `@theme inline` com `var()` faz a utility emitir `var(--tema-...)` (inclusive nos modificadores
  de opacidade, via `color-mix`) — é isso que permite resolver o tema por cascata e "resetar"
  por subtree. Sem o `inline`, a utility usaria o valor resolvido e a troca de tema não pegaria.
- Ao remapear um token novo, **incluir o token no bloco de reset** de `#printable-quote,
  [data-saida='flyer']` (valores originais em oklch), senão a saída muda de cor.
- `body` usa `var(--tema-fundo)`; o `@media print` continua forçando fundo branco.

<a id="v00402"></a>
## 2026-09-24 — Tire Flyer: largura do campo ajustada (v0.4.2)

**Pedido:** a v0.4.1 deixou a largura "um pouco exagerada"; reduzir um pouco.

**Feito:** `main` do Tire Flyer de `max-w-[1600px]` → **`max-w-[1400px]`**. Textarea fica com
**~927px** lógicos em telas 1600+ (era ~1194) e **882px em 1366** (igual, o viewport limita
antes) — segue **sem rolagem lateral** (`scrollWidth == clientWidth`) e as duas colunas
continuam. Flyer (750px) e PNG (1500px) inalterados. Testes: 40.

<a id="v00401"></a>
## 2026-09-24 — Tire Flyer: campo "Dados da Tabela" mais largo (v0.4.1)

**Pedido:** o textarea da tabela de pneus era estreito — tinha que rolar para o lado para ver
as colunas.

**Feito:** o `main` do shell virou condicional por aba: **orçamentos seguem `max-w-[1050px]`**
(nada muda) e o **Tire Flyer usa `max-w-[1600px]`** (como o app original do AI Studio). Com o
`zoom: .75` da seção, o textarea passou de ~490px para **~882px** (tela 1366) / **~1194px**
(1600+) de largura lógica; medido `scrollWidth == clientWidth` em 1366/1600/1920 → a tabela
padrão aparece **sem rolagem horizontal**. As duas colunas (entrada + preview) continuam.

**Sem regressão:** flyer segue 750px lógicos e o PNG segue **1500x3728** (`pixelRatio: 2`);
main da aba de orçamentos continua 1050. Testes: 40 (nenhum novo — só layout).

<a id="v00400"></a>
## 2026-09-24 — Nova aba "TIRE FLYER" (promoção de pneus) (v0.4.0)

**Pedido:** uma nova aba no header (onde está "Toyota Weiand Lajeado") com o app **Tire Flyer**
(feito no AI Studio): cola a tabela de pneus e gera um flyer 750px para WhatsApp. Arquivos
recebidos: `App.tsx`, `types.ts`, `utils/parser.ts`, `components/Flyer.tsx`, `index.html`
(CDN do Tailwind/html-to-image + Inter), `index.tsx`, `package.json` (**não existe `index.css`**
— a base é o `<style>` do `index.html`).

**Feito:**
- `src/App.tsx` virou **shell**: header compartilhado + abas **Orçamentos** / **Tire Flyer**
  (azul/verde). O botão "Histórico" aparece só na aba de orçamentos. As duas abas ficam
  **montadas** (a inativa com `hidden`) para trocar de aba **sem perder** o que foi digitado.
- Orçamentos movido 1:1 para `src/components/OrcamentosApp.tsx` (recebe
  `historicoAberto`/`onFecharHistorico` do shell; o resto intacto).
- Tire Flyer em `src/tire/` 1:1 (`types.ts`, `utils/parser.ts`, `components/Flyer.tsx`,
  `TireFlyerApp.tsx`); única troca: o `window.htmlToImage` (CDN) virou o `exportarPng` local
  (`../utils/exportImage`), então o flyer também não sofre a **redução de 0,1px** de fonte na
  captura (mesma causa do vão corrigido na v0.3.2).
- Aba com `.ui-compacta` (75%) como o resto do app; o preview fica com 562px, mas o `zoom`
  **não afeta a captura** (testado: `clientWidth` continua 750 → PNG **1500px** com
  `pixelRatio: 2`, igual ao original).
- `DEFAULT_INPUT` usa **TABs de verdade** entre colunas (conferido com `cat -A`).
- Testes: **40** (6 novos de `parsePreco`/`formatarPreco`/`parseInput` + 2 de UI da aba).

**Validação (Playwright no build):** troca de abas, "Histórico" some/volta, "Processar e
Atualizar Flyer" atualiza o preview, download `Promocao-265-60R18.png` = **1500x3728**
(750 × 2), e o PNG de orçamento segue 2688 de largura (nada mexido).

**Gotchas:**
- O flyer usa `font-sans` (stack do sistema) e emojis 🎁/🛡️ — igual ao app original; no Linux
  headless o emoji vira quadradinho, no Windows renderiza normal. **Não** trocar para Inter sem
  pedido (muda o layout do PNG que o cliente já recebe).
- Como `getImageSize` do html-to-image usa `clientWidth`, o `zoom: .75` do wrapper não deforma
  o PNG. Não "consertar" isso pondo zoom no `body`.
- `Flyer` tipado com `React.RefObject<HTMLDivElement | null>` (React 19).

<a id="v00302"></a>
## 2026-09-24 — PNG: último item não realizado longe do "Total Não Realizado" (v0.3.2)

**Pedido:** ao gerar o PNG, o último item da caixa "Itens Não Realizados" ficava **longe**
(um vão de uma linha inteira) do divisor/"Total Não Realizado"; na tela do navegador o
espaçamento era normal. Só no PNG.

**Causa (reproduzida em Chromium headless com o build real):** o `html-to-image` grava no
clone os estilos computados, mas **reduz todo `font-size` em 0,1px**
(`Math.floor(px) - 0.1`, ver `node_modules/html-to-image/lib/clone-node.js` → `cloneCSSStyle`,
caminho de fallback quando `getComputedStyle().cssText` é vazio — o caso do Chrome). Medido no
clone: `font: 700 23.9px / 32px Inter` onde o navegador usa 24px. Numa descrição que fica **no
limite da quebra**, o texto quebra em 2 linhas no navegador e **cabe em 1 linha no SVG**;
como a altura da linha vai **fixa** no clone (copiada do navegador), sobra o vão de uma linha
(32px) exatamente antes do divisor — o sintoma do usuário. Confirmado por experimento:
restaurando `23.9px` → `24px` no SVG antes de virar canvas, o vão volta ao normal
(caso `PASTILHAS DE FREIO DIANTEIRAS E TR`: vão 49px → 17px).

**Fix:** novo `src/utils/exportImage.ts` — `exportarPng()` chama `htmlToImage.toSvg()`,
**restaura os font-sizes reais** (`restaurarFontesReduzidas()`; a lista de tamanhos é medada no
documento e o valor reduzido de cada um é `floor(px) - 0.1`) e desenha o SVG no canvas
(`pixelRatio`, `backgroundColor`, limite de 16384px do canvas). O `QuoteTable` passou a usar
`exportarPng` no botão BAIXAR IMAGEM, com o mesmo `filter` (`data-ui`) de antes. Testes: **32**
(5 novos do `restaurarFontesReduzidas`, incluindo atalho `font` e tamanhos fracionários).

**Validação no build (Playwright + Chromium headless, clique no botão real e download
interceptado):** varredura de 28 a 100 caracteres de descrição (`n` par): **37/37 casos com o
nº de linhas do PNG igual ao do navegador**; antes, `n=34` (2→1 linha) e `n=56` (3→2) davam o
vão. Documento completo do caso padrão conferido visualmente: tabela, resumo e caixa corretos.

**Gotchas:**
- O HTML final é autocontido e as fontes vão embutidas no SVG gerado pelo `toSvg` — o desenho
  manual no canvas mantém o PNG offline e sem recursos externos.
- O `checkCanvasDimensions` do html-to-image foi replicado (escala máx. 16384px) para não
  quebrar com orçamentos muito altos no `pixelRatio 3`.
- Nunca "consertar" isso mexendo no CSS da linha (altura fixa continua sendo copiada): o
  problema é a métrica da fonte na captura, não o layout do navegador.

<a id="v00301"></a>
## 2026-09-24 — Desmarcados riscados no PNG + caixa "Itens Não Realizados" (v0.3.1)

**Pedido (3 partes):** (1) ao desmarcar um item, o PNG saía com linhas mais altas/distorcidas;
(2) os desmarcados devem **aparecer** no orçamento (fonte mais clara + riscado), em vez de
sumir; (3) nova caixa **"Itens Não Realizados"** fora do Resumo Financeiro, com a soma dos
desmarcados — e **só** quando houver algum.

**Feito:**
- **Altura das linhas:** removido o `opacity-45` da `<tr>` (opacidade na linha + filtro
  removendo linhas eram os suspeitos da distorção na captura) e removido o `data-fora` e o
  filtro correspondente — as linhas agora são **sempre** capturadas. O desmarcado troca só
  cor/decoração: descrição e valor em `text-slate-400 line-through` (não mexe em métrica de
  layout). Regra `@media print [data-fora]` também removida.
- **Caixa "Itens Não Realizados":** novo `itensNaoRealizados(summary, selecionados)` em
  `quoteLogic.ts` (puro; devolve itens + total). Renderizada **dentro do documento**, depois do
  Resumo Financeiro, em vermelho claro, com cada item riscado e `Total Não Realizado:`; some
  quando todos estão marcados.
- Testes: **26** (caso do total dos não realizados + UI: caixa aparece ao desmarcar, some ao
  remarcar, e não existe com tudo marcado).

**Lição:** para "apagado" em documento que vira imagem, usar **cor de texto** (não `opacity`
na linha) e **nunca** filtrar a linha inteira — o html-to-image captura a tela e pequenas
diferenças de estilo podem alterar a métrica das linhas.

<a id="v00300"></a>
## 2026-09-24 — Interface a 75% + caixinhas para escolher os itens (v0.3.0)

**Pedidos:** (1) a interface ficava confortável só com o Chrome a 75% → deixar o app já nesse
tamanho (fonte, campos etc.); (2) caixinhas ao lado dos itens para marcar/desmarcar — só as
marcadas entram no orçamento.

**Feito (1) — escala 75% sem tocar no documento de saída:**
- `index.css`: `.ui-compacta { zoom: 0.75 }`. Aplicada **por seção** (header, grade de
  entrada, cartão de resumo, botões da tabela e **painel** do histórico). O
  `#printable-quote` fica **fora** de propósito: o PNG que vai ao cliente não muda.
- `main` → `max-w-[1050px] px-[30px]` (1400/0.75 e 40/0.75) para o conteúdo ocupar a mesma
  largura/posição que o usuário via com o navegador a 75%. Gaps externos ajustados
  (`pt-8`, `mt-14`, `space-y-8`, `pb-24`).
- No modal, o zoom foi no **painel**, não no overlay `fixed inset-0` (evita quirks de
  `position: fixed` + `zoom`); `max-h-[85vh]` dentro do zoom fica ~64vh físicos — ok.

**Feito (2) — seleção de itens:**
- `recalcularComSelecao(summary, selecionados)` em `quoteLogic.ts` (pura e testada): deriva as
  peças da revisão (`totalPecasGeral − soma das peças adicionais`) e refaz peças/serviços/
  desconto/líquido/adicional só com os marcados. `items` continua completo para a tabela.
- `App`: estado `selecionados: Set<number>` (reset para todos ao processar/abrir do
  histórico); cartões e tabela usam o resumo recalculado.
- `QuoteTable`: checkbox na célula "Item" (`data-ui="1"`), linha desmarcada com `opacity-45` +
  riscado e `data-fora="1"`.
- **Tirar do PNG/impressão:** `print:hidden` **não** resolve a captura (html-to-image é da
  tela, não de impressão) → usados `data-fora`/`data-ui` + regra `@media print { [data-fora],
  [data-ui] { display:none } }` **e** `filter` no `toPng` (ignora esses nós). O PNG sai
  exatamente como antes quando tudo está marcado.

**Testes: 25** (3 novos do recálculo + 1 de UI desmarcando um item e vendo o total cair).

**Gotcha:** `Set` no estado do React → sempre criar um `new Set(prev)` ao alternar; mutar o
mesmo Set não re-renderiza.

<a id="v00205"></a>
## 2026-09-24 — Pesquisar no histórico por data ou placa (v0.2.5)

**Pedido:** botão de busca no histórico (entre "Restaurar backup" e "Limpar tudo") por **data
ou placa**.

**Feito:**
- `filtrarHistorico(lista, termo)` + `normalizarBusca` em `utils/historico.ts`: compara em
  **maiúsculas sem separadores** (`/[^A-Z0-9]/`), então `24/09`, `2026` e `abc-1d23` funcionam;
  termo vazio devolve tudo. Lógica fora do componente → testável.
- `HistoryModal`: botão **Pesquisar** (azul quando ativo) revela um campo com lupa e ✕; filtra
  ao digitar; mostra `N de M`; "Nenhum orçamento encontrado." quando não bate; a busca é
  resetada ao abrir/fechar. Backup/limpar continuam agindo no histórico **inteiro** (não no
  filtro).
- Testes: **21** (casos de `filtrarHistorico` + teste de UI do modal pesquisando por placa e
  por data).

**Gotcha:** no teste de UI, **não** usar `adicionarAoHistorico` para semear datas — a função
gera `id`/`criadoEm` próprios (sempre "agora"). Para testar busca por data, gravar direto no
`localStorage["orcamentos_historico_v1"]` com os registros desejados.

<a id="v00204"></a>
## 2026-09-24 — Sem espaço acima dos campos da direita (v0.2.4)

**Pedido:** remover o espaço acima de Total Revisão, Peças na Revisão, etc. (a v0.2.3 já tinha
compactado os inputs, mas ainda sobrava respiro).

**Feito:**
- `NeonCard` ganhou o prop opcional **`compact`** (`px-6 py-4` no cabeçalho e `px-6 py-4` no
  conteúdo, em vez de `px-8 py-6`/`p-8`). Usado só no card **APROVADO E DESCONTO**.
- No card direito, grupos de campos de `space-y-4` → **`space-y-2`**.
- `compact` é opcional (default `false`) — os cards da esquerda e o resumo ficam como eram.

**Gotcha:** para reduzir espaçamento de um card só sem mexer nos outros, prop com default é
melhor que alterar o `NeonCard` global (o mesmo componente veste as 3 seções da esquerda).

<a id="v00203"></a>
## 2026-09-24 — Campo Placa (só no histórico) + card direito compacto (v0.2.3)

**Pedido:** (1) campo de **placa** abaixo de Parcelas; (2) a placa aparece **apenas no
histórico**, depois da quantidade de itens; (3) reduzir a altura/aproveitar melhor o espaço dos
campos da direita (Total Revisão, Peças na Revisão, Desconto, Parcelas).

**Feito:**
- `placa` no `App.tsx` (input `uppercase`, `maxLength={8}`, placeholder `Ex.: ABC1D23`); salva
  `placa: placa.trim()` no histórico e restaura ao "Abrir". **Não** entra no `QuoteTable`/PNG.
- `HistoryModal`: linha `data · N itens · PLACA` (placa em âmbar; some se vazia).
- `OrcamentoSalvo.placa?: string` (opcional → histórico antigo segue ok) e placa incluída no
  `mesmosDados`: mesma placa substitui o topo (evita duplicar), placa diferente = **outro
  registro** (não deixa um carro sobrescrever o outro).
- Card direito compacto: `space-y-6`→`space-y-4`, `space-y-2`→`space-y-1`, inputs
  `p-5 text-2xl`→`px-4 py-2.5 text-xl`, ícone `%` 24→20/`right-6`→`right-4`, botão
  `py-6 mt-6 text-xl`→`py-4 mt-2 text-lg`. Testes: 19.

**Gotcha:** ao comparar registros do histórico, placa vazia (`undefined`/`''`) tem de ser
equivalente — usar `(a.placa ?? '') === (b.placa ?? '')`, senão todo registro antigo (sem o
campo) pareceria diferente após a atualização.

<a id="v00202"></a>
## 2026-09-24 — Histórico: nº de itens + fonte maior (v0.2.2)

**Pedido:** na tela do Histórico, fonte um pouco maior e, ao lado de data/hora, o **número de
itens** do orçamento.

**Feito:**
- `OrcamentoSalvo.numItens?: number`; `retratoDoResumo` agora grava `items.length`. Registros
  antigos (sem o campo) caem no fallback `contarItensDaDescricao()` (conta linhas que começam
  com número — mesmo critério do parser).
- `HistoryModal`: data/hora 11px → **13px** com `· N itens` em azul; descrição `text-sm` →
  `text-base`; linha Revisão/Peças/Serviços/Líquido `text-xs` → `text-sm` (valor do líquido
  `text-base`).
- Testes: 18 (novo caso de `contarItensDaDescricao` + smoke conferindo `numItens: 3` salvo).

**Gotcha:** o campo é **opcional** de propósito — o histórico já salvo no navegador do usuário
não tem `numItens`; sem o fallback a lista mostraria "undefined" após a atualização. Sempre que
adicionar campo ao registro do histórico, prever o fallback dos dados antigos.

<a id="v00201"></a>
## 2026-09-24 — Fonte igual à do AI Studio: Inter + JetBrains Mono embutidas (v0.2.1)

**Problema:** o `.html` saía com a fonte padrão do Tailwind (Segoe UI no Windows), diferente
do AI Studio. **Causa:** a fonte não estava nos componentes — vinha do `index.html`/CSS base,
que não tínhamos.

**Descoberta (index.html do AI Studio):** `body { font-family: 'Inter', sans-serif }`,
`.font-mono-data { font-family: 'JetBrains Mono', monospace }`, fundo `#020617`,
`::selection` azul e `.no-print` no print — com as fontes carregadas por `<link>` do Google
Fonts (Inter 400/700/900 + JetBrains Mono 400/700) e Tailwind via **CDN**.

**Fix (offline, sem CDN):**
- `npm i @fontsource/inter @fontsource/jetbrains-mono` + `@import "@fontsource/inter/latin-400.css"`
  (e 700/900) / `@import "@fontsource/jetbrains-mono/latin-400.css"` (e 700) no `src/index.css`.
  O Vite inlineia os woff2 em **base64** (por causa do `assetsInlineLimit` alto) → continua
  arquivo único e abre sem internet.
- `index.css` replicou a base do original: `body` Inter + `#020617`, `.font-mono-data`,
  `::selection`, `.no-print` e `@media print` com fundo branco.
- Build passou de 294,67 kB → **646,94 kB** (gzip 354 kB) com 5 pesos de fonte em woff2+woff
  embutidos. Aceitável para uso local.

**Gotcha:** `font-mono` do Tailwind (textarea do orçamento) continua sendo o stack do sistema
(Consolas no Windows) — é o mesmo comportamento do original (o `index.html` só definia
`.font-mono-data`, que os componentes não usam). Se o `index.css` do AI Studio (ainda não
recebido) sobrescrever `font-mono`, aí embutimos/trocamos para JetBrains.

<a id="v00200-1"></a>
## 2026-09-24 — Publicação (repo público + Release) — v0.2.0

**Feito:** repo público **`viniciostristao1/orcamento-web`** criado e código enviado
(`gh repo create ... --source=. --push`). Release **`v0.2.0`** com **dois assets**:
`Orcamento-v0.2.0.html` (nome com versão, escolha do usuário) e `Orcamento.html`
(nome estável, para o link fixo). Links verificados (200):
- Página: `https://github.com/viniciostristao1/orcamento-web/releases/latest`
- Arquivo: `https://github.com/viniciostristao1/orcamento-web/releases/latest/download/Orcamento.html`

**Gotcha:** no `file://`, o `localStorage` é atrelado à origem do navegador — abrir sempre o
**mesmo caminho/arquivo** mantém o histórico; trocar o nome do arquivo pode perdê-lo (por isso
o asset de nome estável + o backup JSON).

<a id="v00200"></a>
## 2026-09-24 — Componentes reais + Exportar PNG + Histórico (v0.2.0)

**Feito:**
- `components/QuoteTable.tsx` e `components/NeonCard.tsx` colados 1:1 do AI Studio. Dependência
  nova: **`html-to-image`** (o export PNG já existia no app original: botão "BAIXAR IMAGEM
  (ALTA QUALIDADE)", `pixelRatio: 3`, `backgroundColor: #ffffff`).
- `tw-animate-css` instalado e importado no `index.css` para as classes `animate-in fade-in
  zoom-in-95` (do `tailwindcss-animate`) continuarem funcionando no Tailwind 4.
- **Histórico** (`utils/historico.ts` + `components/HistoryModal.tsx`): salva a cada
  "Processar Tudo" em `localStorage["orcamentos_historico_v1"]` (máx. 100; **substitui** se o
  último tiver dados idênticos — não duplica), lista (mais recente primeiro), abre de volta
  (recalcula a partir dos textos), excluir, limpar tudo e **backup/restaurar JSON** (merge por
  `id`). Botão "Histórico" no header; modal `print:hidden` → **não aparece no PNG impressão**.
- Testes: **17** (`quote_logic` 11 · `historico` 4 · `app_smoke` 2 em jsdom). O smoke renderiza
  o App, clica em "Processar Tudo" e confere os valores na tela + o registro salvo no
  localStorage. Build único: 294,67 kB.

**Gotchas:**
- `localStorage` funciona no `file://` do Chrome, mas some se limpar dados do navegador → por
  isso o **backup JSON** é obrigatório.
- `baixarBackup` usa `URL.createObjectURL` (não roda no jsdom; por isso o teste cobre só
  adicionar/remover/importar).
- Em `html-to-image`, o nó capturado é `#printable-quote` (o documento branco) — os botões
  ficam fora dele, então não saem na imagem.

<a id="bloco-2026-09-24-quotelogic-integrado-testes-de-logica-exemplo-hil"></a>
## 2026-09-24 — quoteLogic integrado + testes de lógica (exemplo Hilux)

**Feito:** `src/utils/quoteLogic.ts` colado **1:1** do AI Studio (parse de número BR, ajustes
manuais, agrupamento por ID, desconto **só em peças**, parcelas). `types.ts` provisório
(inferido do uso) até o original chegar. Testes com **vitest**: `tests/quote_logic.test.ts`,
11 casos, usando o exemplo que já vinha embutido no `App.tsx`.

**Resultado do exemplo (conferência):** peças **R$ 2.821,94** · serviços **R$ 1.573,93** ·
desconto 5% **R$ 141,10** · líquido **R$ 4.254,77**.
Itens: `01 PASTILHAS DE FREIO DIANT + RETIFICA DOS DISCOS` (peças 1.438,24 / serviço 764,80),
`02 HIGIENIZAÇÃO DO AR CONDICIONADO` (peças 209,60) e `03 BORRACHA DAS PALHETAS`
(peças 174,10 / serviço 42,90). `npm run typecheck` e `npm run build` limpos (build único
254,86 kB).

**Gotchas:**
- `parseBrazilianNumber` **prioriza o formato BR quando há vírgula**: `"1,799.75"` vira
  `1,79975` (o comentário da própria função assume BR). O teste registra o comportamento real
  — **não "corrigir" sem pedido**; as entradas do PDF vêm no formato BR.
- `npm test` = **vitest** (roda TS direto; `node --test` do Node 20 não roda TS).
- Ajuste manual soma em **peças** do ID: `valoresPorItem[id].pecas += extra` (mesmo para
  serviço — comportamento do app original, mantido).
- Descrição: `removerPalavras` tira `TR `/`TROCAR `/`TROCA ` e `substituicoesCondicionais`
  normaliza `OXI`, `RET`, pastilhas etc. — é aí que o texto "bonito" da saída é montado.

<a id="bloco-2026-09-24-scaffold-do-projeto-web-build-de-arquivo-unico-ba"></a>
## 2026-09-24 — Scaffold do projeto web + build de arquivo único (base do AI Studio)

**Contexto:** app gerado no Google AI Studio (React+TS+Tailwind+lucide-react) que gera
orçamentos a partir de dois textos colados; o usuário quer rodar **local no Chrome** e
**exportar PNG** para mandar no WhatsApp. Sem IA, sem servidor.

**Feito:**
- Projeto criado com Vite (`react-ts`) em `/root/orcamento_web`: React 19, Vite 8, TS 6,
  `oxlint`, Tailwind 4 (`@tailwindcss/vite`) e `lucide-react`.
- `src/App.tsx` = tela original do AI Studio (copy/paste fiel).
- `vite.config.ts` com `vite-plugin-singlefile` + `base: './'` + `cssCodeSplit: false` →
  **`dist/index.html` único** (CSS+JS embutidos). Build de teste: 253 kB, **0 scripts/styles
  externos**.
- Stubs temporários (`types.ts`, `utils/quoteLogic.ts`, `components/NeonCard.tsx`,
  `components/QuoteTable.tsx`) só para validar o pipeline até colar os arquivos reais.
- `.gitignore` (node_modules/dist) e docs (`AGENTS.md` + este arquivo).

**Gotchas / decisões:**
- O template Vite atual liga `verbatimModuleSyntax`, `noUnusedLocals`, `noUnusedParameters` e
  `erasableSyntaxOnly` — o código do AI Studio usa `import { QuoteSummary }` (tipo) e imports
  não usados (`X`, `Calculator`), o que **dá erro no `tsc`**. Solução: relaxar essas flags no
  `tsconfig.app.json` e deixar `npm run build` = **`vite build`** (sem `tsc`), com
  `npm run typecheck` separado. Assim o código original entra 1:1.
- `file://` no Chrome: script inline funciona; **qualquer** asset externo (CDN/fonte/imagem
  remota) quebra offline. Regra do projeto: tudo embutido.
- Tailwind 4 não tem `scrollbar-hide`; virou `@utility scrollbar-hide { &::-webkit-scrollbar {...} }`
  no `index.css` (classe usada no textarea do orçamento).
- Export do AI Studio: o usuário não achou "exportar tudo"; a migração está sendo feita por
  **colagem arquivo a arquivo** no chat.
- **Decisão do usuário:** exportar em **PNG** (não PDF/Excel) — é o formato que ele manda no
  WhatsApp. Histórico deve ser salvo a cada "Processar Tudo".
