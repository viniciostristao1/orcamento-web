import { calcularPrevia, ehLinhaVazia, formatCurrency, numeroExibicaoPrevia, type PreviaOrcamento } from './quoteLogic';

/**
 * Texto do orçamento para colar em e-mail/WhatsApp/sistema (botão "Copiar como texto").
 * Espelha o documento do PNG: itens aprovados (marcados) numerados como na tela, Valor Total Adicional,
 * Resumo Financeiro (revisão, adicional, parcelamento, total) e, quando há itens desmarcados, o bloco
 * "Itens não aprovados" + Total Geral. Linhas excluídas e linhas totalmente vazias não entram (como no PNG).
 * Dados do cliente (nome, placa, chassi, telefone) NÃO entram — mesma regra do PNG.
 */
export const montarTextoOrcamento = (
  previa: PreviaOrcamento,
  selecionados: Set<number>,
  numParcelas: number,
  dataTexto: string,
): string => {
  const calc = calcularPrevia(previa, selecionados, numParcelas);
  const linha = (n: number | null, descricao: string, valor: number): string =>
    `${n ?? '-'} · ${descricao.trim() || '(sem descrição)'} — R$ ${formatCurrency(valor)}`;
  const rotulo = (item: { id: number; descricao: string; valor: number }): string =>
    linha(numeroExibicaoPrevia(previa.itens, item.id), item.descricao, item.valor);

  const aprovados = previa.itens.filter((i) => !i.excluido && selecionados.has(i.id) && !ehLinhaVazia(i));
  const naoAprovados = calc.naoAprovados.filter((i) => !ehLinhaVazia(i));

  const out: string[] = ['ORÇAMENTO ADICIONAL', ''];
  out.push(...aprovados.map(rotulo));
  out.push('', `Valor total adicional: R$ ${formatCurrency(calc.adicional)}`, '');
  out.push('RESUMO FINANCEIRO');
  out.push(`Revisão aprovada: R$ ${formatCurrency(previa.revisaoAprovada)}`);
  out.push(`Orçamento adicional: R$ ${formatCurrency(calc.adicional)}`);
  out.push(`Parcelamento (${calc.numParcelas}x): ${calc.numParcelas} × R$ ${formatCurrency(calc.parcela)}`);
  out.push(`TOTAL (revisão + adicional): R$ ${formatCurrency(calc.total)}`);
  if (naoAprovados.length > 0) {
    out.push('', 'ITENS NÃO APROVADOS', ...naoAprovados.map(rotulo));
    out.push(`Total não aprovado: R$ ${formatCurrency(calc.totalNaoAprovado)}`);
    out.push(`TOTAL GERAL: R$ ${formatCurrency(calc.totalGeralPrevia)}`);
  }
  out.push('', `Data: ${dataTexto}`, 'Orçamento sujeito a alterações. Validade: 10 dias.', 'Toyota Weiand Lajeado');
  return out.join('\n');
};
