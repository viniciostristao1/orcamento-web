# CLAUDE.md — Gerador de Orçamentos (Toyota Weiand Lajeado)

Carregado automaticamente em toda sessão do Claude Code neste repo. Curto de propósito: as regras vivem em
`AGENTS.md` (não duplique aqui).

1. **Ler o `AGENTS.md` inteiro (§0 a §8) antes de agir** — único arquivo de entrada (regras, estado atual §7).
2. **Ao abrir a sessão:** `git pull` e ler as últimas entradas do `APRENDIZADOS.md` (outra IA pode ter publicado).
3. **Use as skills do projeto** (`.claude/skills/`): `publicar-orcamento` e `medir-layout`.
4. **Publicar só com o "pode executar"** do usuário, com cópia da versão anterior em `/root/backups/` e **sem rebase**.
5. **Repo PÚBLICO:** só dados fictícios em testes, capturas e docs. **Não mudar cálculo de dinheiro** sem avisar; o PNG fica bruto.
6. **Verificação = `PROTOCOLO_VPS.md`:** um comando pesado por vez, sem sub-agentes; suíte inteira 1× ao fim.
7. Ao terminar: `git status` limpo e nenhum servidor/navegador de teste rodando.
