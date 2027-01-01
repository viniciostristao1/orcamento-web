#!/usr/bin/env python3
"""Ponte do Gerador de Orçamentos: o que o Claude usa no chat. REF = p-… previsão, o-… orçamento, f-… flyer, r-… lembrete avulso,
n-… nota geral, t-… tabela e d-… nota da aba Dados.

Consultar (lê a última foto que o app mandou; a 1ª linha diz de quando é):
  orc.py info
  orc.py contatados [--sem-agendar]      Lista de Previsões: já contatados (e só os que não têm "Agendado" na nota)
  orc.py proximas                        Lista de Previsões: ainda não contatados
  orc.py lembretes [--vencidos]          todos os lembretes: previsões, orçamentos, flyers e avulsos
  orc.py historico [N] [--contatados]    orçamentos com valor, do mais novo ao mais antigo (padrão 20; 0 = todos)
  orc.py flyers [N]
  orc.py notas                           notas gerais (botão Notas)
  orc.py dados [SUB-ABA]                 tabelas e notas da aba Dados, com o número de cada linha
  orc.py excluidos                       o que foi excluído pelo chat e ainda tem cópia
  orc.py busca TERMO                     nome, placa, chassi, telefone, nº, veículo, item, nota, Dados (em tudo)
  orc.py ver REF                         o registro inteiro (orçamento: cada item com o valor)

Pedir mudança (vai para a caixa; o app aberto no PC aplica em até 1 minuto):
  orc.py contatado REF [REF…] sim|nao
  orc.py lembrete REF DIA HH:MM [observação]     DIA = AAAA-MM-DD, hoje, amanha ou +N (dias)
  orc.py lembrete REF tirar
  orc.py lembrete-novo DIA HH:MM texto           avulso, sem cliente ligado
  orc.py agendado REF AAAA-MM-DD|sim|nao         escreve "Agendado para …" na 1ª linha da nota
  orc.py nota REF texto                          SUBSTITUI a nota (ver antes com `ver`)
  orc.py contato REF [nome=…] [telefone=…]       no orçamento: nome=… chassi=…
  orc.py prevista REF AAAA-MM-DD                 muda a data prevista (o lembrete vai junto)
  orc.py cliente-novo nome=… data=AAAA-MM-DD [telefone=…] [veiculo=…] [chassi=…] [km=…]
  orc.py pesquisa AAAA-MM-DD                     data da última pesquisa (aba Revisões)
  orc.py aprovacao REF sim|nao|limpar            orçamento: aprovou tudo, não quis, tirar a marca
  orc.py aprovacao REF parcial fora=1,3          nº dos itens que NÃO fez (ver com `ver`)
  orc.py cor REF verde|vermelho|tirar            orçamento e flyer: verde quer fazer, vermelho só pesquisou
  orc.py nota-nova texto                         nota geral
  orc.py nota-mais REF texto                     acrescenta no fim (n-… ou d-…)
  orc.py nota-troca REF texto                    troca o texto inteiro (n-… ou d-…)
  orc.py linha REF N [Coluna=valor…] [marcar|desmarcar]     tabela de Dados; coluna pelo título ou número
  orc.py linha-nova REF Coluna=valor…
  orc.py excluir REF --confirmado                p, o, f, n; sem --confirmado só mostra o alvo. Guarda cópia
  orc.py desfazer ID                             devolve o excluído (ID do pedido de excluir)

Caixa:  orc.py fila | resultados [ID…] | cancelar ID
Segredo: orc.py codigo   (código de conexão; só se o dono pedir)
Apagar a cópia dos dados daqui: orc.py apagar-copia"""
import datetime, fcntl, json, os, re, shutil, sys, time, unicodedata, uuid
os.environ['TZ'] = 'America/Sao_Paulo'; time.tzset()  # a VPS está em UTC
PASTA = os.environ.get('PONTE_PASTA', '/var/lib/orcamento-ponte')
ENV = os.environ.get('PONTE_ENV', '/opt/orcamento-ponte/.env')
E, X = f'{PASTA}/estado.json', f'{PASTA}/extrato.json'
# Primeira versão do app que conhece cada pedido; pedido fora daqui não entra na fila.
MIN = {**dict.fromkeys(('contatado', 'lembrete', 'lembrete_novo', 'nota', 'agendado', 'contato'), '0.264.0'),
       **dict.fromkeys(('prevista', 'previsao_nova', 'ultima_pesquisa', 'aprovacao', 'cor', 'nota_nova', 'nota_texto', 'linha', 'linha_nova',
                        'excluir', 'desfazer_exclusao'), '0.265.0')}
