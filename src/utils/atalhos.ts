/** v0.252: alguma janela aberta por cima (histórico, relatório, cadeado…)? Os atalhos da tela ficam quietos. */
export const janelaAberta = (): boolean =>
  [...document.querySelectorAll('.fixed.inset-0')].some((el) => !el.closest('.hidden'));

/** Alt sozinho — o AltGr do Windows chega como Ctrl+Alt e fica de fora (não rouba "@", "€"…). */
export const soAlt = (e: KeyboardEvent): boolean => e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey;
