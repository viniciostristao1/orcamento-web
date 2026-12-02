// @ts-ignore: fs só existe no runtime de teste (vitest roda em node) — mesmo padrão do export_image.test
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, existsSync, writeFileSync, rmSync } from 'node:fs';
// @ts-ignore: idem
import { tmpdir } from 'node:os';
// @ts-ignore: idem
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

declare const process: { cwd(): string };

// Teste-guarda da padronização de docs (2026-12-02, /root/PROMPT_PADRAO_PROJETOS.md):
// CLAUDE.md curto que aponta para o AGENTS, links/caminhos existentes, toda skill com
// frontmatter certo e linha na tabela do AGENTS §0, todo `§N` citado existe.
export function verificarPadrao(raiz: string): string[] {
  const erros: string[] = [];
  const ler = (f: string) => readFileSync(join(raiz, f), 'utf-8');
  const tem = (f: string) => existsSync(join(raiz, f));

  if (!tem('AGENTS.md')) return ['AGENTS.md não existe'];
  const agents = ler('AGENTS.md');

  if (!tem('CLAUDE.md')) erros.push('CLAUDE.md não existe');
  else {
    const c = ler('CLAUDE.md');
    if (c.trim().split('\n').length > 15) erros.push('CLAUDE.md passa de 15 linhas');
    if (!c.includes('AGENTS.md')) erros.push('CLAUDE.md não aponta para o AGENTS.md');
  }
  if (!tem('PROTOCOLO_VPS.md')) erros.push('PROTOCOLO_VPS.md não existe');

  // links relativos e caminhos citados em AGENTS/CLAUDE/README
  for (const f of ['AGENTS.md', 'CLAUDE.md', 'README.md']) {
    if (!tem(f)) continue;
    const t = ler(f);
    for (const m of t.matchAll(/\]\(([^)#]+)\)/g)) {
      if (!m[1].startsWith('http') && !tem(m[1])) erros.push(`${f}: link quebrado ${m[1]}`);
    }
    for (const m of t.matchAll(/`((?:scripts|\.claude|docs)\/[\w./-]+)`/g)) {
      if (!/[*<]/.test(m[1]) && !tem(m[1])) erros.push(`${f}: caminho inexistente ${m[1]}`);
    }
  }

  // skills: frontmatter + linha na tabela do §0
  const dirSkills = join(raiz, '.claude', 'skills');
  const skills: string[] = existsSync(dirSkills) ? readdirSync(dirSkills) : [];
  for (const nome of skills) {
    const arq = `.claude/skills/${nome}/SKILL.md`;
    if (!tem(arq)) { erros.push(`${arq} não existe`); continue; }
    const fm = /^---\n([\s\S]*?)\n---/.exec(ler(arq));
    if (!fm) { erros.push(`${arq}: sem frontmatter`); continue; }
    const n = /^name:\s*(.+)$/m.exec(fm[1])?.[1].trim();
    const d = /^description:\s*(.+)$/m.exec(fm[1])?.[1].trim();
    if (n !== nome) erros.push(`${arq}: name "${n}" ≠ pasta "${nome}"`);
    if (!d) erros.push(`${arq}: sem description`);
    if (!agents.includes(`](.claude/skills/${nome}/SKILL.md)`)) erros.push(`skill "${nome}" sem link na tabela do AGENTS §0`);
  }

  // todo `§N` citado como "AGENTS §N" nos docs vivos e nas skills existe como "## N." no AGENTS
  const secoes = new Set([...agents.matchAll(/^## (\d+)\./gm)].map((m) => m[1]));
  const vivos = ['CLAUDE.md', 'README.md', 'OPERACAO.md', ...skills.map((s) => `.claude/skills/${s}/SKILL.md`)].filter(tem);
  for (const f of vivos) {
    for (const m of ler(f).matchAll(/AGENTS(?:\.md)?`?\s*§(\d+)/g)) {
      if (!secoes.has(m[1])) erros.push(`${f}: cita AGENTS §${m[1]} que não existe`);
    }
  }
  // diário enxuto: APRENDIZADOS.md só com as entradas recentes (o resto vai para docs/aprendizados/)
  if (tem('APRENDIZADOS.md') && ler('APRENDIZADOS.md').split('\n').length > 700) {
    erros.push('APRENDIZADOS.md passou de 700 linhas: arquive as entradas antigas em docs/aprendizados/');
  }
  // DECISOES: decisão revogada fica só na seção "Revogadas" (fim do arquivo), nunca riscada no meio
  if (tem('DECISOES.md')) {
    const d = ler('DECISOES.md');
    const i = d.indexOf('## Revogadas');
    const antes = i < 0 ? d : d.slice(0, i);
    if (i < 0) erros.push('DECISOES.md sem a seção "Revogadas"');
    if (/^- ~~/m.test(antes)) erros.push('DECISOES.md tem decisão riscada fora da seção "Revogadas"');
  }
  return erros;
}

describe('padrão de documentação (AGENTS/CLAUDE/skills)', () => {
  it('o projeto está no padrão', () => {
    expect(verificarPadrao(process.cwd())).toEqual([]);
  });

  it('reprova um projeto fora do padrão (prova de que o guarda falha)', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'padrao-'));
    try {
      writeFileSync(join(tmp, 'AGENTS.md'), '# A\n## 0. Ordem\n[x](nao_existe.md)\n');
      writeFileSync(join(tmp, 'CLAUDE.md'), Array(20).fill('linha').join('\n'));
      mkdirSync(join(tmp, '.claude', 'skills', 'pasta-a'), { recursive: true });
      writeFileSync(join(tmp, '.claude', 'skills', 'pasta-a', 'SKILL.md'), '---\nname: outro\ndescription: d\n---\n');
      writeFileSync(join(tmp, 'OPERACAO.md'), 'ver AGENTS §9\n');
      writeFileSync(join(tmp, 'APRENDIZADOS.md'), Array(701).fill('x').join('\n'));
      writeFileSync(join(tmp, 'DECISOES.md'), '- ~~velha~~\n');
      const erros = verificarPadrao(tmp);
      expect(erros.join('\n')).toMatch(/CLAUDE.md passa de 15 linhas/);
      expect(erros.join('\n')).toMatch(/não aponta para o AGENTS.md/);
      expect(erros.join('\n')).toMatch(/PROTOCOLO_VPS.md não existe/);
      expect(erros.join('\n')).toMatch(/link quebrado nao_existe.md/);
      expect(erros.join('\n')).toMatch(/name "outro" ≠ pasta "pasta-a"/);
      expect(erros.join('\n')).toMatch(/sem link na tabela do AGENTS/);
      expect(erros.join('\n')).toMatch(/cita AGENTS §9/);
      expect(erros.join('\n')).toMatch(/APRENDIZADOS.md passou de 700 linhas/);
      expect(erros.join('\n')).toMatch(/DECISOES.md sem a seção "Revogadas"/);
      expect(erros.join('\n')).toMatch(/riscada fora/);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});
