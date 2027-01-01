# OPERAÇÃO — publicar, voltar versão e resolver erro

> Manual prático. Regras e contexto estão no [`AGENTS.md`](AGENTS.md) (§1 e §4). A skill
> `.claude/skills/publicar-orcamento/` executa a seção 1 com todas as checagens. Como rodar as
> checagens sem derrubar a VPS: [`PROTOCOLO_VPS.md`](PROTOCOLO_VPS.md).

**Onde fica o quê**
- Código: `/root/orcamento-web` → GitHub `viniciostristao1/orcamento-web` (**público**).
- Entrega ao usuário: **Releases** do GitHub. Cada uma tem `Orcamento-vX.Y.Z.html` + a cópia
  de nome estável `Orcamento.html`.
- **Link fixo do usuário** (sempre a Release marcada como *latest*):
  `https://github.com/viniciostristao1/orcamento-web/releases/latest/download/Orcamento.html`
- Não há CI: o build é feito à mão (`npm run build`).
- Os dados do usuário moram **só no Chrome dele** (localStorage do arquivo). No servidor, só a cópia da ponte com o
  chat, se ele a ligar ([`ponte/`](ponte/LEIA-ME.md)).
  O usuário precisa **substituir o arquivo na mesma pasta** para manter os dados.

---

## 1. Publicar uma versão

**Portão:** só publicar com o **"pode executar"** do usuário, para **aquela** versão (a próxima pede de
novo). Sem isso: commit local e parar. **Sem rebase.** Antes de tudo, a **cópia da versão anterior** em
`/root/backups/` (passo 0) — e dizer ao usuário onde ficou.

Pré-requisito: mudança pronta, `git status` só com o que vai entrar.

```bash
cd /root/orcamento-web
V=0.227.0                                   # versão nova (maior que a última tag)
ANT=0.226.0                                 # versão que sai de cena (a última publicada)

# 0) cópia da versão anterior (e conferir o selo); registrar a linha na lista do §2
gh release download v$ANT -p Orcamento.html -O /root/backups/Orcamento-v$ANT.html --clobber
grep -c "$ANT" /root/backups/Orcamento-v$ANT.html          # >= 1

# 1) checagens — um de cada vez (VPS compartilhada)
npm run typecheck
npm run lint                                 # só ERROS bloqueiam
nohup npm test > /tmp/orc-suite.log 2>&1 &   # ~300–365 s, em segundo plano (um `timeout 590` já matou a suíte
                                             # sob carga); esperar "Tests  N passed" no fim do log. Se cair 1
                                             # teste de tela, rodar de novo 1 vez (ver §3). Falhou de novo = NÃO publicar.

# 2) versão nos dois lugares
#    package.json  -> "version": "$V"
#    src/utils/versao.ts -> export const VERSAO = '$V';

# 3) build + conferir que é autocontido (as duas contagens devem dar 0)
npm run build
grep -c '<script[^>]*src=' dist/index.html
grep -c '<link[^>]*rel="stylesheet"' dist/index.html

# 4) registro: entrada nova no APRENDIZADOS.md (+ linha no índice do topo); passou de ~10 entradas/700 linhas →
#    arquivar as mais antigas em docs/aprendizados/ (regra no topo do APRENDIZADOS.md).
#    LIÇÃO APLICADA: erro/armadilha nova → 1 linha curta no AGENTS.md §2 "Armadilhas" (mudou a lógica da
#    geração → §2 "Lógica da geração") no MESMO commit. Decisão nova → DECISOES.md na seção do tema (o fim é "Revogadas").

# 5) commit + push
git add -A && git commit -m "v$V: <resumo>" && git push

# 6) Release (sempre os DOIS arquivos; mudou `extensao/`? Vai junto um Extensao-Atria.zip com a pasta `extensao-atria`)
cp dist/index.html /tmp/Orcamento-v$V.html
cp dist/index.html /tmp/Orcamento.html
gh release create v$V /tmp/Orcamento-v$V.html /tmp/Orcamento.html \
  -t "Orçamentos v$V" -n "<o que mudou, em linguagem do usuário>"

# 7) conferir o link fixo (espera 200) E o selo no arquivo servido (espera >= 1)
curl -sIL -o /dev/null -w '%{http_code}\n' \
  https://github.com/viniciostristao1/orcamento-web/releases/latest/download/Orcamento.html
curl -sL -o /tmp/servido.html \
  https://github.com/viniciostristao1/orcamento-web/releases/latest/download/Orcamento.html
grep -c "$V" /tmp/servido.html
```

8) Mandar ao usuário: **versão, link fixo** ("baixe e substitua o arquivo na mesma pasta"), **onde ficou a
cópia** da versão anterior e **o que testar**. Confirmar `git status` limpo e nenhum `vite`/`vitest` rodando.

Mudança **só de documentação**: commit + push, sem versão nova e sem Release.

---

## 2. Voltar para uma versão anterior (rollback)

