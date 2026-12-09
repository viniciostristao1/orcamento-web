---
name: publicar-orcamento
description: Publica uma versão nova do Gerador de Orçamentos (/root/orcamento-web) com todas as checagens — cópia da versão anterior em /root/backups/, typecheck, lint, suíte inteira 1×, build autocontido, versão sincronizada, APRENDIZADOS, docs, commit+push (sem rebase), Release com Orcamento.html e conferência do link fixo e do selo no arquivo servido. Usar SÓ quando o usuário disser "pode executar" para publicar aquela versão (ou pedir "publica", "solta a versão", "manda o link"). Não usar sem essa autorização (nesse caso: commit local e parar) nem para mudança só de documentação/skills/scripts (essa é só commit+push).
---

# Publicar versão — Gerador de Orçamentos

Fonte da verdade: `AGENTS.md` §1 e §4, `OPERACAO.md` §1 e `PROTOCOLO_VPS.md`. Este roteiro executa os três.
**Outra IA também trabalha no projeto** e não lê esta skill: se mudar algum passo aqui,
mudar igual no `OPERACAO.md` (e vice-versa) no mesmo commit. Começar com `git pull`.

## Portão (autorização)
- **Só publicar com o "pode executar" do usuário, para aquela versão** — a próxima pede de novo. Sem isso:
  commit **local** e parar. (Substitui a regra antiga "publicar sem perguntar".)
- **Sem rebase.** Nunca publicar com checagem vermelha. Checagens seguem o `PROTOCOLO_VPS.md` (uma por vez).

## 0. Pré-voo
0. **Cópia da versão anterior** (antes de qualquer coisa): `gh release download vANTERIOR -p Orcamento.html
   -O /root/backups/Orcamento-vANTERIOR.html --clobber`, conferir o selo (`grep -c "ANTERIOR" ...` = ≥1) e
   acrescentar a linha na lista do `OPERACAO.md` §2. Dizer ao usuário **onde ficou**.
1. `cd /root/orcamento-web && git status --short` — só o que deve entrar. Se aparecer PDF,
   PNG ou print de cliente fora de `ideias/`/`src/`: **parar** (repo público; amostras vão em `amostras/`).
2. Última versão publicada: `gh release list -L 1`. A nova (`V`) tem que ser maior.
   Correção = patch (0.226.1); funcionalidade/layout = minor (0.227.0).
3. Procurar dado real no diff: `git diff | grep -nE '[0-9]{3}\.[0-9]{3}\.[0-9]{3}-[0-9]{2}|@(gmail|hotmail|yahoo|outlook)'`
   → tem que vir vazio.

## 1. Checagens (uma de cada vez — VPS compartilhada)
1. `npm run typecheck` — zero erro.
2. `npm run lint` — zero **erro** (warnings `set-state-in-effect` são aceitos).
3. Suíte inteira **uma vez**, em segundo plano com log: `nohup npm test > /tmp/orc-suite.log 2>&1 &` (~300–365 s;
   um `timeout 590` já a matou sob carga) e esperar "Tests  N passed" no fim do log. Se falhar **um** teste de tela
   por tempo, rodar de novo **uma** vez; se falhar de novo, é bug: parar e corrigir.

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
  Passou de ~10 entradas / 700 linhas? **Arquive as mais antigas** (texto + `<a id>` + linha do índice) no arquivo
  da faixa em `docs/aprendizados/`, depois de passar o que ainda vale para o `AGENTS.md` §2 ("Armadilhas que valem hoje").
- **Lição aplicada:** erro/armadilha nova → 1 linha curta no `AGENTS.md` §2 "Armadilhas que valem hoje" (mudou a
  lógica da geração → §2 "Lógica da geração") no **mesmo commit** — o diário guarda só o detalhe.
- Decisão nova do usuário → 1 linha em `DECISOES.md` **na seção do tema** (o fim do arquivo é "Revogadas"; decisão
  revertida → mover a antiga para lá).
- Pendência aberta/fechada → `PENDENCIAS.md`.
- Mudou estrutura, aba, comando, chave do localStorage ou fluxo → atualizar `AGENTS.md` (e o **§7 Estado atual**).

## 5. Commit + push
`git add -A && git commit -m "vV: <resumo curto>" && git push` (**sem rebase**)
(terminar a mensagem com a linha de atribuição do Claude quando houver.)

## 6. Release (sempre os DOIS arquivos)
```bash
cp dist/index.html /tmp/Orcamento-vV.html && cp dist/index.html /tmp/Orcamento.html
gh release create vV /tmp/Orcamento-vV.html /tmp/Orcamento.html -t "Orçamentos vV" -n "<o que mudou, em linguagem do usuário>"
```

## 7. Conferir e entregar
- `curl -sIL -o /dev/null -w '%{http_code}\n' https://github.com/viniciostristao1/orcamento-web/releases/latest/download/Orcamento.html` → `200`.
- `gh release view vV --json assets -q '.assets[].name'` → os dois arquivos.
- **Selo no arquivo servido:** `curl -sL <link fixo> -o /tmp/servido.html && grep -c "V" /tmp/servido.html` ≥ 1.
- `git status -sb` limpo e sincronizado; nenhum `vite`/`vitest`/`chrome-headless` rodando.
- Responder ao usuário: versão, o **link fixo** acima ("baixe e substitua o arquivo na mesma pasta, para manter
  os dados"), **onde ficou a cópia da versão anterior** e **o que testar**.

## Se algo der errado depois de publicar
Ver `OPERACAO.md` §2 (rollback: `gh release edit vBOA --latest`) e §3 (tabela de erros).

## Nunca
- Publicar sem o "pode executar" daquela versão; rebase; publicar sem a cópia da versão anterior.
- Subir só `Orcamento-vX.Y.Z.html` (falta o `Orcamento.html` estável → o link fixo quebra).
- Mexer nos dados do usuário (localStorage) para "consertar" algo.
