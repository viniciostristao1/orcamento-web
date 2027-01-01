#!/usr/bin/env python3
"""Ponte do Gerador de Orçamentos: o que o Claude usa no chat. REF = p-… previsão, o-… orçamento, f-… flyer, r-… lembrete avulso.

Consultar (lê a última foto que o app mandou; a 1ª linha diz de quando é):
  orc.py info
  orc.py contatados [--sem-agendar]      Lista de Previsões: já contatados (e só os que não têm "Agendado" na nota)
  orc.py proximas                        Lista de Previsões: ainda não contatados
  orc.py lembretes [--vencidos]          todos os lembretes: previsões, orçamentos, flyers e avulsos
  orc.py historico [N] [--contatados]    orçamentos com valor, do mais novo ao mais antigo (padrão 20; 0 = todos)
  orc.py flyers [N]
  orc.py busca TERMO                     nome, placa, chassi, telefone, nº, veículo, item, nota (em tudo)
  orc.py ver REF                         o registro inteiro (orçamento: cada item com o valor)

Pedir mudança (vai para a caixa; o app aberto no PC aplica em até 1 minuto):
  orc.py contatado REF [REF…] sim|nao
  orc.py lembrete REF DIA HH:MM [observação]     DIA = AAAA-MM-DD, hoje, amanha ou +N (dias)
  orc.py lembrete REF tirar
  orc.py lembrete-novo DIA HH:MM texto           avulso, sem cliente ligado
  orc.py agendado REF AAAA-MM-DD|sim|nao         escreve "Agendado para …" na 1ª linha da nota
  orc.py nota REF texto                          SUBSTITUI a nota (ver antes com `ver`)
  orc.py contato REF [nome=…] [telefone=…]

Caixa:  orc.py fila | resultados [ID…] | cancelar ID
Segredo: orc.py codigo   (código de conexão; só se o dono pedir)
Apagar a cópia dos dados daqui: orc.py apagar-copia"""
import datetime, fcntl, json, os, re, shutil, sys, time, unicodedata, uuid
os.environ['TZ'] = 'America/Sao_Paulo'; time.tzset()  # a VPS está em UTC
PASTA = os.environ.get('PONTE_PASTA', '/var/lib/orcamento-ponte')
ENV = os.environ.get('PONTE_ENV', '/opt/orcamento-ponte/.env')
E, X = f'{PASTA}/estado.json', f'{PASTA}/extrato.json'
MIN = '0.264.0'  # primeira versão do app que conhece os pedidos; pedido novo = versão própria em `pedir`


def trava(fn):
    with open(E + '.lock', 'a') as lk:
        fcntl.flock(lk, fcntl.LOCK_EX)
        try: est = json.load(open(E))
        except Exception: est = {}
        est.setdefault('cmds', []); est.setdefault('resultados', [])
        antes = json.dumps(est)
        r = fn(est)
        if json.dumps(est) != antes:
            with open(E + '.tmp', 'w') as f: json.dump(est, f, ensure_ascii=False)
            os.chmod(E + '.tmp', 0o640)
            if os.geteuid() == 0 and 'PONTE_PASTA' not in os.environ: shutil.chown(E + '.tmp', 'orcponte', 'orcponte')
            os.replace(E + '.tmp', E)
        return r


def quando(t): return time.strftime('%d/%m/%Y %H:%M', time.localtime(t))
def sem_acento(s): return ''.join(c for c in unicodedata.normalize('NFD', str(s).lower()) if unicodedata.category(c) != 'Mn')
def reais(v): return f'R$ {float(v or 0):,.2f}'.replace(',', '_').replace('.', ',').replace('_', '.')
def dia_hora(iso): return f'{iso[8:10]}/{iso[5:7]}/{iso[:4]} {iso[11:16]}' if iso else ''
def agora_iso(): return time.strftime('%Y-%m-%dT%H:%M')
def agendado(r):
    m = re.match(r'agendad[oa]\b[^\n]*', (r.get('nota') or '').strip(), re.I)
    return m.group(0) if m else ''