Todas as Releases antigas continuam no GitHub com o seu `Orcamento.html`.
Cópias locais (para voltar sem internet, em `/root/backups/`):
- `Orcamento-v0.226.0.html` (baixada da Release v0.226.0 em 30/11/2026);
- `Orcamento-v0.227.0.html` (baixada da Release v0.227.0 em 30/11/2026);
- `Orcamento-v0.228.0.html` (baixada da Release v0.228.0 em 30/11/2026);
- `Orcamento-v0.229.0.html` (baixada da Release v0.229.0 em 30/11/2026);
- `Orcamento-v0.230.0.html` (baixada da Release v0.230.0 em 01/12/2026);
- `Orcamento-v0.231.0.html` (baixada da Release v0.231.0 em 01/12/2026);
- `Orcamento-v0.232.0.html` (baixada da Release v0.232.0 em 01/12/2026);
- `Orcamento-v0.233.0.html` (baixada da Release v0.233.0 em 01/12/2026);
- `Orcamento-v0.234.0.html` (baixada da Release v0.234.0 em 01/12/2026);
- `Orcamento-v0.235.0.html` (baixada da Release v0.235.0 em 01/12/2026);
- `Orcamento-v0.236.0.html` (baixada da Release v0.236.0 em 01/12/2026);
- `Orcamento-v0.237.0.html` (baixada da Release v0.237.0 em 01/12/2026);
- `Orcamento-v0.238.0.html` (baixada da Release v0.238.0 em 01/12/2026);
- `Orcamento-v0.239.0.html` (baixada da Release v0.239.0 em 01/12/2026);
- `Orcamento-v0.241.0.html` (baixada da Release v0.241.0 em 03/12/2026);
- `Orcamento-v0.242.0.html` (baixada da Release v0.242.0 em 03/12/2026);
- `Orcamento-v0.243.0.html` (baixada da Release v0.243.0 em 03/12/2026);
- `Orcamento-v0.244.0.html` (baixada da Release v0.244.0 em 03/12/2026);
- `Orcamento-v0.245.0.html` (baixada da Release v0.245.0 em 03/12/2026);
- `Orcamento-v0.246.0.html` (baixada da Release v0.246.0 em 03/12/2026).
- `Orcamento-v0.247.0.html` (baixada da Release v0.247.0 em 05/12/2026).
- `Orcamento-v0.248.0.html` (baixada da Release v0.248.0 em 06/12/2026).
- `Orcamento-v0.249.0.html` (baixada da Release v0.249.0 em 06/12/2026).
- `Orcamento-v0.250.0.html` (baixada da Release v0.250.0 em 09/12/2026).
- `Orcamento-v0.251.0.html` (baixada da Release v0.251.0 em 09/12/2026).
- `Orcamento-v0.252.0.html` (baixada da Release v0.252.0 em 10/12/2026).
- `Orcamento-v0.253.0.html` (baixada da Release v0.253.0 em 10/12/2026).
- `Orcamento-v0.254.0.html` (baixada da Release v0.254.0 em 11/12/2026).
- `Orcamento-v0.255.0.html` (baixada da Release v0.255.0 em 11/12/2026).
- `Orcamento-v0.256.0.html` (baixada da Release v0.256.0 em 12/12/2026).
- `Orcamento-v0.257.0.html` (baixada da Release v0.257.0 em 14/12/2026).
- `Orcamento-v0.258.0.html` (baixada da Release v0.258.0 em 15/12/2026).
- `Orcamento-v0.264.0.html` (baixada da Release v0.264.0 em 31/12/2026).
- `Orcamento-v0.262.0.html` (baixada da Release v0.262.0 em 31/12/2026).
- `Orcamento-v0.261.0.html` (baixada da Release v0.261.0 em 29/12/2026).
- `Orcamento-v0.260.0.html` (baixada da Release v0.260.0 em 29/12/2026).
- `Orcamento-v0.259.1.html` (baixada da Release v0.259.1 em 23/12/2026).
- `Orcamento-v0.259.0.html` (baixada da Release v0.259.0 em 21/12/2026).
Atualizar a cada Release: baixar o `Orcamento.html` da versão que sai de cena.

### 2a. Rápido — o usuário volta sozinho
Baixar a versão boa direto pelo número e usar no lugar do arquivo atual (mesmo nome, mesma pasta):
`https://github.com/viniciostristao1/orcamento-web/releases/download/vX.Y.Z/Orcamento.html`

### 2b. Fazer o link fixo apontar para a versão boa
```bash
gh release edit vX.Y.Z --latest              # a versão boa vira a "latest"
curl -sIL -o /dev/null -w '%{http_code}\n' \
  https://github.com/viniciostristao1/orcamento-web/releases/latest/download/Orcamento.html
```
A versão ruim continua existindo (não apagar). A próxima Release criada vira *latest* sozinha.

### 2c. Corrigir de verdade
`git revert <commit ruim>` (nunca `reset --hard` em commit já publicado) → nova versão
**maior** (ex.: v0.227.1) → publicar pela seção 1.