OCULTO = '[oculto: fala de senha]'  # o app põe isto no lugar de nota ou linha que fala de senha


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
    if t in 'nd': return f"{r['ref']} | nota{' de ' + r['aba'] if t == 'd' else ''}: {r['texto']}"
    nome = r.get('nome') or '(sem nome)'
    if t == 'r': return f"{r['ref']} | avulso: {nome}{linha_lembrete(r)}"
    fone = f" | {r['telefone']}" if r.get('telefone') else ''
    cont = ''
    if r.get('contatado'): cont = ' | contatado' + (f" em {r['contatadoEm']}" if r.get('contatadoEm') else '')
    if t == 'p':
        nota = (r.get('nota') or '').strip().replace('\n', ' / ')
        return f"{r['ref']} | {nome}{fone} | {r.get('veiculo') or r.get('chassi')} | revisão prevista {r.get('prevista')}{cont}{linha_lembrete(r)}{' | nota: ' + nota if nota else ''}"
    if t == 'f': return f"{r['ref']} | {nome}{fone} | pneu {r.get('medida')} | {r.get('data')}{' | ' + r['cor'] if r.get('cor') else ''}{cont}{linha_lembrete(r)}"
    ap = {'aprovado': ' | APROVADO', 'parcial': ' | PARCIAL', 'naoAprovado': ' | NÃO APROVADO'}.get(r.get('aprovacao'), '')
    liq = f" (com desconto {reais(r['comDesconto'])})" if r.get('desconto') else ''
    if r.get('aprovacao') == 'parcial' or (r.get('aprovacao') == 'aprovado' and any(i.get('fora') for i in r['itens'])):
        ap += f" (itens feitos: {reais(sum(i['v'] for i in r['itens'] if not i.get('fora')))} de {reais(sum(i['v'] for i in r['itens']))})"
    if r.get('cor'): ap += ' | ' + {'verde': 'VERDE (quer fazer)', 'vermelho': 'VERMELHO (só pesquisou)'}[r['cor']]
    return f"{r['ref']} | nº {r.get('numero') or '-'} | {r.get('data')} | {nome}{fone} | placa {r.get('placa') or '-'} | {reais(r.get('total'))}{liq} | {len(r.get('itens', []))} itens{ap}{cont}{linha_lembrete(r)}"


def mostrar(d, lista, titulo):
    cabecalho(d)
    print(f'{titulo}: {len(lista)}')
    for r in lista: print(linha(r))


def todos(d): return d['previsoes'] + d['orcamentos'] + d['flyers'] + d['rapidos']


def notas(d): return d.get('notas', []) + [{**n, 'aba': a['aba']} for a in d.get('dados', []) for n in a['notas']]
def tabelas(d): return [{**t, 'aba': a['aba']} for a in d.get('dados', []) for t in a['tabelas']]


def linha_tabela(t, i):
    marca = '' if not t.get('marcadas') else '[x] ' if t['marcadas'][i] else '[ ] '
    return f"  {i + 1}. {marca}" + ' | '.join(f'{c}: {v}' for c, v in zip(t['titulos'], t['linhas'][i]) if v)


def achar(ref):
    d = foto()
    r = next((x for x in todos(d) + notas(d) + tabelas(d) if x['ref'] == ref), None)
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
    cmd = {'id': uuid.uuid4().hex[:12], 'op': op, 'criado': time.time(), 'min': MIN[op], **campos}

    def f(e):
        if not e.get('aparelho'): sys.exit('A ponte está desligada no app: nada foi pedido.')
        if len(e['cmds']) >= 200: sys.exit('caixa cheia')
        e['cmds'].append(cmd)
    trava(f)
    print(f"na caixa: {cmd['id']}")
    app = (trava(lambda e: e.get('app')) or {}).get('versao') or '0'
    if [int(x) for x in app.split('.')] < [int(x) for x in MIN[op].split('.')]:
        print(f'ATENÇÃO: o app dele estava na v{app} e este pedido precisa da v{MIN[op]}: fica na caixa até ele atualizar.')


