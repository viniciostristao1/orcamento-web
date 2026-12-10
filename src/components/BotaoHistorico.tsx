import React from 'react';
import { History } from 'lucide-react';

/**
 * Botão que abre o histórico de orçamentos. Um só componente para os cards
 * SISTEMA e CLAUDE (v0.235): mesmo ícone, estilo e ação (`onAbrirHistorico`,
 * que vem do App — não depende de estado do card). `escuro`: no tema Colheita
 * usa o escuro do tema (só no cabeçalho do CLAUDE, pedido de 10/12/2026).
 */
const BotaoHistorico: React.FC<{ onClick: () => void; escuro?: boolean }> = ({ onClick, escuro }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label="Histórico"
    title="Histórico"
    data-botao-escuro={escuro || undefined}
    className="relative z-50 flex items-center justify-center p-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl transition-all border border-slate-700 cursor-pointer active:scale-95"
  >
    <History size={18} />
  </button>
);

export default BotaoHistorico;
