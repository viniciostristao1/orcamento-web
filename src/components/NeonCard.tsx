import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

/** Títulos que são sigla: ficam inteiros em maiúsculas. */
const SIGLAS: readonly string[] = ['HSV'];

interface NeonCardProps {
  children: React.ReactNode;
  title?: string;
  className?: string;
  actions?: React.ReactNode;
  /** Conteúdo escondido atrás de seta (só o título aparece). */
  collapsible?: boolean;
  /** Começa aberto (padrão) ou fechado. */
  defaultOpen?: boolean;
  /** Controlado: aberto ou recolhido (só cabeçalho, sem espaço vertical extra). */
  aberto?: boolean;
  /** Chamado ao tocar no botão de recolher/expandir (modo controlado). */
  onAlternar?: () => void;
}

const NeonCard: React.FC<NeonCardProps> = ({ children, title, className = "", actions, collapsible = false, defaultOpen = true, aberto: abertoProp, onAlternar }) => {
  const [abertoInterno, setAbertoInterno] = useState(defaultOpen);
  const controlado = abertoProp !== undefined;
  const aberto = controlado ? abertoProp : abertoInterno;
  const alternar = () => {
    if (controlado) onAlternar?.();
    else setAbertoInterno((v) => !v);
  };

  return (
    <section data-neon-box className={`cartao relative ${className}`}>
      {title && (
        <div className={`cartao-cabecalho relative z-30 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 ${collapsible && !aberto ? 'pb-3' : ''}`}>
          {/* O texto segue em maiúsculas no código; o CSS mostra só a 1ª letra (siglas ficam inteiras). */}
          <h3 className="cartao-titulo titulo-tema" data-frase={SIGLAS.includes(title) ? undefined : ''}>
            {title}
          </h3>
          <div className="flex items-center gap-2">
            {actions}
            {collapsible && (
              <button
                type="button"
                onClick={alternar}
                aria-label={aberto ? `Ocultar ${title}` : `Mostrar ${title}`}
                aria-expanded={aberto}
                title={aberto ? `Ocultar ${title}` : `Mostrar ${title}`}
                className="flex items-center justify-center p-1.5 text-slate-400 hover:text-slate-100 focus:text-slate-100 transition-all cursor-pointer active:scale-95"
              >
                <ChevronDown size={20} className={`transition-transform ${aberto ? 'rotate-180' : ''}`} />
              </button>
            )}
          </div>
        </div>
      )}
      {(!collapsible || aberto) && <div className="cartao-corpo relative z-20">{children}</div>}
    </section>
  );
};

export default NeonCard;
