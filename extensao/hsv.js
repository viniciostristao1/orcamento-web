/*
 * Roda dentro do HSV (Toyota). Com um veículo na tela, põe o botão "Prospectar": manda o texto da página ao Orçamentos
 * Web, que calcula a próxima revisão, salva e responde. Só lê a página; não busca nem muda nada no HSV.
 */
(() => {
  if (document.querySelector('[data-orcamentos-web="hsv"]')) return;
  const limpo = (el) => (el.textContent || '').replace(/\s+/g, ' ').trim();

  /** Linhas da tabela de passagens, uma por linha (sem depender de como a célula quebra na tela). */
  const linhasDaTabela = () => {
    const linhas = [];
    for (const tr of document.querySelectorAll('tr')) {
      const c = [...tr.cells].map(limpo);
      const passagem = c.length >= 9 && /^\d+$/.test(c[0]) && /^\d{2}\/\d{2}\/\d{4}$/.test(c[1]);
      const extra = c.length >= 6 && !c[0] && c.includes('Outros');
      if (passagem || (extra && linhas.length > 0)) linhas.push(c.filter(Boolean).join('\t'));
    }
    return linhas;
  };
  const textoDaPagina = () => {
    const tudo = document.body.innerText;
    const linhas = linhasDaTabela();
    const corte = tudo.search(/Posi[cç][aã]o\s+Abertura/i);
    return linhas.length > 0 && corte > 0 ? `${tudo.slice(0, corte)}\n${linhas.join('\n')}` : tudo;
  };
  const temVeiculo = () => /Chassi:\s*[A-Z0-9]{17}\b/i.test(document.body.innerText) && linhasDaTabela().length > 0;

  const casa = document.createElement('div');
  casa.setAttribute('data-orcamentos-web', 'hsv');
  casa.style.cssText = 'position:fixed;right:24px;bottom:24px;z-index:2147483647;display:none';
  const raiz = casa.attachShadow({ mode: 'open' });
  raiz.innerHTML = `
    <style>
      * { box-sizing: border-box; font-family: system-ui, sans-serif }
      .caixa { width: 340px; margin-bottom: 12px; padding: 16px; border-radius: 14px; background: #1e293b; color: #fff; box-shadow: 0 8px 30px rgba(0,0,0,.35); font-size: 15px; line-height: 1.45 }
      .caixa.erro { background: #b91c1c }
      .caixa[hidden], form[hidden], .links[hidden] { display: none }
      p { margin: 0; white-space: pre-line }
      form, .links { margin-top: 12px; display: grid; gap: 8px }
      input { width: 100%; padding: 10px 12px; border: 1px solid #64748b; border-radius: 8px; background: #fff; color: #0f172a; font-size: 15px }
      button, a { display: block; width: 100%; padding: 11px 16px; border: 0; border-radius: 10px; background: #15803d; color: #fff; font-size: 15px; font-weight: 700; text-align: center; text-decoration: none; cursor: pointer }
      a.leve { padding: 4px; background: none; font-weight: 400; font-size: 13px; text-decoration: underline }
      #ir { width: 340px; padding: 15px; font-size: 17px; box-shadow: 0 6px 20px rgba(0,0,0,.3) }
      button:disabled { opacity: .6; cursor: default }
    </style>
    <div class="caixa" role="status" hidden>
      <p id="txt"></p>
      <form hidden>
        <input id="nome" placeholder="Nome do cliente" aria-label="Nome do cliente" maxlength="60" autocomplete="off">
        <input id="tel" placeholder="WhatsApp com DDD" aria-label="WhatsApp do cliente" maxlength="20" autocomplete="off">
        <button type="submit">Salvar e continuar</button>
      </form>
      <div class="links" hidden><a id="abrir">Abrir o WhatsApp</a><a id="web" class="leve" target="_blank" rel="noopener">Não abriu? Abrir pelo navegador</a></div>
    </div>
    <button id="ir" type="button">Prospectar</button>`;
  document.documentElement.appendChild(casa);
  const q = (s) => raiz.querySelector(s);
  const caixa = q('.caixa');
  const form = q('form');
  const links = q('.links');
  const ir = q('#ir');

  const mostrar = (texto, erro) => {
    q('#txt').textContent = texto;
    caixa.classList.toggle('erro', !!erro);
    caixa.hidden = false;
    form.hidden = true;
    links.hidden = true;
  };

  const pedir = async (nome, telefone) => {
    const botoes = [ir, form.querySelector('button')];
    botoes.forEach((b) => { b.disabled = true; });
    try {
      const r = await chrome.runtime.sendMessage({ tipo: 'prospectar', texto: textoDaPagina(), nome, telefone });
      if (!r?.ok) return mostrar(r?.erro || 'Não deu certo. Tente de novo.', true);
      const o = r.resposta;
      mostrar([[o.nome, o.telefone].filter(Boolean).join(' · '), o.texto].filter(Boolean).join('\n'), o.estado === 'erro');
      if (o.estado === 'falta-contato') {
        form.hidden = false;
        q('#nome').value = o.nome;
        q('#tel').value = telefone || o.telefone;
        (o.nome ? q('#tel') : q('#nome')).focus();
      } else if (o.estado === 'mensagem') {
        links.hidden = false;
        q('#abrir').href = o.link;
        q('#web').href = o.linkNavegador;
        if (o.abrir) q('#abrir').click();
      }
    } catch {
      mostrar('A extensão foi atualizada: aperte F5 no HSV e tente de novo.', true);
    } finally {
      botoes.forEach((b) => { b.disabled = false; });
    }
  };

  ir.addEventListener('click', () => void pedir('', ''));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    void pedir(q('#nome').value, q('#tel').value);
  });
  // O que se digita na caixinha não chega aos atalhos da página.
  for (const t of ['keydown', 'keypress', 'keyup']) casa.addEventListener(t, (e) => e.stopPropagation());

  // O HSV pode trocar o resultado sem recarregar: veículo novo fecha a caixinha do anterior.
  let chassi = '';
  let marcado = 0;
  const conferir = () => {
    marcado = 0;
    const tem = temVeiculo();
    const atual = tem ? (document.body.innerText.match(/Chassi:\s*([A-Z0-9]{17})\b/i) || [])[1] : '';
    if (atual !== chassi) caixa.hidden = true;
    chassi = atual;
    casa.style.display = tem ? 'block' : 'none';
  };
  new MutationObserver(() => { if (!marcado) marcado = setTimeout(conferir, 300); }).observe(document.body, { childList: true, subtree: true });
  conferir();
})();
