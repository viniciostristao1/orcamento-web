(() => {
  const set = (el, v) => { const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
  set(document.querySelector('[aria-label="Telefone do cliente (WhatsApp)"]'), '(51) 99999-0000');
  const r = document.querySelector('[aria-label="Revisão aprovada (R$)"]'); set(r, '12.345,67');
  set(document.querySelector('[aria-label="Itens do adicional"]'), '1\tFiltro de ar ficticio\tR$ 50,00\n2\tPalheta teste\tR$ 120,00');
  return 'ok';
})()
