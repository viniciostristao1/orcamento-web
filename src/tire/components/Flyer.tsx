import React from 'react';
import { PromoInfo } from '../types';
import { FlyerVitrine } from './FlyerVitrine';

interface FlyerProps {
  data: PromoInfo;
  flyerRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Nó do PNG do flyer (750px). Um layout só desde 23/12/2026: a "Vitrine da loja"
 * (foto da loja + logo de cada marca); os outros seis eram testes e saíram.
 */
export const Flyer: React.FC<FlyerProps> = ({ data, flyerRef }) => (
  <div
    ref={flyerRef}
    data-saida="flyer"
    data-layout="vitrine"
    className="bg-white text-slate-900 w-[750px] shadow-2xl overflow-hidden font-sans border border-slate-200"
    style={{ minHeight: 'auto' }}
  >
    {data.tires.length > 0 ? (
      <FlyerVitrine data={data} />
    ) : (
      <div className="p-5 bg-slate-50">
        <div className="h-[200px] flex items-center justify-center text-slate-300 font-bold uppercase tracking-widest text-sm border-2 border-dashed border-slate-200 rounded-[2rem]">
          Aguardando dados...
        </div>
      </div>
    )}
  </div>
);
