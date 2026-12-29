/** Telefone do cliente: normalização para o WhatsApp (históricos). */

/** Só os dígitos do que foi digitado (tira espaços, traços, parênteses, +). */
export function somenteDigitos(valor: string | undefined | null): string {
  return (valor ?? '').replace(/\D/g, '');
}

/**
 * Normaliza para abrir no WhatsApp (`wa.me/<digitos>`).
 * DDD+numero (10/11 dígitos) ganha o `55`; quem já veio com `55`
 * (12/13 dígitos) fica como está.
 */
export function normalizarTelefoneParaWhats(valor: string | undefined | null): string {
  let digitos = somenteDigitos(valor);
  // Zero inicial (ex.: `051 99999-9999`, prefixo de operadora) sai antes de validar.
  if (digitos.startsWith('0')) digitos = digitos.slice(1);
  if (digitos.length === 10 || digitos.length === 11) return `55${digitos}`;
  return digitos;
}

/** Habilita o botão: 55 + DDD válido (11–99) + número (12/13 dígitos). */
export function temTelefoneValido(valor: string | undefined | null): boolean {
  const n = normalizarTelefoneParaWhats(valor);
  if (n.length !== 12 && n.length !== 13) return false;
  const ddd = parseInt(n.slice(2, 4), 10);
  return ddd >= 11 && ddd <= 99;
}

/**
 * URL da conversa no WhatsApp; com `texto`, a mensagem já vem escrita (quem envia é o usuário).
 * Null quando não há telefone válido — o botão fica desabilitado.
 */
export function urlWhats(valor: string | undefined | null, texto = ''): string | null {
  if (!temTelefoneValido(valor)) return null;
  return `https://wa.me/${normalizarTelefoneParaWhats(valor)}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;
}

/** Abre a conversa no WhatsApp Web/app em nova aba. Não faz nada sem número. */
export function abrirWhats(valor: string | undefined | null, texto = ''): void {
  const url = urlWhats(valor, texto);
  if (url) window.open(url, '_blank', 'noopener');
}

/** Endereço que abre o WhatsApp instalado no Windows. Null sem telefone válido. */
export function linkPrograma(valor: string | undefined | null, texto = ''): string | null {
  if (!temTelefoneValido(valor)) return null;
  return `whatsapp://send/?phone=${normalizarTelefoneParaWhats(valor)}${texto ? `&text=${encodeURIComponent(texto)}` : ''}`;
}

/**
 * Conversa direto no WhatsApp instalado no Windows (sem a página "Abrir app" do wa.me no meio).
 * Fora do Windows (celular, Linux) vale o `wa.me`, que lá já abre o aplicativo.
 */
export function abrirWhatsNoPrograma(valor: string | undefined | null, texto = ''): boolean {
  const programa = linkPrograma(valor, texto);
  if (!programa || !/Windows/i.test(navigator.userAgent)) {
    abrirWhats(valor, texto);
    return false;
  }
  const link = document.createElement('a');
  link.href = programa;
  link.click();
  return true;
}
