import React from 'react';
import { History } from 'lucide-react';

/** Abre o histórico (Orçamentos e Tire Flyer): mesmo ícone, nome e estilo. */
const BotaoHistorico: React.FC<{ onClick: () => void; label?: string }> = ({ onClick, label = 'Histórico' }) => (
  <button type="button" onClick={onClick} aria-label={label} title={label} className="bt">
    <History size={18} />
    Histórico
  </button>
);

export default BotaoHistorico;
