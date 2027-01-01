#!/usr/bin/env python3
"""Caixa do Gerador de Orçamentos (ponte chat <-> app no navegador). Só stdlib.
O app busca pedidos (GET /pendentes), confirma (POST /feito) e envia a foto dos dados (POST /extrato).
Quem põe pedidos na caixa é o comando local (orc.py), nunca a internet.
Só um navegador por vez: POST /conectar assume a ponte, e o anterior passa a receber 409 (dois misturariam os clientes).
POST /desligar apaga a foto e os pedidos. Limites: 200 pedidos, 100 resultados, 64 KB por corpo, foto de 6 MB."""
import fcntl, hmac, json, os, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PASTA = os.environ.get('PONTE_PASTA', '/var/lib/orcamento-ponte')
ESTADO, EXTRATO = f'{PASTA}/estado.json', f'{PASTA}/extrato.json'
TOKEN = os.environ.get('PONTE_TOKEN', '')
MAX_CMDS, MAX_RES, MAX_BODY, MAX_EXTRATO = 200, 100, 64 * 1024, 6 * 1024 * 1024
TTL = 30 * 86400


def versao(s):
    try:
        return tuple(int(x) for x in str(s).split('.')[:3])
    except ValueError:
        return (0,)


def gravar(caminho, conteudo):
    tmp = caminho + '.tmp'
    with open(tmp, 'wb') as f:
        f.write(conteudo)
    os.replace(tmp, caminho)


def com_trava(fn):
    with open(ESTADO + '.lock', 'a') as lk:
        fcntl.flock(lk, fcntl.LOCK_EX)
        try:
            est = json.load(open(ESTADO))
        except Exception:
            est = {}
        est.setdefault('cmds', []); est.setdefault('resultados', [])
        agora = time.time()
        est['cmds'] = [c for c in est['cmds'] if agora - c.get('criado', agora) < TTL]
        r = fn(est)
        gravar(ESTADO, json.dumps(est, ensure_ascii=False).encode())
        return r


class H(BaseHTTPRequestHandler):
    timeout = 30

    def log_message(self, *a):
        pass

    def _resp(self, code, obj=None):
        b = b'' if obj is None else json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        # O app é um arquivo aberto no Chrome (origem "null"); quem protege é a chave, não a origem.
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', 'Authorization, Content-Type, X-Aparelho, X-App-Versao')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Max-Age', '86400')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def _auth(self):
        return bool(TOKEN) and hmac.compare_digest(self.headers.get('Authorization', '').encode(), f'Bearer {TOKEN}'.encode())

    def _aparelho(self):
        return self.headers.get('X-Aparelho', '')[:60]

    def _corpo(self, limite):
        n = int(self.headers.get('Content-Length', '0') or 0)
        if n < 0 or n > limite:
            raise OverflowError
        corpo = json.loads(self.rfile.read(n) or b'{}')
        if not isinstance(corpo, dict):
            raise ValueError
        return corpo

    def do_OPTIONS(self):
        self._resp(204)

    def do_GET(self):
        if self.path == '/saude':
            return self._resp(200, {'ok': True})
        if not self._auth():
            return self._resp(401, {'erro': 'sem permissão'})
        if self.path != '/pendentes':
            return self._resp(404, {'erro': 'não existe'})
        eu, v = self._aparelho(), self.headers.get('X-App-Versao', '')[:20]

        def f(e):
            if not eu or e.get('aparelho') != eu:
                return None
            e['app'] = {'versao': v, 'quando': time.time()}
            # Entrega na ordem até o primeiro pedido que este app não conhece: um posterior pode depender dele.
            n = next((i for i, c in enumerate(e['cmds']) if versao(c.get('min', '0')) > versao(v)), len(e['cmds']))
            return e['cmds'][:n]
        cmds = com_trava(f)
        if cmds is None:
            return self._resp(409, {'erro': 'outro navegador'})
        self._resp(200, {'cmds': cmds})

    def do_POST(self):
        if not self._auth():
            return self._resp(401, {'erro': 'sem permissão'})
        try:
            corpo = self._corpo(MAX_EXTRATO if self.path == '/extrato' else MAX_BODY)
        except OverflowError:
            return self._resp(413, {'erro': 'grande demais'})
        except ValueError:
            return self._resp(400, {'erro': 'json inválido'})
        eu = self._aparelho()
        rotas = {'/conectar': self._conectar, '/desligar': self._desligar, '/feito': self._feito, '/extrato': self._extrato}
        if self.path not in rotas:
            return self._resp(404, {'erro': 'não existe'})
        if not eu:
            return self._resp(400, {'erro': 'falta o aparelho'})

        def f(e):
            if self.path != '/conectar' and e.get('aparelho') != eu:
                return False
            rotas[self.path](e, corpo, eu)
            return True
        if com_trava(f):
            return self._resp(200, {'ok': True})
        self._resp(409, {'erro': 'outro navegador'})

    @staticmethod
    def _conectar(e, corpo, eu):
        e['aparelho'] = eu

    @staticmethod
    def _desligar(e, corpo, eu):
        e.clear()
        e.update(cmds=[], resultados=[])
        if os.path.exists(EXTRATO):
            os.remove(EXTRATO)

    @staticmethod
    def _feito(e, corpo, eu):
        res = [r for r in corpo.get('resultados', []) if isinstance(r, dict) and 'id' in r][:MAX_CMDS]
        ids = {str(r['id']) for r in res}
        e['cmds'] = [c for c in e['cmds'] if str(c['id']) not in ids]
        e['resultados'] = (e['resultados'] + [
            {'id': str(r['id']), 'ok': bool(r.get('ok')), 'msg': str(r.get('msg', ''))[:300], 'quando': time.time()} for r in res])[-MAX_RES:]

    @staticmethod
    def _extrato(e, corpo, eu):
        corpo['atualizado'] = time.time()
        gravar(EXTRATO, json.dumps(corpo, ensure_ascii=False).encode())


if __name__ == '__main__':
    os.umask(0o027)
    ThreadingHTTPServer(('127.0.0.1', int(os.environ.get('PONTE_PORTA', '8096'))), H).serve_forever()