⚠️ **Antes de qualquer rollback, o usuário faz um backup** (engrenagem → BACKUP DOS DADOS).
A versão antiga lê as mesmas chaves do localStorage, mas ignora campos criados depois dela; se
ela regravar um registro, esses campos novos podem se perder.

---

## 3. O que fazer em erro

| Sintoma | O que fazer |
|---|---|
| `npm test` falha em **1** teste de tela (timeout/flaky) | Rodar de novo **uma** vez. Passou = ok (registrar no APRENDIZADOS). Falhou de novo = bug, não publicar. |
| Teste de tela falha por tempo ao rodar **só alguns arquivos** | Desde 09/12/2026 o `vite.config.ts` fixa 20 s para qualquer `npx vitest run <arquivos>` (antes o avulso usava 5 s — v0.238 e v0.249 tiveram falso timeout). Com a VPS apertada, rodar os arquivos pesados em série: `npx vitest run --no-file-parallelism <arquivos>`. |
| `tests/versao.test.ts` falha | `package.json` e `src/utils/versao.ts` com versões diferentes. |
| Build com `<script src=` ou `<link rel="stylesheet">` | Algo externo entrou (CDN/fonte). Proibido — trocar por `@fontsource`/import local. |
| `gh release create` diz que a tag já existe | Versão repetida: subir o número. Se a Release ficou pela metade: `gh release upload vX.Y.Z <arquivo> --clobber`. |
| Link fixo baixa versão velha | Conferir se a Release nova tem `Orcamento.html` e está como *latest* (`gh release list -L 3`). |
| Usuário "perdeu os dados" | Abriu o arquivo de **outra pasta/nome** (o localStorage é por caminho) ou limpou o navegador → pedir para abrir do caminho antigo ou restaurar o backup JSON. **Nunca** mexer nos dados por ele. |
| `npm install` muda o `package-lock.json` sem querer | Não commitar mudança de lock que não foi pedida. |

---

## 4. Limites do ambiente (VPS)

- A VPS é compartilhada com outros projetos (incluindo o auto-trader): checagens **uma de cada
  vez**, sem sub-agentes, sem builds em paralelo — protocolo completo em [`PROTOCOLO_VPS.md`](PROTOCOLO_VPS.md).
  Medir/capturar layout: skill `medir-layout` (`scripts/capturar.mjs`).
- Ver o app de verdade: existe Chromium headless do Playwright em
  `/root/.cache/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell`
  (usado para screenshots/CDP de validação). As fontes do Linux (DejaVu) diferem das do PC do
  usuário — diferença de fonte no headless não é bug.
- Não existe Python Playwright instalado; validações antigas usaram o binário direto ou CDP.
  CDP sem biblioteca: `node --experimental-websocket` (Node 20) + `vite --port 5199`; semear o
  localStorage com `Runtime.evaluate` e recarregar. **jsdom não mede largura** — layout de
  tabela só se valida no Chrome.
- O headless **não desenha barra de rolagem vertical**, e o Chrome do usuário (Windows) desenha
  (~17px = ~23px CSS com o zoom 0,75). Ao medir 1280px, simular com
  `document.body.style.paddingRight = '17px'` (v0.233). Data aparece mm/dd no headless (idioma
  en-US); no PC do usuário é dd/mm.
- Largura de texto dentro de `<input>`: medir **no próprio campo** (`value = …` e `scrollWidth`),
  não num `<span>` com as mesmas classes — o input renderiza com outro peso e dá ~16px a mais (v0.234).
- Largura que um `<input>` PRECISA: `style.width='1px'`, pôr o valor e ler `scrollWidth` (inclui o
  padding). Coluna `auto` de grade com `<input type=number w-full>` não fica na largura do rótulo —
  o input tem mínimo próprio; usar largura fixa (v0.236).
- Fonte nos temas: medir em **mais de um tema** (Dark/Meia-noite/Azul) — a fonte de título
  (Fraunces) e a de conteúdo (Inter ou Plus Jakarta Sans) têm larguras diferentes. Para saber
  se uma fonte embutida aceita `lining-nums`/`tabular-nums`, listar as features do .woff com
  fontTools (`GSUB` → `lnum`/`tnum`); a Fraunces do @fontsource não tem (v0.237). Semear o tema
  com `localStorage.orcamentos_tema_v1 = 'dark'`.

## 5. Amostras de clientes

PDFs/prints reais usados para desenvolver a extração ficam em `amostras/` (**fora do git**).
Para usar um caso real num teste: copiar só o trecho necessário e **trocar nome, CPF, e-mail e
telefone por dados fictícios**. O repo é público.

Histórico: em 30/11/2026 os PDFs/PNGs de clientes e os nomes reais nos testes foram removidos
de **todo** o histórico do git (`git filter-repo`). Backup do repo anterior à limpeza (contém
os dados — não compartilhar): `/root/backups/orcamento-web-pre-limpeza-2026-11-30.bundle`.
