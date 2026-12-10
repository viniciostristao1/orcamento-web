/**
 * COPIAR PNEUS (aba Tire Flyer) recolhido — só o cabeçalho com o botão de copiar — ou
 * aberto. Pedido do usuário em 10/12/2026 ("um botão para minimizar, como uma seta").
 * Chave PRÓPRIA do Tire Flyer: o recolhimento das áreas do orçamento
 * (`orcamento_colapsados_v1`) é regravado inteiro pela aba Orçamentos, e dividir a
 * chave faria uma aba apagar a escolha da outra. Padrão (nada salvo) = aberto.
 */
export const COPIAR_PNEUS_RECOLHIDO_KEY = 'flyer_copiar_recolhido_v1';

export const lerCopiarPneusRecolhido = (): boolean => {
  try {
    return localStorage.getItem(COPIAR_PNEUS_RECOLHIDO_KEY) === '1';
  } catch {
    return false;
  }
};

export const salvarCopiarPneusRecolhido = (recolhido: boolean): void => {
  try {
    localStorage.setItem(COPIAR_PNEUS_RECOLHIDO_KEY, recolhido ? '1' : '0');
  } catch {
    // localStorage indisponível (modo privado) — vale só nesta sessão
  }
};
