import React from 'react';
import { Eraser } from 'lucide-react';

interface ClearButtonProps {
  onClick: () => void;
  label?: string;
}

const ClearButton: React.FC<ClearButtonProps> = ({ onClick, label = 'Limpar' }) => (
  <button
    onClick={(e) => { e.preventDefault(); e.stopPropagation(); onClick(); }}
    type="button"
    aria-label={label}
    title={label}
    className="bt"
  >
    <Eraser size={18} />
    Limpar
  </button>
);

export default ClearButton;