def foto():
    try: return json.load(open(X))
    except Exception: sys.exit('Ainda não há foto: o dono precisa abrir o Orçamentos e colar o código em Configurações → Ponte com o Claude.')


def cabecalho(d):
    visto = (trava(lambda e: e.get('app')) or {}).get('quando', 0)
    atras = (time.time() - visto) / 60
    vivo = 'o app está aberto agora, então está em dia' if atras < 3 else f'app visto pela última vez em {quando(visto)}; o que mudou depois não aparece'
    print(f"[dados de {quando(d['atualizado'])}; {vivo}]")


def linha_lembrete(r):
    if not r.get('lembrete'): return ''
    return f" | lembrete {dia_hora(r['lembrete'])}{' VENCIDO' if r['lembrete'] <= agora_iso() else ''}{' (' + r['obs'] + ')' if r.get('obs') else ''}"


def linha(r):
    t = r['ref'][0]
    nome = r.get('nome') or '(sem nome)'
    if t == 'r': return f"{r['ref']} | avulso: {nome}{linha_lembrete(r)}"
    fone = f" | {r['telefone']}" if r.get('telefone') else ''
    cont = ''
    if r.get('contatado'): cont = ' | contatado' + (f" em {r['contatadoEm']}" if r.get('contatadoEm') else '')
    if t == 'p':
        nota = (r.get('nota') or '').strip().replace('\n', ' / ')
        return f"{r['ref']} | {nome}{fone} | {r.get('veiculo') or r.get('chassi')} | revisão prevista {r.get('prevista')}{cont}{linha_lembrete(r)}{' | nota: ' + nota if nota else ''}"
    if t == 'f': return f"{r['ref']} | {nome}{fone} | pneu {r.get('medida')} | {r.get('data')}{cont}{linha_lembrete(r)}"
    ap = {'aprovado': ' | APROVADO', 'parcial': ' | PARCIAL', 'naoAprovado': ' | NÃO APROVADO'}.get(r.get('aprovacao'), '')
    liq = f" (com desconto {reais(r['comDesconto'])})" if r.get('desconto') else ''
    return f"{r['ref']} | nº {r.get('numero') or '-'} | {r.get('data')} | {nome}{fone} | placa {r.get('placa') or '-'} | {reais(r.get('total'))}{liq} | {len(r.get('itens', []))} itens{ap}{cont}{linha_lembrete(r)}"


def mostrar(d, lista, titulo):
    cabecalho(d)
    print(f'{titulo}: {len(lista)}')
    for r in lista: print(linha(r))


def todos(d): return d['previsoes'] + d['orcamentos'] + d['flyers'] + d['rapidos']


def achar(ref):
    r = next((x for x in todos(foto()) if x['ref'] == ref), None)
    return r or sys.exit(f'não há "{ref}" na foto: procure com `busca`')


def por_data(lista): return sorted(lista, key=lambda r: '-'.join(reversed((r.get('prevista') or '').split('/'))))


def ler_dia(s):
    hoje = datetime.date.today()
    if s == 'hoje': return hoje
    if s in ('amanha', 'amanhã'): return hoje + datetime.timedelta(1)
    if re.fullmatch(r'\+\d{1,3}', s): return hoje + datetime.timedelta(int(s))
    try: return datetime.date.fromisoformat(s)
    except ValueError: sys.exit(f'dia inválido "{s}" (AAAA-MM-DD, hoje, amanha ou +N)')


def ler_quando(dia, hora):
    if not re.fullmatch(r'([01]\d|2[0-3]):[0-5]\d', hora): sys.exit(f'hora inválida "{hora}" (HH:MM)')
    q = f'{ler_dia(dia).isoformat()}T{hora}'
    if q <= agora_iso(): sys.exit(f'{dia_hora(q)} já passou')
    return q


