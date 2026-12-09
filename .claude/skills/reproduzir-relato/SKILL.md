---
name: reproduzir-relato
description: Reproduz um erro relatado pelo usuário no Gerador de Orçamentos (lista do CLAUDE que "sumiu linha", valor errado, item sobrando ou duplicado, sobra no PNG, histórico que duplicou ou perdeu registro) ANTES de corrigir — transcreve com dados FICTÍCIOS mantendo a forma, roda o diagnóstico linha a linha (tests/diagnostico_lista.test.ts com LISTA_ARQ) na versão atual e na versão que o usuário tem (git show), escreve o teste que falha, corrige e registra a lição em 1 linha. Usar quando o usuário mandar print ou relato de erro na geração, na lista ou no histórico. Não usar para pedido de largura/altura (skill medir-layout) nem para publicar (skill publicar-orcamento).
---

# Reproduzir relato — Gerador de Orçamentos

Fonte da verdade: `AGENTS.md` §1 (repo PÚBLICO, dinheiro), §2 ("Lógica da geração" e "Armadilhas"), §3
(verificação) e §5 ("Lição aplicada"). Se divergir, vale o `AGENTS.md` e esta skill é corrigida na hora.

**Por que existe:** o relato chega como print ou frase ("sumiu a primeira linha", "o valor saiu 1,60").
Corrigir "no olho" já errou o diagnóstico (v0.248, v0.249). Reproduzir primeiro transforma o relato num
teste — e o erro só acontece uma vez.

## 0. Regras
- **Repo PÚBLICO:** nada do print vai ao git. Transcrever trocando nome, placa, telefone, chassi e Nº por
  fictícios (`CLIENTE TESTE`, `TST1A23`), mas **manter a FORMA**: TAB × espaço, "R$", pontos e vírgulas,
  linhas vazias, a ordem. O erro mora na forma.
- Arquivos de trabalho ficam **fora do repo** (pasta temporária da sessão ou `/tmp/relato/`).
- Um comando pesado por vez (`PROTOCOLO_VPS.md`).
- Mudar cálculo de dinheiro: **avisar o usuário antes** (AGENTS §1). O teste-guarda
  `tests/contrato_dinheiro.test.ts` trava as leituras de valor e as contas.

## 1. Entender o relato
1. Onde (CLAUDE, SISTEMA, histórico, PNG, Revisões, Tire Flyer) e a sequência exata (gerou, ajustou, gerou de
   novo, "+", PDF novo, voltou ao último, votou V/P/X).
2. O que esperava × o que viu. **Qual versão ele usa** (selo `vX.Y.Z` no topo do app, se aparecer no print).
3. Reler o §2 "Lógica da geração": às vezes o "erro" é a regra (ex.: Gerar de novo refaz a prévia a partir
   da lista; edição feita no PNG se perde).

## 2. Lista do CLAUDE: diagnóstico linha a linha
Salvar a lista transcrita (fictícia) num arquivo fora do repo, com TAB de verdade onde havia TAB:
```bash
LISTA_ARQ=/tmp/relato/lista.txt npx vitest run tests/diagnostico_lista.test.ts
```
Sai `/tmp/relato/lista.txt.leitura.txt`: itens lidos (descrição e valor), soma, linhas com problema e o
motivo, linhas ignoradas e as linhas cruas (`⇥` = TAB, `·` = espaço sobrando no fim). Sem `LISTA_ARQ` o teste
fica pulado e não pesa na suíte.

**Na versão que o usuário tem** (quando ele ainda não atualizou):
```bash
git fetch --tags -q
git show vX.Y.Z:src/utils/quoteLogic.ts > src/utils/quoteLogic_antigo_tmp.ts
LISTA_ARQ=/tmp/relato/lista.txt LISTA_MODULO="$PWD/src/utils/quoteLogic_antigo_tmp.ts" npx vitest run tests/diagnostico_lista.test.ts
rm src/utils/quoteLogic_antigo_tmp.ts
```
O `rm` é obrigatório no mesmo bloco: o `.gitignore` tira a cópia do git, mas o `typecheck` a enxerga.
Leitura diferente entre as versões = já corrigido → a resposta é "atualize pelo link".

## 3. Fluxo de tela (gerar de novo, "+", histórico, voto V/P/X, desconto)
Reproduzir num teste de tela (jsdom) com `render(<App />)`, seguindo a sequência EXATA do relato. Modelo:
`tests/gerar_atualiza_no_lugar.test.tsx` (ajudantes `lista`, `ger`, `hist` e `dataDoc`).

## 4. Corrigir
1. Escrever o teste que **falha** com o caso fictício, no arquivo do tema (`lista_itens`, `contrato_dinheiro`,
   `gerar_atualiza_no_lugar`, `historico_limite`…). Ver falhar antes de mexer no código.
2. Corrigir o mínimo; ver passar; rodar os afetados (`npx vitest run <arquivos>`).
3. Conferir os vizinhos que a correção pode quebrar (ex.: nº do item × quantidade: "2 Pneus / 4 Velas"
   continua com as quantidades).
4. **Lição aplicada** (AGENTS §5): 1 linha no §2 "Armadilhas" (e em "Lógica da geração" se a regra mudou) no
   MESMO commit; o detalhe vai no `APRENDIZADOS.md`.
5. Publicar só com o "pode executar" (skill `publicar-orcamento`).

## 5. Responder ao usuário
Português simples: o que causou (1 frase), o que muda para ele, o que testar e o link (se publicou).
