// Exemplo de medida: card CLAUDE (campos da fileira de cima, largura, rolagem horizontal, altura do card).
// Medidas em px CSS (a seção .ui-compacta tem zoom 0,75: getBoundingClientRect()/0.75; clientWidth/offsetWidth já são CSS).
(() => {
  const z = 0.75;
  const tel = document.querySelector('[aria-label="Telefone do cliente (WhatsApp)"]');
  const linha = tel.closest('.grid');
  const card = tel.closest('[data-neon-box]');
  const precisa = (el, v) => { const o = el.value, ow = el.style.width; el.style.width = '1px'; el.value = v; const w = el.scrollWidth; el.value = o; el.style.width = ow; return w; };
  return JSON.stringify({
    rolagemHorizontal: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    cardLargura: Math.round(card.getBoundingClientRect().width / z),
    cardAltura: Math.round(card.getBoundingClientRect().height / z),
    campos: [...linha.querySelectorAll('input,select')].map((e) => [e.getAttribute('aria-label'), e.offsetWidth]),
    larguraQueOTelefonePrecisa: precisa(tel, '(51) 99999-0000'),
    colunasDaGrade: getComputedStyle(document.querySelector('#grade-orcamentos')).gridTemplateColumns,
  });
})()
