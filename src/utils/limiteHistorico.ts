/**
 * Limite dos históricos (v0.251). Antes: 100 registros e o 101º apagava o mais antigo sem aviso,
 * levando junto o lembrete dele (e um backup restaurado era cortado no salvamento seguinte).
 *
 * Agora: passou de `max`, saem os MAIS ANTIGOS (fim da lista) que NÃO estão protegidos; os protegidos
 * (lembrete pendente, aprovação V/P/X, cor) só saem acima do `teto`. Quem grava avisa a tela pelo evento
 * `historico-cortado` (quantos saíram) ou `historico-falhou` (memória do navegador cheia).
 */
export function aplicarLimite<T>(
  lista: T[],
  max: number,
  protegido: (r: T) => boolean,
  teto: number,
): { mantidos: T[]; removidos: number } {
  if (lista.length <= max) return { mantidos: lista, removidos: 0 };
  const out = [...lista];
  let removidos = 0;
  for (let i = out.length - 1; i >= 0 && out.length > max; i--) {
    if (!protegido(out[i])) {
      out.splice(i, 1);
      removidos += 1;
    }
  }
  while (out.length > teto) {
    out.pop();
    removidos += 1;
  }
  return { mantidos: out, removidos };
}

export const EVENTO_HISTORICO_CORTADO = 'historico-cortado';
export const EVENTO_HISTORICO_FALHOU = 'historico-falhou';

/** Qual histórico (texto que aparece no aviso). */
export type QualHistorico = 'orçamentos' | 'Tire Flyer';

export interface DetalheCorte {
  qual: QualHistorico;
  removidos: number;
  max: number;
}

const disparar = (nome: string, detalhe: unknown): void => {
  try {
    window.dispatchEvent(new CustomEvent(nome, { detail: detalhe }));
  } catch {
    /* sem window (teste de lógica em node): ignora */
  }
};

export const avisarHistoricoCortado = (detalhe: DetalheCorte): void => disparar(EVENTO_HISTORICO_CORTADO, detalhe);
export const avisarHistoricoFalhou = (qual: QualHistorico): void => disparar(EVENTO_HISTORICO_FALHOU, { qual });

/**
 * Grava a lista com o limite e avisa. Devolve a lista que ficou gravada (ou a cortada, se a gravação
 * falhou — a tela avisa a falha).
 */
export function gravarComLimite<T>(
  chave: string,
  lista: T[],
  opcoes: { qual: QualHistorico; max: number; teto: number; protegido: (r: T) => boolean },
  storage: Storage = localStorage,
): T[] {
  const { mantidos, removidos } = aplicarLimite(lista, opcoes.max, opcoes.protegido, opcoes.teto);
  try {
    storage.setItem(chave, JSON.stringify(mantidos));
  } catch {
    // Cota cheia ou navegador sem permissão: o orçamento NÃO foi salvo — antes era silêncio.
    avisarHistoricoFalhou(opcoes.qual);
    return mantidos;
  }
  if (removidos > 0) avisarHistoricoCortado({ qual: opcoes.qual, removidos, max: opcoes.max });
  return mantidos;
}
