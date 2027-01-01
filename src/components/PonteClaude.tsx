import React, { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { PONTE_EVENTO, conectarPonte, desconectarPonte, estadoPonte, sincronizar } from '../utils/ponte';

const BOTAO = 'w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl transition-all active:scale-95 cursor-pointer text-xs font-black uppercase tracking-widest disabled:opacity-50';

/** Configurações → "Ponte com o Claude": cola o código uma vez; depois só mostra se está funcionando. */
const PonteClaude: React.FC = () => {
  const [aberto, setAberto] = useState(false);
  const [estado, setEstado] = useState(estadoPonte);
  const [codigo, setCodigo] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    const ler = () => setEstado(estadoPonte());
    window.addEventListener(PONTE_EVENTO, ler);
    return () => window.removeEventListener(PONTE_EVENTO, ler);
  }, []);

  const fazer = async (acao: () => Promise<{ ok: boolean; msg: string } | void>) => {
    setOcupado(true);
    setMsg(null);
    const r = await acao();
    setMsg(r ?? null);
    if (r?.ok) setCodigo('');
    setEstado(estadoPonte());
    setOcupado(false);
  };

  const hora = estado.ultima ? new Date(estado.ultima).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : null;
  // Ligada e sem erro, a linha da última troca já diz tudo.
  const aviso = !estado.ligada ? msg : estado.erro ? { ok: false, msg: estado.erro } : null;

  return (
    <>
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-label={aberto ? 'Ocultar ponte com o Claude' : 'Mostrar ponte com o Claude'}
        aria-expanded={aberto}
        title={aberto ? 'Ocultar ponte com o Claude' : 'Mostrar ponte com o Claude'}
        className="w-full flex items-center justify-between px-3 pt-2 pb-3 cursor-pointer"
      >
        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Ponte com o Claude</span>
        <ChevronDown size={16} className={`text-slate-500 transition-transform ${aberto ? 'rotate-180' : ''}`} />
      </button>
      {aberto && (
        <div className="space-y-2 px-3">
          {estado.ligada ? (
            <>
              {!estado.erro && (
                <p className="text-xs font-bold text-green-400">{hora ? `Conectada. Última troca às ${hora}.` : 'Conectada.'}</p>
              )}
              <button type="button" disabled={ocupado} onClick={() => fazer(sincronizar)} className={BOTAO}>Atualizar agora</button>
              <button type="button" disabled={ocupado} onClick={() => fazer(desconectarPonte)} className={BOTAO}>Desconectar</button>
            </>
          ) : (
            <>
              <input
                type="password"
                autoComplete="off"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                placeholder="Cole aqui o código do chat"
                aria-label="Código de conexão"
                className="w-full campo-tema border border-slate-800 rounded-xl px-3 py-2 text-sm font-bold text-white focus:border-blue-500 outline-none"
              />
              <button type="button" disabled={ocupado || !codigo.trim()} onClick={() => fazer(() => conectarPonte(codigo))} className={BOTAO}>
                {ocupado ? 'Conectando…' : 'Conectar'}
              </button>
            </>
          )}
          {aviso && <p role="status" className={`text-xs font-bold ${aviso.ok ? 'text-green-400' : 'text-red-400'}`}>{aviso.msg}</p>}
          <p className="text-[10px] leading-relaxed text-slate-500">
            Ligada, envia ao seu servidor os históricos, a lista de previsões, os lembretes (com nome e telefone), as Notas e a
            aba Dados, para você perguntar e pedir mudanças no chat. O que falar de senha não é enviado. Desconectar apaga essa
            cópia.
          </p>
        </div>
      )}
    </>
  );
};

export default PonteClaude;
