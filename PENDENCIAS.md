# PENDÊNCIAS

> O que está em aberto. Ao fechar um item, mover para "Fechadas" com a data/versão.
> Ideias de layout já avaliadas ficam em `ideias/` (não são pendência).

## Abertas

### Funcionalidade
- **Ponte com o chat (v0.264.0, em teste, não publicada):** falta ele abrir a versão, colar o código e confirmar que a rede da empresa deixa passar.
- **Prospectar no HSV (em teste, não publicada):** o usuário confirmou em 30/12/2026 no HSV real (extensão 0.2.1, com a confirmação); falta ele aprovar o visual da 0.2.2, testar um cliente vencido (WhatsApp), responder se quer lembrete 7 dias depois da mensagem, e as fotos do NBS tiradas pela extensão, para a etapa de ler nome, chassi e telefone da aba Cliente > Telefones.
- **Mensagem pronta do lembrete de Revisão (v0.262):** falta o usuário dizer se o WhatsApp do Windows abre com o texto escrito.
- **Orçamento do Átria (v0.261, em teste):** o usuário confirmou em 29/12/2026 no Átria de verdade (extensão 0.1.1): botão, PDF, telefone e imagem copiada. Falta ele dizer se o WhatsApp do Windows abre direto e se o Ctrl+V cola.
- **Temas claros (Duna, Latte): textos claros que somem** — na lista da Revisões o nome do cliente é
  `text-white` (quase invisível) e o modelo do carro `text-amber-400`; os avisos em `text-amber-400` (lembretes, linhas
  ignoradas, "Desatualizado") também ficam fracos. O Colheita já corrige isso no CSS do próprio tema; nos outros, só com o
  OK do usuário (muda a aparência de temas já em uso). Duna corrigido em 11/12/2026 (v0.255.0); o Latte usam as mesmas
  classes sem correção no CSS (conferir no Chrome ao corrigir).

- **Copiar imagem (v0.252): confirmar no Chrome do usuário** que o botão / Alt+C cola a imagem no WhatsApp Web com Ctrl+V — o Chrome headless não testa a área de transferência. Se não colar, o app avisa para usar "Baixar imagem".

- **"Novo orçamento manual" não limpa `ajustesManuais`, `revDesc`/`revDados`** — o registro novo sai com ajustes zerados, mas os campos em tela mantêm o valor anterior (só vale o digitado seguinte ao gerar). Observado em 30/11/2026 (v0.228); sem mexer por enquanto, a pedido do usuário.

- **Números na fonte serifada (Fraunces, old-style) fora dos cartões** — levantados na v0.237, aguardando decisão do usuário: título do mês no Calendário ("DEZEMBRO 2026"); títulos "PASSAGENS (ÚLTIMAS 3 DE N)" e "LISTA DE PREVISÕES (N)" em Revisões. Só aparecem nos temas serifados.

- **Revisões: "Adicionar à lista" com nome e telefone vazios** — hoje o item entra sem nome/telefone (uma linha "sem nome"). Decidir com o usuário se o botão deve exigir os dois campos. Visto em 03/12/2026 (v0.245).

- **Revisões: causa exata do relato "não entra na lista"** — o usuário relatou (03/12/2026) que mesmo após borracha → colar → ▶ → nome e telefone o item não aparecia. Na v0.245 ficou visível/avisado (fora da DATA INICIAL, em CONTATADOS, memória cheia). Se continuar, pedir o texto do aviso que o botão mostra.

### Manutenção (podem esperar)
- **Atualizar dependências menores** — `npm outdated` em 30/11/2026: lucide-react 1.48→1.84,
  vite 8.3→8.4, oxlint 1.85→1.95, tailwind 4.3.3→4.3.5, react 19.3.0→19.3.1 etc. Sem urgência.
  TypeScript 7 (versão maior) **não** atualizar sem testar à parte.
- **Cópias antigas no GitHub** — depois da limpeza do histórico (30/11/2026), commits antigos
  ainda podem abrir por link direto (SHA) até o GitHub fazer a limpeza interna. Para apagar na
  hora: pedir ao Suporte do GitHub ("remove cached views / sensitive data") citando o repo.

