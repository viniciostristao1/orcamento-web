---
name: medir-layout
description: Mede e captura o app Orçamentos no Chrome headless (larguras, alturas, rolagem horizontal, antes/depois em 1280, 1366 e 1920, com a barra de rolagem do Windows simulada em 1280) usando scripts/capturar.mjs. Usar quando o usuário pedir ajuste de largura/altura/coluna, "cabe em 1280?", "sem rolagem horizontal", "capturas antes/depois" ou "meça". Não usar para validar lógica ou cálculo (isso é teste vitest — o jsdom não mede largura) nem para publicar (skill publicar-orcamento).
---

# Medir layout — Gerador de Orçamentos

Fonte da verdade: `AGENTS.md` §3 e §1, `PROTOCOLO_VPS.md`, `OPERACAO.md` §4 (limites do ambiente). Se divergir
do AGENTS, vale o AGENTS — e conserte esta skill.

## Portão
- Só leitura do app + servidor de teste local. **Nenhuma publicação**, nenhum push de app.
- **Um processo pesado por vez** (`PROTOCOLO_VPS.md`): sem suíte rodando junto, uma instância de navegador por vez.
- **Dados fictícios** na massa de teste (o repo é público). O `scripts/capturar.mjs` já semeia dados fictícios
  (calendário e revisões); registros semeados precisam do **formato completo** (campo faltando derruba a aba Revisões e
  a página fica em branco).
- Mudar CSS compartilhado para ajustar medida: **avise o usuário** (AGENTS §1).

## Passos
1. `free -h` (~2 GB livres) e nada de `vite`/`chrome-headless` já rodando.
2. Servidor de teste em segundo plano: `(npx vite --port 5199 > /tmp/vite-medir.log 2>&1 &)`; espere ~4 s.
   Para o "antes", use a cópia da versão anterior: `file:///root/backups/Orcamento-vX.Y.Z.html` (sem servidor).
3. Capturar **em 1280 (com `BARRA=1`), 1366 e 1920**, antes e depois:
   ```bash
   BARRA=1 node --experimental-websocket scripts/capturar.mjs http://localhost:5199/ "Orçamentos" 1280 /tmp/depois_1280.png \
     "document.querySelector('#grade-orcamentos')" scripts/exemplos/prep_claude.js scripts/exemplos/medida_claude.js
   node --experimental-websocket scripts/capturar.mjs http://localhost:5199/ "Orçamentos" 1366 /tmp/depois_1366.png - - <medida.js>
   ```
   Argumentos: `<url> <aba> <largura> <saida.png> <clipSel|-> <prep.js|-> [medida.js]` (cabeçalho do script). Modelos de
   `prep`/`medida` em `scripts/exemplos/`. Salvar PNGs no scratchpad da sessão, **não** no repo.
4. Medir (e conferir `rolagemHorizontal = 0` nas 3 larguras). Regras de medida:
   - Seções `.ui-compacta` têm `zoom: 0,75`: `getBoundingClientRect()/0.75` = px CSS; `clientWidth`/`offsetWidth` já são CSS.
   - Largura de texto de um `<input>`: medir **no próprio campo** (`style.width='1px'`, pôr o valor, ler `scrollWidth`), não num `<span>`.
   - Fonte varia por tema: medir em mais de um tema se a largura depende do texto (`localStorage.orcamentos_tema_v1='dark'`).
   - Inter é embutida (`@fontsource`) → a medida vale no Windows. Data aparece mm/dd no headless (en-US).
5. **Parar o servidor num comando SEPARADO** (não no mesmo comando que roda a medida):
   `pkill -f "[v]ite --port"` (sem `awk` de coluna: numa skill, cifrão + número vira o argumento ao carregar — AGENTS §2)

## Conferência
- 3 larguras sem rolagem horizontal (1280 com a barra simulada); títulos/rótulos na linha esperada.
- Número antes × depois na tabela da resposta; os PNGs existem (`ls -l`).
- `pgrep -a "vite|chrome-headless"` não mostra nada seu; `git status` limpo.

## Entrega
Tabela curta (largura × medida antes/depois, em px CSS), caminho **completo** dos PNGs, e o limite medido quando o
pedido tinha prioridade ("se não couber, diga o limite").

## Nunca
- Simular 1280 **sem** a barra (o Chrome do usuário no Windows desenha ~17 px).
- Medir texto de campo com `<span>`; confiar em jsdom para largura; deixar o `vite` ligado ao terminar.
- Semear dados reais de cliente; semear registro incompleto.
