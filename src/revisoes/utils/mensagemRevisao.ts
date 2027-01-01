import { formatarKmPtBr, parseDataPtBr, somarMeses } from './parseRevisoes';
import type { RevisaoAgendada } from './historicoRevisoes';

/** Modelos de duas palavras; o resto é a primeira palavra do veículo ("HILUX CD DSL 4X4 SRV AT" → "HILUX"). */
const MODELO_DUPLO = /^(COROLLA CROSS|YARIS CROSS|LAND CRUISER|GR (?:COROLLA|YARIS|SUPRA|86))\b/;
/** "a Hilux", "a SW4"; os demais (Corolla, Yaris, Etios, RAV4…) são "o". */
const FEMININOS = ['HILUX', 'SW4', 'BANDEIRANTE'];

/** Só o modelo, como o cliente chama o carro. Vazio quando a previsão não tem veículo. */
export function modeloCurto(veiculo: string): string {
  const v = veiculo.trim().replace(/\s+/g, ' ').toUpperCase().replace(/^TOYOTA /, '').replace(/^HILUX SW4\b/, 'SW4');
  return v.match(MODELO_DUPLO)?.[1] ?? v.match(/^[^\s/,-]+/)?.[0] ?? '';
}

const saudacao = (hora: number): string => (hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite');

/**
 * Mensagem de prospecção do lembrete de revisão (texto do usuário, 29/12/2026). O km é o alvo da previsão:
 * último km registrado + 10.000. Previsão "pelo limite" (12 meses chegam antes do km) fala de tempo, não de km.
 */
export function mensagemRevisao(
  r: Pick<RevisaoAgendada, 'veiculo' | 'kmAlvo' | 'motivoPrevisao' | 'ultimaAbertura'>,
  agora: Date = new Date(),
): string {
  const modelo = modeloCurto(r.veiculo ?? '');
  const feminino = FEMININOS.includes(modelo);
  const ultima = parseDataPtBr(r.ultimaAbertura ?? '');
  const passouDeUmAno = ultima !== null && agora.getTime() > somarMeses(ultima, 13).getTime();
  // Posto à mão pelo chat: sem passagem, não há km nem tempo para citar.
  const motivo = !ultima && !r.motivoPrevisao
    ? 'está chegando a hora da próxima revisão. '
    : r.motivoPrevisao === 'limite'
    ? passouDeUmAno
      ? 'já faz mais de 1 ano da última revisão. '
      : `${feminino ? 'ela' : 'ele'} está completando 1 ano da última revisão. `
    : `${feminino ? 'ela pode estar próxima' : 'ele pode estar próximo'} dos ${formatarKmPtBr(r.kmAlvo)} km pelo seu ritmo. `;
  return (
    `${saudacao(agora.getHours())}. Aqui é Vinícios da Toyota Weiand Lajeado. ` +
    `Cuidamos ${feminino ? 'da sua' : 'do seu'} ${modelo || 'Toyota'} aqui na loja e, pelos registros, ${motivo}` +
    'Quer que eu deixe um horário reservado?'
  );
}
