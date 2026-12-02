# PROTOCOLO_VPS.md — como rodar verificação sem derrubar a VPS

A VPS tem **3,8 GB de RAM** (conferido com `free -h`) e é **compartilhada**: o auto-trader, outros apps e as
sessões de IA rodam nela. Em 2026-11-25 um `flutter analyze` com várias sessões abertas provavelmente esgotou a
memória e o `systemd-oomd` matou todos os tmux (causa provável, não confirmada). Este protocolo existe para isso
não se repetir. Vale para qualquer IA. Referências: [`AGENTS.md`](AGENTS.md) §1 e §3, [`OPERACAO.md`](OPERACAO.md) §4.

## 1. Antes de qualquer coisa pesada
```bash
free -h                                                        # confirmar ~2 GB livres (estimativa)
ps aux | grep -Ei "vite|vitest|chrome-headless|node " | grep -v grep   # nada rodando de sessão anterior
```
Só encerre processo **órfão do próprio projeto** (`kill <pid>`), um por vez, e relate o que foi encerrado.
Nunca `killall`, nunca mexa em processo alheio (trader, outros apps, outras sessões).

## 2. Regras de execução (sempre)
- **Um comando pesado por vez, sem paralelismo e sem sub-agentes**: `typecheck`, `lint`, `test`, `build` e
  navegador headless nunca juntos. **Não** deixe o servidor `vite --port 5199` ligado enquanto roda a suíte.
- **Suíte inteira (`npm test`) uma vez**, ao fim do trabalho. Dura ~270–365 s com a VPS calma — o Bash tem teto
  de 600 s por comando, então use `timeout 590 npm test`. Em sessão longa ou instável, rode em segundo plano
  com log e acompanhe por `tail`:
  ```bash
  nohup npm test > /tmp/orcamento-test.log 2>&1 &
  ```
- **Testes avulsos** sempre com `npx vitest run --testTimeout=20000 <arquivos>` (o limite padrão de 5 s derruba
  teste de tela sob carga — não é defeito do teste).
- **Build**: `npm run build` roda aqui (o projeto não tem CI), **um por vez**; confira 0 `<script src>` e 0
  `<link stylesheet>` em `dist/index.html`.
- **Navegador headless** (skill `medir-layout`): uma instância por vez; termine-a no fim. O servidor de teste
  (`npx vite --port 5199`) é parado **num comando separado**:
  `ps aux | grep "[v]ite --port" | awk '{print $2}' | xargs -r kill`.
- Se qualquer passo falhar por memória (OOM, processo morto): **pare tudo e relate antes de tentar de novo**.

## 3. No fim da sessão
Sem `vite`, `vitest` ou `chrome-headless` rodando, `git status` limpo, nenhum arquivo temporário do projeto
fora do `.gitignore`. (Quem vai reiniciar as sessões da VPS precisa disso.)
