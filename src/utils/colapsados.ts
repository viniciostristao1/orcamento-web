/**
 * Recolhimento das áreas do orçamento (SISTEMA, DESCRIÇÃO, DADOS, AJUSTE e
 * RESUMO LÍQUIDO). `true` = recolhida (só o cabeçalho aparece). Persistido em
 * localStorage para lembrar ao recarregar; o conteúdo dos campos continua no
 * estado do app/rascunho (recolher nunca apaga o digitado). O formato antigo
 * (4 chaves, sem `sistema`) continua válido: vale com o SISTEMA aberto.
 */

export interface ColapsadosOrcamento {
  sistema: boolean;
  descricao: boolean;
  dados: boolean;
  ajuste: boolean;
  resumo: boolean;
}

export const COLAPSADOS_KEY = 'orcamento_colapsados_v1';

const PADRAO: ColapsadosOrcamento = {
  sistema: false,
  descricao: false,
  dados: false,
  ajuste: false,
  resumo: false,
};

const ehValido = (d: unknown): boolean => {
  if (typeof d !== 'object' || d === null) return false;
  const r = d as Record<string, unknown>;
  const base =
    typeof r.descricao === 'boolean' &&
    typeof r.dados === 'boolean' &&
    typeof r.ajuste === 'boolean' &&
    typeof r.resumo === 'boolean';
  if (!base) return false;
  // Novo (5 chaves) exige `sistema` booleano; antigo (4 chaves) vale com o
  // SISTEMA aberto — só o resto realmente inválido volta ao padrão.
  return r.sistema === undefined || typeof r.sistema === 'boolean';
};

export const lerColapsados = (): ColapsadosOrcamento => {
  try {
    const bruto = localStorage.getItem(COLAPSADOS_KEY);
    if (!bruto) return { ...PADRAO };
    const d: unknown = JSON.parse(bruto);
    if (!ehValido(d)) return { ...PADRAO };
    const r = d as Record<string, unknown>;
    return {
      descricao: r.descricao as boolean,
      dados: r.dados as boolean,
      ajuste: r.ajuste as boolean,
      resumo: r.resumo as boolean,
      sistema: (r.sistema as boolean | undefined) ?? false,
    };
  } catch {
    return { ...PADRAO };
  }
};

export const salvarColapsados = (dados: ColapsadosOrcamento): void => {
  try {
    localStorage.setItem(COLAPSADOS_KEY, JSON.stringify(dados));
  } catch {
    // localStorage indisponível — vale só nesta sessão
  }
};
