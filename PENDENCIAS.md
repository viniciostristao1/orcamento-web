# PENDÊNCIAS

> O que está em aberto. Ao fechar um item, mover para "Fechadas" com a data/versão.
> Ideias de layout já avaliadas ficam em `ideias/` (não são pendência).

## Abertas

### Funcionalidade
- **v0.231.0 pronta e NÃO publicada** (01/12/2026): campo único + tabela fixa. Falta o "pode executar" do usuário e o OK sobre o RESUMO LÍQUIDO (sem peças, o desconto não incide mais na revisão).
- **Voto V/P/X no modo CLAUDE cria cópia** em vez de marcar o original quando algo muda depois de gerar (ex.: digitar o WhatsApp) ou ao votar num registro antigo aberto do histórico (reproduzido em 01/12/2026; ver APRENDIZADOS v0.231 preparo). Correção proposta: o voto grava no registro da tela com o conteúdo congelado da geração. Aguardando OK do usuário.
- **"Novo orçamento manual" não limpa `ajustesManuais`, `revDesc`/`revDados`** — o registro novo sai com ajustes zerados, mas os campos em tela mantêm o valor anterior (só vale o digitado seguinte ao gerar). Observado em 30/11/2026 (v0.228); sem mexer por enquanto, a pedido do usuário.

### Manutenção (podem esperar)
- **Atualizar dependências menores** — `npm outdated` em 30/11/2026: lucide-react 1.48→1.84,
  vite 8.3→8.4, oxlint 1.85→1.95, tailwind 4.3.3→4.3.5, react 19.3.0→19.3.1 etc. Sem urgência.
  TypeScript 7 (versão maior) **não** atualizar sem testar à parte.
- **Cópias antigas no GitHub** — depois da limpeza do histórico (30/11/2026), commits antigos
  ainda podem abrir por link direto (SHA) até o GitHub fazer a limpeza interna. Para apagar na
  hora: pedir ao Suporte do GitHub ("remove cached views / sensitive data") citando o repo.
- **`APRENDIZADOS.md` grande** (~350 KB) — dividir por faixa de versões só se ficar difícil de
  usar; o índice no topo resolve por enquanto.

## Fechadas
- 30/11/2026 — Dados de clientes (PDFs, prints, nomes e CPF nos testes) removidos do repo
  público e de todo o histórico; `AGENTS.md` reescrito; criados `OPERACAO.md`, `DECISOES.md`,
  este arquivo e a skill `publicar-orcamento`; título duplicado da v0.223.0 no APRENDIZADOS corrigido.
- Pendências antigas do AGENTS (§8: "usuário testar no Chrome", "conferir index.css do AI
  Studio") — obsoletas: o app está em uso real desde então.
