---
name: publicar-orcamento
description: Publica uma versão nova do Gerador de Orçamentos (/root/orcamento-web) com todas as checagens — typecheck, lint, testes, build autocontido, versão sincronizada, APRENDIZADOS, docs, commit+push, Release com Orcamento.html e conferência do link fixo. Usar ao terminar uma mudança aprovada no app ("publica", "solta a versão", "manda o link") ou quando o fluxo do AGENTS.md chegar na entrega. Não usar para mudança só de documentação (essa é só commit+push).
---

# Publicar versão — Gerador de Orçamentos

Fonte da verdade: `AGENTS.md` §5 e `OPERACAO.md` §1. Este roteiro executa os dois.
**Outra IA também trabalha no projeto** e não lê esta skill: se mudar algum passo aqui,
mudar igual no `OPERACAO.md` (e vice-versa) no mesmo commit. Começar com `git pull`.
Regra do usuário: **toda entrega de mudança no app termina em commit + push + Release + link,
sem perguntar** (só segurar se ele pediu para esperar). Nunca publicar com checagem vermelha.

## 0. Pré-voo
1. `cd /root/orcamento-web && git status --short` — só o que deve entrar. Se aparecer PDF,
   PNG ou print de cliente fora de `ideias/`/`src/`: **parar** (repo público; amostras vão em `amostras/`).
2. Última versão publicada: `gh release list -L 1`. A nova (`V`) tem que ser maior.
   Correção = patch (0.226.1); funcionalidade/layout = minor (0.227.0).
3. Procurar dado real no diff: `git diff | grep -nE '[0-9]{3}\.[0-9]{3}\.[0-9]{3}-[0-9]{2}|@(gmail|hotmail|yahoo|outlook)'`
   → tem que vir vazio.

## 1. Checagens (uma de cada vez — VPS compartilhada)
1. `npm run typecheck` — zero erro.
2. `npm run lint` — zero **erro** (warnings `set-state-in-effect` são aceitos).
3. `npm test` — tudo verde. Se falhar **um** teste de tela por timeout, rodar de novo **uma**
   vez; se falhar de novo, é bug: parar e corrigir.

## 2. Versão
- `package.json` → `"version": "V"` e `src/utils/versao.ts` → `VERSAO = 'V'`.
- `npx vitest run tests/versao.test.ts` para confirmar.

## 3. Build
- `npm run build`
- `grep -c '<script[^>]*src=' dist/index.html` e `grep -c '<link[^>]*rel="stylesheet"' dist/index.html`
  → os dois **0**. Diferente de 0 = algo externo entrou → parar.

## 4. Documentação (antes do commit)
- `APRENDIZADOS.md`: entrada nova no topo das entradas (`<a id="vXYZ00"></a>` +
  `## AAAA-MM-DD — título (vV)` com **Causa / Feito / Validação**) e linha no **Índice de versões**.
- Decisão nova do usuário → 1 linha em `DECISOES.md`.
- Pendência aberta/fechada → `PENDENCIAS.md`.
- Mudou estrutura, aba, comando, chave do localStorage ou fluxo → atualizar `AGENTS.md`.

## 5. Commit + push
`git add -A && git commit -m "vV: <resumo curto>" && git push`
(terminar a mensagem com a linha de atribuição do Claude quando houver.)

## 6. Release (sempre os DOIS arquivos)
```bash
cp dist/index.html /tmp/Orcamento-vV.html && cp dist/index.html /tmp/Orcamento.html
gh release create vV /tmp/Orcamento-vV.html /tmp/Orcamento.html -t "Orçamentos vV" -n "<o que mudou, em linguagem do usuário>"
```

## 7. Conferir e entregar
- `curl -sIL -o /dev/null -w '%{http_code}\n' https://github.com/viniciostristao1/orcamento-web/releases/latest/download/Orcamento.html` → `200`.
- `gh release view vV --json assets -q '.assets[].name'` → os dois arquivos.
- Responder ao usuário: versão, o que mudou (2–3 linhas), o **link fixo** acima e
  "baixe e substitua o arquivo na mesma pasta (para manter os dados)".

## Se algo der errado depois de publicar
Ver `OPERACAO.md` §2 (rollback: `gh release edit vBOA --latest`) e §3 (tabela de erros).