def consultar(a):
    d, op = foto(), a[0]
    n = next((int(x) for x in a[1:] if x.isdigit()), 20)
    if op == 'info':
        cabecalho(d)
        p = d['previsoes']
        print(f"app v{d.get('versao')}; previsões: {len(p)} ({sum(r['contatado'] for r in p)} contatados); orçamentos: {len(d['orcamentos'])}; flyers: {len(d['flyers'])}; lembretes avulsos: {len(d['rapidos'])}; notas: {len(d.get('notas', []))}; sub-abas de Dados: {len(d.get('dados', []))}; última pesquisa: {d.get('ultimaPesquisa') or '-'}")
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
    elif op == 'notas': mostrar(d, d.get('notas', []), 'Notas gerais')
    elif op == 'excluidos':
        cabecalho(d)
        for x in d.get('lixeira', []): print(f"{x['pedido']} | {x['nome']} | excluído em {x['quando']}")
        if not d.get('lixeira'): print('nenhum')
    elif op == 'dados':
        cabecalho(d)
        filtro = sem_acento(' '.join(a[1:]))
        for aba in d.get('dados', []):
            if filtro not in sem_acento(aba['aba']): continue
            print(f"== {aba['aba']}")
            for t in aba['tabelas']:
                print(f"{t['ref']} | colunas: {', '.join(t['titulos'])}")
                for i in range(len(t['linhas'])): print(linha_tabela(t, i))
            for n_ in aba['notas']: print(linha({**n_, 'aba': aba['aba']}))
    elif op == 'busca':
        termo = sem_acento(' '.join(a[1:])).strip() or sys.exit('falta o termo')
        digitos = re.sub(r'\D', '', termo)

        def bate(r):
            if termo in sem_acento(' '.join(str(v) for k, v in r.items() if k not in ('ref', 'itens', 'contatado')) + ' '.join(i['d'] for i in r.get('itens', []))): return True
            return len(digitos) >= 4 and digitos in re.sub(r'\D', '', r.get('telefone') or '')
        mostrar(d, [r for r in todos(d) + notas(d) if bate(r)], f'Achados com "{termo}"')
        for t in tabelas(d):
            achou = [i for i, l in enumerate(t['linhas']) if termo in sem_acento(' '.join(l))]
            if achou: print(f"Dados, {t['aba']} ({t['ref']}):")
            for i in achou: print(linha_tabela(t, i))
    elif op == 'ver':
        r = next((x for x in todos(d) if x['ref'] == (a[1] if len(a) > 1 else '')), None) or sys.exit('REF não encontrada')
        cabecalho(d); print(linha(r))
        if r['ref'][0] == 'o':
            print(f"revisão no orçamento: {r.get('revisao') or 0}; desconto: {r.get('desconto') or 0}%")
            for n_, i in enumerate(r['itens'], 1): print(f"  {i.get('id', n_)}. {i['d']}: {reais(i['v'])}{' (não realizado)' if i.get('fora') else ''}")
        elif r['ref'][0] == 'f': print(r.get('tabela'))
        elif r['ref'][0] == 'p': print(f"chassi {r.get('chassi')}; km alvo {r.get('km')}; mensagem aberta em {r.get('mensagemEm') or '-'}\nnota: {r.get('nota') or '-'}")


def campos_de(lista, aceitos):
    campos = dict(x.partition('=')[::2] for x in lista)
    if not campos or set(campos) - set(aceitos): sys.exit('use ' + ' '.join(f'{x}=…' for x in aceitos))
    return campos


def data_br(s): return ler_dia(s).strftime('%d/%m/%Y')


def colunas(t, pares):
    out = {}
    for x in pares:
        c, igual, v = x.partition('=')
        iguais = [i for i, tit in enumerate(t['titulos']) if sem_acento(tit).strip() == sem_acento(c).strip()]
        i = iguais[0] if len(iguais) == 1 else int(c) - 1 if c.isdigit() else -1
        if not igual or not 0 <= i < len(t['titulos']): sys.exit(f'coluna "{c}" não existe; há: ' + ', '.join(t['titulos']))
        out[i] = v
    return out


