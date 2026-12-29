/**
 * Prospecção em um clique (extensão do Chrome no HSV): recebe o texto da página, calcula a próxima revisão, salva na
 * Lista de Previsões e diz à extensão o que fazer. Vencida (data prevista até hoje) = WhatsApp com a mensagem pronta;
 * ainda longe = só o lembrete no dia. Nada sai do navegador e nada é enviado sozinho.
 */
import { listarHistorico } from '../../utils/historico';
import { linkPrograma, temTelefoneValido, urlWhats } from '../../utils/telefone';
import {
  adicionarAhistoricoRevisoes,
  dataPtBrParaISOManha,
  listarHistoricoRevisoes,
  type RevisaoAgendada,
} from './historicoRevisoes';
import { mensagemRevisao, modeloCurto } from './mensagemRevisao';
import { formatarDataPtBr, formatarKmPtBr, parseDataPtBr, parseTextoRevisoes, projetarProxima } from './parseRevisoes';

export const MSG_HSV = 'orcamento-hsv';
export const MSG_HSV_RECEBIDO = 'orcamento-hsv-recebido';

export interface PedidoHsv {
  tipo: typeof MSG_HSV;
  /** Um por clique: a extensão repete até o app responder, e o app só atende uma vez. */
  id: string;
  /** Texto da página do HSV (o mesmo que o usuário copiava à mão). */
  texto: string;
  /** Digitados na caixinha do HSV; vazios = procurar pelo chassi no que já está salvo. */
  nome: string;
  telefone: string;
}

export function ehPedidoHsv(d: unknown): d is PedidoHsv {
  const p = d as PedidoHsv | null;
  return (
    typeof p === 'object' && p !== null && p.tipo === MSG_HSV && typeof p.id === 'string' && p.id !== '' &&
    typeof p.texto === 'string' && typeof p.nome === 'string' && typeof p.telefone === 'string'
  );
}

export interface RespostaHsv {
  estado: 'erro' | 'falta-contato' | 'agendado' | 'mensagem';
  /** Frase para a caixinha do HSV. */
  texto: string;
  nome: string;
  telefone: string;
  /** Conversa com a mensagem escrita (só em `mensagem`). */
  link?: string;
  linkNavegador?: string;
  /** Abrir a conversa sozinho; falso quando há algo para conferir antes. */
  abrir?: boolean;
}

/** Nome e telefone já conhecidos deste chassi: Lista de Previsões; sem telefone nela, o orçamento mais novo. */
function contatoConhecido(chassi: string): { nome: string; telefone: string } {
  const igual = (c: string | undefined): boolean => (c ?? '').trim().toUpperCase() === chassi;
  const previsao = listarHistoricoRevisoes().find((r) => igual(r.chassi));
  if (previsao && temTelefoneValido(previsao.telefone)) return { nome: previsao.nome, telefone: previsao.telefone };
  const orcamento = listarHistorico().find((r) => igual(r.chassi) && temTelefoneValido(r.telefone));
  return {
    nome: previsao?.nome || (orcamento?.nome ?? ''),
    telefone: orcamento?.telefone ?? '',
  };
}

export function prospectar(p: Pick<PedidoHsv, 'texto' | 'nome' | 'telefone'>, agora: Date = new Date()): RespostaHsv {
  const nada = { nome: '', telefone: '' };
  const dados = parseTextoRevisoes(p.texto);
  const projecao = projetarProxima(dados.passagens);
  const chassi = dados.chassi.trim().toUpperCase();
  if (!chassi) return { estado: 'erro', texto: 'Não achei o chassi nesta página. Busque o veículo no HSV primeiro.', ...nada };
  if (!projecao) return { estado: 'erro', texto: 'Este veículo não tem passagens para calcular a próxima revisão.', ...nada };

  const conhecido = contatoConhecido(chassi);
  const nome = p.nome.trim().toUpperCase() || conhecido.nome;
  const telefone = p.telefone.trim() || conhecido.telefone;
  const vence = parseDataPtBr(projecao.dataPrevista);
  const hoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate(), 23, 59);
  const vencida = vence !== null && vence.getTime() <= hoje.getTime();
  const resumo = `${modeloCurto(dados.veiculo) || chassi}: próxima revisão em ${projecao.dataPrevista}, ${formatarKmPtBr(projecao.kmAlvo)} km`;
  if (!temTelefoneValido(telefone)) {
    const motivo = p.telefone.trim() ? 'Esse número não parece certo: digite com DDD.' : 'Falta o contato do cliente.';
    return { estado: 'falta-contato', texto: `${resumo}${vencida ? ' (vencida)' : ''}. ${motivo}`, nome, telefone };
  }

  const antes = listarHistoricoRevisoes().find((r) => (r.chassi ?? '').trim().toUpperCase() === chassi);
  const novo: Omit<RevisaoAgendada, 'id' | 'criadoEm' | 'adicionadoEm'> = {
    chassi,
    veiculo: dados.veiculo,
    nome,
    telefone,
    ultimaAbertura: projecao.baseAbertura,
    ultimoKm: projecao.baseKm,
    kmAlvo: projecao.kmAlvo,
    revisaoProxima: projecao.revisaoProxima,
    dataPrevista: projecao.dataPrevista,
    motivoPrevisao: projecao.motivoPrevisao,
    ritmoKmPorDia: projecao.kmPorDia,
    // Vencida: a conversa abre agora, então não fica também um lembrete atrasado no alto.
    lembreteEm: vencida ? null : dataPtBrParaISOManha(projecao.dataPrevista),
    observacao: antes?.observacao ?? '',
    ...(vencida ? { mensagemEm: formatarDataPtBr(agora) } : {}),
  };
  adicionarAhistoricoRevisoes(novo);
  // O navegador pode recusar a gravação (memória cheia): nunca dizer que salvou sem conferir.
  const salvo = listarHistoricoRevisoes().find((r) => r.chassi === chassi);
  if (!salvo || salvo.telefone !== telefone || salvo.dataPrevista !== projecao.dataPrevista) {
    return { estado: 'erro', texto: 'Não consegui salvar: a memória do navegador está cheia. Faça o backup e apague históricos antigos.', nome, telefone };
  }

  const alertas: string[] = [];
  if (dados.ignoradas > 0) alertas.push(`${dados.ignoradas === 1 ? 'Uma passagem não foi lida' : `${dados.ignoradas} passagens não foram lidas`}: confira a previsão.`);
  if (!vencida) {
    return { estado: 'agendado', texto: [`${resumo}.`, 'Lembrete marcado para esse dia.', ...alertas].join(' '), nome, telefone };
  }
  if (antes?.mensagemEm) alertas.push(`Você já abriu a mensagem deste cliente em ${antes.mensagemEm}.`);
  const mensagem = mensagemRevisao(novo, agora);
  return {
    estado: 'mensagem',
    texto: [`${resumo} (vencida).`, ...alertas].join(' '),
    nome,
    telefone,
    link: linkPrograma(telefone, mensagem) ?? undefined,
    linkNavegador: urlWhats(telefone, mensagem) ?? undefined,
    abrir: alertas.length === 0,
  };
}
