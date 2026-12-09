import React, { useEffect, useRef, useState } from 'react';
import {
  EVENTO_HISTORICO_CORTADO,
  EVENTO_HISTORICO_FALHOU,
  type DetalheCorte,
  type QualHistorico,
} from '../utils/limiteHistorico';

/**
 * v0.251: avisos dos históricos (todas as abas), no canto inferior esquerdo.
 * - Corte: o histórico passou do limite e os mais antigos sem lembrete/marca saíram (some em 12 s).
 * - Falha: a memória do navegador encheu e o registro NÃO foi salvo (fica até fechar — é sério).
 * Antes os dois eram silêncio.
 */
const AvisosArmazenamento: React.FC = () => {
  const [corte, setCorte] = useState<DetalheCorte | null>(null);
  const [falha, setFalha] = useState<QualHistorico | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    const aoCortar = (e: Event) => {
      const d = (e as CustomEvent<DetalheCorte>).detail;
      if (!d || !d.removidos) return;
      setCorte(d);
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCorte(null), 12000);
    };
    const aoFalhar = (e: Event) => {
      const d = (e as CustomEvent<{ qual: QualHistorico }>).detail;
      setFalha(d?.qual ?? 'orçamentos');
    };
    window.addEventListener(EVENTO_HISTORICO_CORTADO, aoCortar);
    window.addEventListener(EVENTO_HISTORICO_FALHOU, aoFalhar);
    return () => {
      window.removeEventListener(EVENTO_HISTORICO_CORTADO, aoCortar);
      window.removeEventListener(EVENTO_HISTORICO_FALHOU, aoFalhar);
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  if (!corte && !falha) return null;
  return (
    <div className="fixed left-6 bottom-6 z-[250] flex flex-col items-start gap-3 max-w-[min(520px,92vw)] print:hidden">
      {falha && (
        <div role="alert" className="flex items-start gap-4 bg-red-950 border border-red-500 rounded-2xl px-5 py-3 shadow-2xl">
          <span className="text-sm font-bold text-red-100">
            NÃO foi possível salvar no histórico de {falha}: a memória do navegador está cheia. Faça um backup
            (engrenagem ⚙) e apague registros antigos.
          </span>
          <button
            type="button"
            onClick={() => setFalha(null)}
            className="shrink-0 text-sm font-black uppercase tracking-widest text-red-200 hover:text-white cursor-pointer"
          >
            Fechar
          </button>
        </div>
      )}
      {corte && (
        <div role="status" className="flex items-start gap-4 bg-slate-900 border border-amber-500/70 rounded-2xl px-5 py-3 shadow-2xl">
          <span className="text-sm font-bold text-amber-100">
            Histórico de {corte.qual} cheio ({corte.max}): {corte.removidos}{' '}
            {corte.removidos === 1 ? 'registro antigo saiu' : 'registros antigos saíram'}. Os com lembrete, cor ou
            aprovação ficam. Dica: faça backup na engrenagem ⚙.
          </span>
          <button
            type="button"
            onClick={() => setCorte(null)}
            className="shrink-0 text-sm font-black uppercase tracking-widest text-amber-300 hover:text-amber-200 cursor-pointer"
          >
            OK
          </button>
        </div>
      )}
    </div>
  );
};

export default AvisosArmazenamento;