## Fechadas
- 10/12/2026 (v0.254.0) — Ajustes do Colheita: tabelas de Dados sem negrito; setas e "Hoje" do Calendário, botões do topo e os 5 do cabeçalho do CLAUDE no preto do tema (campos do CLAUDE no negrito original, a pedido); **COPIAR PNEUS recolhível** pela seta (todos os temas). Publicado com o "pode executar" do usuário, depois da galeria antes × depois.
- 10/12/2026 (v0.253.0) — Tema **Colheita (claro)** (estilo Getharvest) publicado, depois da prévia com fotos Duna × Colheita aprovada pelo usuário.
- 09/12/2026 (v0.252.0) — Gerar depois de fechar e reabrir o app DUPLICAVA o orçamento (o vínculo com o registro se perdia); linha excluída no PNG sumia ao reabrir (a prévia salva nunca era lida); "+" apertado antes de fechar o app era esquecido.
- 09/12/2026 (v0.251.0) — Desconto em Peças vazio virava "NaN" no GERAR (agora vale 0%). Também: "1.600" lido como 1,60; total/soma da lista entrando como item; data antiga no documento ao regerar (validade vencida); histórico de 100 cortando lembretes em silêncio.
- 02/12/2026 — `APRENDIZADOS.md` enxugado (6.594 → ~200 linhas; histórico em `docs/aprendizados/`), `DECISOES.md` com seção "Revogadas", AGENTS com "Armadilhas que valem hoje" e tabela do layout de Orçamentos.
- 01/12/2026 (v0.241.0) — RESUMO LÍQUIDO movido para o centro (entre CLAUDE e SISTEMA), 4 cartões numa linha.
- 01/12/2026 (v0.240.0) — Desconto em Peças (%) foi do CLAUDE para o RESUMO LÍQUIDO + play que calcula DESC. e VALOR LÍQUIDO.
- 01/12/2026 (v0.239.0) — Prévia do orçamento de volta a 404px (a v0.238 a tinha aumentado para 457px); o centro ficou com a sobra do MENU DADOS.
- 01/12/2026 (v0.238.0) — Play do Tire Flyer mais alto que o GERAR ORÇAMENTO (68 × 48px CSS) → mesma constante; MENU DADOS com espaço vazio à direita → 124px, largura para a prévia.
- 01/12/2026 (v0.237.0) — Números dos cartões do RESUMO LÍQUIDO e da PRÓXIMA REVISÃO saíam com serifa e dígitos old-style (Fraunces) nos temas serifados.
- 01/12/2026 (v0.236.0) — Tire Flyer: borracha limpa também o CONTATO (histórico intacto); Calendário sem hora na etiqueta; CLAUDE com os 4 campos numa fileira (card 94px CSS mais baixo); coluna da direita 386 → 404px.
- 01/12/2026 (v0.235.0) — Revisões: ritmo sem "último", cartões mais baixos, play na altura do Adicionar, coluna esquerda mais estreita; Calendário com contagem na legenda; Histórico no CLAUDE.
- 01/12/2026 (v0.234.0) — Revisões: nome do cliente na largura pedida (~18–19 letras), modelo mais largo, cartões da PRÓXIMA REVISÃO numa linha, PASSAGENS abaixo, HSV 1 linha mais baixo.
- 01/12/2026 (v0.233.0) — Nome do cliente muito cortado na lista de Revisões ("CLECIO L…"): coluna de 118px → 280px; hora do lembrete saiu de Ações; card renomeado para HSV.
- 01/12/2026 (v0.231.0) — Voto V/P/X no modo CLAUDE criava cópia em vez de marcar o original (agora marca o registro da tela). Tabela de Revisões rolava em 1280–1920 (agora largura fixa de 854px).
- 30/11/2026 — Dados de clientes (PDFs, prints, nomes e CPF nos testes) removidos do repo
  público e de todo o histórico; `AGENTS.md` reescrito; criados `OPERACAO.md`, `DECISOES.md`,
  este arquivo e a skill `publicar-orcamento`; título duplicado da v0.223.0 no APRENDIZADOS corrigido.
- Pendências antigas do AGENTS antigo (§8: "usuário testar no Chrome", "conferir index.css do AI
  Studio") — obsoletas: o app está em uso real desde então.
