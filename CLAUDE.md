# CLAUDE.md — Gerador de Orçamentos (Toyota Weiand Lajeado)

Carregado automaticamente em toda sessão do Claude Code neste repo. Curto de propósito: as regras vivem em
`AGENTS.md` (não duplique aqui).

1. **`AGENTS.md` = arquivo de entrada, carregado junto por este import:** @AGENTS.md — siga-o inteiro (§0 a §8).
2. **Ao abrir a sessão:** `git pull` e ler as últimas entradas do `APRENDIZADOS.md` (outra IA pode ter publicado).
3. **Use as skills do projeto** (`.claude/skills/`): `publicar-orcamento`, `medir-layout`, `reproduzir-relato` e `ponte-orcamento`.
4. **Publicar só com o "pode executar"** do usuário, com cópia da versão anterior em `/root/backups/` e **sem rebase**.
5. **Repo PÚBLICO:** só dados fictícios em testes, capturas e docs. **Não mudar cálculo de dinheiro** sem avisar; o PNG fica bruto.
6. **Verificação = `PROTOCOLO_VPS.md`:** um comando pesado por vez, sem sub-agentes; suíte inteira 1× ao fim.
7. Ao terminar: `git status` limpo e nenhum servidor/navegador de teste rodando.
