import React from 'react';
import { BellRing, Clock, X } from 'lucide-react';
import { formatarLembrete, type LembreteVencido } from '../utils/lembretes';

interface LembreteHistoricoProps {
  item: LembreteVencido;
  /** Botão principal: históricos navegam + concluem; rápido abre o sino (sem concluir). */
  onIrPara: (item: LembreteVencido) => void;
  /** Relógio: abre o sino com a reprogramação (sem concluir). */
  onReprogramar: (item: LembreteVencido) => void;
  /** X: esconde só esta caixinha (volta se a lista de vencidos mudar). */
  onDispensar: (item: LembreteVencido) => void;
}

const NOME_ORIGEM: Record<LembreteVencido['origem'], string> = {
  orcamento: 'Orçamento',
  flyer: 'Flyer',
  revisao: 'Revisão',
  rapido: 'Rápido',
};

/** Um lembrete vencido = uma caixinha na faixa do alto da página (o `App` põe uma por vencido). */
const LembreteHistorico: React.FC<LembreteHistoricoProps> = ({ item, onIrPara, onReprogramar, onDispensar }) => {
  const nomeAcao =
    item.origem === 'rapido'
      ? `Ver lembrete ${item.rotulo} no sino`
      : item.origem === 'revisao'
        ? `Ir para revisão ${item.rotulo}`
        : `Ir para orçamento ${item.rotulo}`;
  const tituloIr =
    item.origem === 'rapido'
      ? `Ver "${item.rotulo}" no sino (sem concluir)`
      : `Abrir ${item.origem === 'flyer' ? 'flyer' : item.origem === 'revisao' ? 'revisão' : 'orçamento'} ${item.rotulo} (conclui o lembrete)`;
  const hora = formatarLembrete(item.quando);

  return (
    <div
      data-lembrete={`${item.origem}:${item.id}`}
      className="shrink-0 flex items-center gap-2 rounded-xl pl-3 pr-1.5 py-1.5"
      style={{ backgroundColor: 'var(--tema-parcial-f)', color: 'var(--tema-parcial)' }}
    >
      <BellRing size={18} className="shrink-0" />
      <button
        type="button"
        onClick={() => onIrPara(item)}
        aria-label={nomeAcao}
        title={tituloIr}
        className="max-w-[230px] text-left cursor-pointer leading-tight hover:underline"
      >
        <span className="block truncate text-sm font-bold">{item.rotulo}</span>
        <span className="block truncate text-xs">
          {NOME_ORIGEM[item.origem]}
          {hora ? ` · ${hora}` : ''}
        </span>
      </button>
      <button
        type="button"
        onClick={() => onReprogramar(item)}
        aria-label={`Reprogramar lembrete ${item.rotulo}`}
        title="Reprogramar (sem concluir)"
        className="p-1.5 rounded-lg cursor-pointer hover:bg-black/10"
      >
        <Clock size={16} />
      </button>
      <button
        type="button"
        onClick={() => onDispensar(item)}
        aria-label={`Dispensar lembrete ${item.rotulo}`}
        title="Dispensar (volta se a lista mudar)"
        className="p-1.5 rounded-lg cursor-pointer hover:bg-black/10"
      >
        <X size={16} />
      </button>
    </div>
  );
};

export default LembreteHistorico;
