import React from 'react';
import { Eraser } from 'lucide-react';

interface ClearButtonProps {
  onClick: () => void;
  label?: string;
  /** No tema Colheita usa o escuro do tema (só no cabeçalho do CLAUDE, 10/12/2026). */
  escuro?: boolean;
}

const ClearButton: React.FC<ClearButtonProps> = ({ onClick, label = 'Limpar', escuro }) => (
  <button
    onClick={(e) => { e.preventDefault(); e.stopPropagation(); onClick(); }}
    type="button"
    aria-label={label}
    title={label}
    data-botao-escuro={escuro || undefined}
    className="relative z-50 flex items-center justify-center p-3 bg-slate-800 hover:bg-red-600 text-slate-200 rounded-xl transition-all border border-slate-700 cursor-pointer active:scale-95"
  >
    <Eraser size={18} />
  </button>
);

export default ClearButton;
