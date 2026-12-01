// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../src/App';
import { RASCUNHO_KEY } from '../src/utils/rascunho';
import { ULTIMO_KEY } from '../src/utils/ultimoOrcamento';

// O jsdom não implementa scrollIntoView, mas o app chama num setTimeout.
Element.prototype.scrollIntoView = Element.prototype.scrollIntoView ?? (() => {});

afterEach(() => {
  cleanup();
  localStorage.removeItem(RASCUNHO_KEY);
  localStorage.removeItem(ULTIMO_KEY);
  localStorage.removeItem('orcamentos_historico_v1');
});

const campo = (nome: string) => screen.getByLabelText(nome) as HTMLInputElement;

describe('botão + do CLAUDE limpa a revisão inteira (inclui peças)', () => {
  it('limpa lista, revisão aprovada, peças e WhatsApp; mantém desconto e parcelas', () => {
    render(<App />);
    fireEvent.change(campo('Itens do adicional'), { target: { value: 'Filtro\tR$ 10,00' } });
    fireEvent.change(campo('Revisão aprovada (R$)'), { target: { value: '1838,52' } });
    // v0.232: Peças na Revisão mora no RESUMO LÍQUIDO (aparece depois de gerar).
    fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
    fireEvent.change(campo('Peças na Revisão (R$)'), { target: { value: '950,00' } });
    fireEvent.change(campo('Telefone do cliente (WhatsApp)'), { target: { value: '(51) 99999-9999' } });
    fireEvent.click(screen.getByRole('button', { name: 'Limpar lista, revisão e WhatsApp' }));
    expect(campo('Itens do adicional').value).toBe('');
    expect(campo('Revisão aprovada (R$)').value).toBe('');
    expect(campo('Peças na Revisão (R$)').value).toBe('');
    expect(campo('Telefone do cliente (WhatsApp)').value).toBe('');
    // Desconto e parcelas ficam (padrão 5 e 6x só voltam no manual).
    expect(campo('Desconto em Peças (%)').value).toBe('5');
    expect((screen.getByLabelText('Parcelas') as HTMLSelectElement).value).toBe('6');
  });
});
