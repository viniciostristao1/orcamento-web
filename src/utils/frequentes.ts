import { parseListaItens } from './quoteLogic';

/** Item que aparece em vários orçamentos do histórico, com o preço do mais recente. */
export interface ItemFrequente {
  descricao: string;
  valor: number;
  /** Em quantos orçamentos apareceu. */
  vezes: number;
}

/**
 * v0.252: os itens mais usados nas listas do CLAUDE do histórico (só do navegador do usuário).
 * Conta 1 vez por orçamento; o preço é o do orçamento MAIS RECENTE (o histórico vem do mais novo para o
 * mais antigo). Só entra quem apareceu em `minVezes` orçamentos ou mais.
 */
export function itensFrequentes(
  registros: { listaAdicional?: string }[],
  max = 8,
  minVezes = 2,
): ItemFrequente[] {
  const mapa = new Map<string, ItemFrequente>();
  for (const r of registros) {
    if (!r.listaAdicional?.trim()) continue;
    const vistos = new Set<string>();
    for (const item of parseListaItens(r.listaAdicional).itens) {
      const chave = item.descricao.replace(/\s+/g, ' ').trim();
      if (!chave || vistos.has(chave)) continue;
      vistos.add(chave);
      const atual = mapa.get(chave);
      if (atual) atual.vezes += 1;
      else mapa.set(chave, { descricao: chave, valor: item.valor, vezes: 1 });
    }
  }
  return [...mapa.values()]
    .filter((i) => i.vezes >= minVezes)
    .sort((a, b) => b.vezes - a.vezes || a.descricao.localeCompare(b.descricao, 'pt-BR'))
    .slice(0, max);
}
