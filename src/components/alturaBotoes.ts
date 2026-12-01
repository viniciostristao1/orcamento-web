/**
 * Altura dos botões de ação principal que GERAM algo (v0.238):
 * "GERAR ORÇAMENTO" (aba Orçamentos) e o play do Tire Flyer usam o MESMO valor,
 * para não divergirem de novo. 48px no CSS do app (= 36px na tela, zoom 0,75).
 * O play do HSV (aba Revisões) segue a altura do "Adicionar à lista" (h-11),
 * decisão da v0.235 — não usa esta constante.
 */
export const ALTURA_BOTAO_GERAR = 'h-12';