def pedir(op, **campos):
    cmd = {'id': uuid.uuid4().hex[:12], 'op': op, 'criado': time.time(), 'min': MIN, **campos}

    def f(e):
        if not e.get('aparelho'): sys.exit('A ponte está desligada no app: nada foi pedido.')
        if len(e['cmds']) >= 200: sys.exit('caixa cheia')
        e['cmds'].append(cmd)
    trava(f)
    print(f"na caixa: {cmd['id']}")


def consultar(a):
    d, op = foto(), a[0]
    n = next((int(x) for x in a[1:] if x.isdigit()), 20)
    if op == 'info':
        cabecalho(d)
        p = d['previsoes']
        print(f"app v{d.get('versao')}; previsões: {len(p)} ({sum(r['contatado'] for r in p)} contatados); orçamentos: {len(d['orcamentos'])}; flyers: {len(d['flyers'])}; lembretes avulsos: {len(d['rapidos'])}")
    elif op == 'contatados':
        l = [r for r in por_data(d['previsoes']) if r['contatado'] and not ('--sem-agendar' in a and agendado(r))]
        mostrar(d, l, 'Contatados sem agendar' if '--sem-agendar' in a else 'Contatados')
        if '--sem-agendar' in a: print('(agendado = nota que começa com "Agendado"; quem agendou e não foi anotado também aparece aqui)')
    elif op == 'proximas': mostrar(d, [r for r in por_data(d['previsoes']) if not r['contatado']], 'Próximas (não contatados)')
    elif op == 'lembretes':
        l = sorted((r for r in todos(d) if r.get('lembrete')), key=lambda r: r['lembrete'])
        if '--vencidos' in a: l = [r for r in l if r['lembrete'] <= agora_iso()]
        mostrar(d, l, 'Lembretes vencidos' if '--vencidos' in a else 'Lembretes')
    elif op in ('historico', 'flyers'):
        l = d['orcamentos' if op == 'historico' else 'flyers']
        if '--contatados' in a: l = [r for r in l if r['contatado']]
        mostrar(d, l[:n or None], f'{"Orçamentos" if op == "historico" else "Flyers"} ({len(l)} ao todo), mostrando')
    elif op == 'busca':
        termo = sem_acento(' '.join(a[1:])).strip() or sys.exit('falta o termo')
        digitos = re.sub(r'\D', '', termo)

        def bate(r):
            if termo in sem_acento(' '.join(str(v) for k, v in r.items() if k not in ('ref', 'itens', 'contatado')) + ' '.join(i['d'] for i in r.get('itens', []))): return True
            return len(digitos) >= 4 and digitos in re.sub(r'\D', '', r.get('telefone') or '')
        mostrar(d, [r for r in todos(d) if bate(r)], f'Achados com "{termo}"')
    elif op == 'ver':
        r = next((x for x in todos(d) if x['ref'] == (a[1] if len(a) > 1 else '')), None) or sys.exit('REF não encontrada')
        cabecalho(d); print(linha(r))
        if r['ref'][0] == 'o':
            print(f"revisão no orçamento: {r.get('revisao') or 0}; desconto: {r.get('desconto') or 0}%")
            for i in r['itens']: print(f"  - {i['d']}: {reais(i['v'])}{' (não realizado)' if i.get('fora') else ''}")
        elif r['ref'][0] == 'f': print(r.get('tabela'))
        elif r['ref'][0] == 'p': print(f"chassi {r.get('chassi')}; km alvo {r.get('km')}; mensagem aberta em {r.get('mensagemEm') or '-'}\nnota: {r.get('nota') or '-'}")


