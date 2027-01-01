# Ponte chat ↔ Gerador de Orçamentos (manual para qualquer IA)

O dono pergunta ou pede no chat ("quem foi contatado e não agendou?", "tira o fulano de contatados", "me lembra de ligar dia 5")
e a IA atende por aqui, **na VPS**. Ele é leigo: resposta curta, em lista, sem mostrar REF nem comando.

## Como funciona
```
chat ──orc.py──▶ caixa na VPS ◀── app busca os pedidos e confirma (/pendentes, /feito)
chat ◀─orc.py── extrato.json  ◀── app manda a foto dos dados quando algo muda (/extrato)
```
O app só fala com o servidor **enquanto está aberto no Chrome do PC**: ao abrir, a cada minuto, ao voltar para a aba e 3 s depois de
uma mudança de lembrete ou de contatado. Fechado, a foto fica parada (a 1ª linha de cada consulta diz de quando é) e os pedidos
esperam na caixa por até 30 dias. Nasce desligada: liga quando ele cola o código em **Configurações → Ponte com o Claude**.
Só **um navegador por vez**: o último a conectar assume, e o anterior mostra "Outro navegador assumiu".

## Atender um pedido
1. `cd /opt/orcamento-ponte && ./orc.py` (sem argumentos = todos os comandos).
2. Pergunta: `contatados`, `contatados --sem-agendar`, `proximas`, `lembretes [--vencidos]`, `historico [N]`, `busca TERMO`, `ver REF`.
3. Mudança: achar a REF com `busca`, pedir (`contatado`, `lembrete`, `lembrete-novo`, `agendado`, `nota`, `contato`) e, em até
   1 minuto com o app aberto, conferir em `./orc.py resultados ID`. Só então dizer "feito".

**O que cada coisa quer dizer**
- **Contatado** = o OK da lista. **Não é agendado.** Agendado = nota do cliente começando com "Agendado" (`orc.py agendado`, ou
  escrito por ele no app); foi o dono quem avisou que são coisas diferentes (31/12/2026).
- **Tirar de contatados** = desmarcar o OK: volta para Próximas, e o lembrete antigo volta junto (vencido, aparece no alto).
  Para chamar outro dia, mandar também um `lembrete` novo. **Apagar registro não existe na ponte**: ele faz no app.
- O dia do contato só existe para quem foi marcado a partir da v0.264.0.
- Lembrete num contatado vale normalmente e o mantém em contatados.

## Peças
- **App:** `src/utils/ponte.ts` (foto, pedidos, conversa), `src/components/PonteClaude.tsx` (Configurações); testes em `tests/ponte.test.tsx`.
- **Servidor:** esta pasta é a fonte; `/opt/orcamento-ponte/` é a cópia em uso. Serviço `orcamento-ponte` (usuário `orcponte`,
  127.0.0.1:8096, 64 MB), rota `/orc/*` no Caddy (que atende outros apps: não mexer nas outras). Dados em `/var/lib/orcamento-ponte/`.
- **Mudou?** `install -m 755 ponte/*.py /opt/orcamento-ponte/`, `systemctl restart orcamento-ponte`, `/saude` = 200. Pedido novo =
  `aplicarComando` + teste + `orc.py` com a versão mínima do app. Prova de ponta a ponta: `scripts/prova-ponte.mjs` (depois do build).

## Segredo e dados de cliente (repo PÚBLICO)
- Endereço e chave só em `/opt/orcamento-ponte/.env` e no navegador dele (fora do backup). `orc.py codigo` imprime o código: **só
  se ele pedir**. Trocar a chave = mudar `PONTE_TOKEN`, reiniciar e ele colar o código novo.
- A foto tem **nome, telefone, placa e chassi de clientes reais**: nada disso vai para repo, commit, memória, teste ou outro serviço.
  Fica só a última foto, sem histórico. "Desconectar" no app a apaga; sem o app, `orc.py apagar-copia`.