def mudar_novo(a):
    op = a[0]
    if len(a) < 2: sys.exit(__doc__)
    if op == 'pesquisa': return pedir('ultima_pesquisa', data=data_br(a[1]))
    if op == 'nota-nova': return pedir('nota_nova', texto=' '.join(a[1:]))
    if op == 'desfazer': return pedir('desfazer_exclusao', pedido=a[1])
    if op == 'cliente-novo':
        c = campos_de(a[1:], ('nome', 'data', 'telefone', 'veiculo', 'chassi', 'km'))
        if not c.get('nome') or not c.get('data'): sys.exit('faltou nome=… ou data=…')
        iguais = [r for r in foto()['previsoes'] if sem_acento(c['nome']) in sem_acento(r.get('nome') or '')]
        if iguais: print('ATENÇÃO, nome parecido já na lista:\n' + '\n'.join(linha(r) for r in iguais))
        km = {'km': int(re.sub(r'\D', '', c.pop('km')))} if c.get('km') else {}
        return pedir('previsao_nova', **{**c, 'data': data_br(c['data']), **km})
    r = achar(a[1])
    if r['ref'][0] != 't': print('alvo: ' + linha(r))
    tipos = {'aprovacao': 'o', 'cor': 'of', 'prevista': 'p', 'nota-mais': 'nd', 'nota-troca': 'nd', 'linha': 't', 'linha-nova': 't', 'excluir': 'pofn'}[op]
    if r['ref'][0] not in tipos: sys.exit('esse pedido não vale para esse tipo de registro')
    if op == 'excluir':
        if a[2:] != ['--confirmado']: sys.exit('nada foi pedido: confirme o nome com o dono e repita com --confirmado')
        return pedir('excluir', alvo=r['ref'])
    if len(a) < 3: sys.exit(__doc__)
    if op == 'prevista': return pedir('prevista', alvo=r['ref'], data=data_br(a[2]))
    if op == 'cor':
        if a[2] not in ('verde', 'vermelho', 'tirar'): sys.exit('verde, vermelho ou tirar')
        return pedir('cor', alvo=r['ref'], valor=None if a[2] == 'tirar' else a[2])
    if op == 'aprovacao':
        voto = {'sim': 'aprovado', 'nao': 'naoAprovado', 'não': 'naoAprovado', 'limpar': None, 'parcial': 'parcial'}
        if a[2] not in voto: sys.exit('sim, nao, parcial ou limpar')
        if a[2] != 'parcial': return pedir('aprovacao', alvo=r['ref'], valor=voto[a[2]])
        fora = [int(x) for x in re.findall(r'\d+', ' '.join(a[3:]))]
        nomes = [i['d'] for i in r['itens'] if i['id'] in fora]
        if not fora or len(nomes) != len(set(fora)) or len(nomes) == len(r['itens']): sys.exit('fora=… com o nº dos itens que não fez (ver com `ver`)')
        print('ficam de fora: ' + '; '.join(nomes))
        return pedir('aprovacao', alvo=r['ref'], valor='parcial', fora=sorted(set(fora)))
    if op == 'nota-mais': return pedir('nota_texto', alvo=r['ref'], texto=' '.join(a[2:]), acrescentar=True)
    if op == 'nota-troca':
        if r['texto'] == OCULTO: sys.exit('nota com senha: só dá para acrescentar; trocar, ele faz no app')
        return pedir('nota_texto', alvo=r['ref'], texto=' '.join(a[2:]), antes=r['texto'])
    if op == 'linha-nova': return pedir('linha_nova', alvo=r['ref'], valores=colunas(r, a[2:]))
    n = int(a[2]) - 1 if a[2].isdigit() else -1
    if not 0 <= n < len(r['linhas']): sys.exit('linha não existe (ver com `dados`)')
    print(f"alvo: {r['aba']}\n" + linha_tabela(r, n))
    marca = {'marcada': x == 'marcar' for x in a[3:] if x in ('marcar', 'desmarcar')}
    valores = colunas(r, [x for x in a[3:] if x not in ('marcar', 'desmarcar')])
    if not marca and not valores: sys.exit('faltou Coluna=valor, marcar ou desmarcar')
    pedir('linha', alvo=r['ref'], linha=n, antes=r['linhas'][n], valores=valores, **marca)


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
        if any(r['ref'][0] not in 'pof' for r in alvos): sys.exit('"contatado" só vale para previsão, orçamento e flyer')
        for r in alvos:
            print(('marcar como contatado: ' if a[-1] == 'sim' else 'tirar de contatados: ') + linha(r))
            pedir('contatado', alvo=r['ref'], valor=a[-1] == 'sim')
        return
    r = achar(a[1])
    if r['ref'][0] not in {'lembrete': 'pofr', 'contato': 'po'}.get(op, 'p'): sys.exit('esse pedido não vale para esse tipo de registro')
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
    campos = campos_de(a[2:], ('nome', 'chassi') if r['ref'][0] == 'o' else ('nome', 'telefone'))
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
    for nomes, fn in ((('info', 'contatados', 'proximas', 'lembretes', 'historico', 'flyers', 'busca', 'ver', 'notas', 'dados', 'excluidos'), consultar),
                      (('prevista', 'cliente-novo', 'pesquisa', 'aprovacao', 'cor', 'nota-nova', 'nota-mais', 'nota-troca', 'linha', 'linha-nova', 'excluir', 'desfazer'), mudar_novo),
                      (('contatado', 'lembrete', 'lembrete-novo', 'agendado', 'nota', 'contato'), mudar),
                      (('fila', 'resultados', 'cancelar', 'codigo', 'apagar-copia'), caixa)):
        if args and args[0] in nomes: fn(args); break
    else: sys.exit(__doc__)