def mudar(a):
    op = a[0]
    if op == 'lembrete-novo':
        if len(a) < 4: sys.exit(__doc__)
        q, texto = ler_quando(a[1], a[2]), ' '.join(a[3:])
        if len(texto) > 120: sys.exit('texto passa de 120 letras')
        print(f'lembrete avulso em {dia_hora(q)}: {texto}')
        return pedir('lembrete_novo', quando=q, texto=texto)
    if len(a) < 3: sys.exit(__doc__)
    if op == 'contatado':
        if a[-1] not in ('sim', 'nao', 'não'): sys.exit('termine com sim ou nao')
        alvos = [achar(x) for x in a[1:-1]]
        if any(r['ref'][0] == 'r' for r in alvos): sys.exit('lembrete avulso não tem "contatado"')
        for r in alvos:
            print(('marcar como contatado: ' if a[-1] == 'sim' else 'tirar de contatados: ') + linha(r))
            pedir('contatado', alvo=r['ref'], valor=a[-1] == 'sim')
        return
    r = achar(a[1])
    if op != 'lembrete' and r['ref'][0] != 'p': sys.exit('isto só vale para a Lista de Previsões (p-…)')
    print('alvo: ' + linha(r))
    if op == 'lembrete' and a[2] == 'tirar': return pedir('lembrete', alvo=r['ref'], quando=None)
    if op == 'lembrete':
        if len(a) < 4: sys.exit(__doc__)
        q, obs = ler_quando(a[2], a[3]), ' '.join(a[4:])
        if len(obs) > 120: sys.exit('observação passa de 120 letras')
        print(f'novo lembrete: {dia_hora(q)}')
        return pedir('lembrete', alvo=r['ref'], quando=q, **({'obs': obs} if obs else {}))
    if op == 'agendado':
        data = None if a[2] in ('nao', 'não') else '' if a[2] == 'sim' else ler_dia(a[2]).strftime('%d/%m/%Y')
        return pedir('agendado', alvo=r['ref'], data=data)
    if op == 'nota':
        texto = ' '.join(a[2:])
        if len(texto) > 500: sys.exit('nota passa de 500 letras')
        return pedir('nota', alvo=r['ref'], texto=texto)
    campos = dict(x.partition('=')[::2] for x in a[2:])
    if not campos or set(campos) - {'nome', 'telefone'}: sys.exit('use nome=… e/ou telefone=…')
    pedir('contato', alvo=r['ref'], **campos)


def caixa(a):
    op = a[0]
    if op == 'fila': print(json.dumps(trava(lambda e: e['cmds']), ensure_ascii=False, indent=1))
    elif op == 'resultados':
        for r in trava(lambda e: e['resultados']):
            if len(a) == 1 or r['id'] in a[1:]: print(f"{r['id']} {'FEITO' if r['ok'] else 'FALHOU'} {quando(r['quando'])}: {r['msg']}")
        espera = [c['id'] for c in trava(lambda e: e['cmds']) if len(a) == 1 or c['id'] in a[1:]]
        if espera: print('ainda esperando o app: ' + ' '.join(espera))
    elif op == 'cancelar':
        def f(e):
            antes = len(e['cmds']); e['cmds'] = [c for c in e['cmds'] if c['id'] not in a[1:]]; return antes - len(e['cmds'])
        print('cancelados:', trava(f))
    elif op == 'codigo':
        env = dict(l.strip().split('=', 1) for l in open(ENV) if '=' in l)
        print(f"{env['PONTE_URL']}|{env['PONTE_TOKEN']}")
    elif op == 'apagar-copia':
        trava(lambda e: (e.clear(), e.update(cmds=[], resultados=[])))
        if os.path.exists(X): os.remove(X)
        print('cópia apagada e ponte desligada; para voltar, colar o código de novo no app')


if __name__ == '__main__':
    args = sys.argv[1:]
    for nomes, fn in ((('info', 'contatados', 'proximas', 'lembretes', 'historico', 'flyers', 'busca', 'ver'), consultar),
                      (('contatado', 'lembrete', 'lembrete-novo', 'agendado', 'nota', 'contato'), mudar),
                      (('fila', 'resultados', 'cancelar', 'codigo', 'apagar-copia'), caixa)):
        if args and args[0] in nomes: fn(args); break
    else: sys.exit(__doc__)
