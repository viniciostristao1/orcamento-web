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
2. Pergunta: `contatados`, `contatados --sem-agendar`, `proximas`, `lembretes [--vencidos]`, `historico [N]`, `notas`, `dados`,
   `busca TERMO` (em tudo), `ver REF`, `excluidos`.
3. Mudança: achar a REF com `busca`, pedir (tabela abaixo) e, em até
   1 minuto com o app aberto, conferir em `./orc.py resultados ID`. Só então dizer "feito".

| Onde | Pedidos |
|---|---|
| Lista de Previsões | `contatado` · `lembrete` · `agendado` · `nota` · `contato` · `prevista` · `cliente-novo` · `pesquisa` |
| Orçamentos | `contatado` · `lembrete` · `contato` (nome, chassi) · `aprovacao` · `cor` |
| Pneus | `contatado` · `lembrete` · `cor` |
| Lembretes avulsos, Notas, Dados | `lembrete-novo` · `nota-nova` · `nota-mais` · `nota-troca` · `linha` · `linha-nova` |
| Excluir (previsão, orçamento, flyer, nota geral) | `excluir REF --confirmado` · `excluidos` · `desfazer ID` |

**Fica só no app** (combinado com o dono em 31/12/2026): gerar orçamento e flyer, mudar preço ou desconto, enviar WhatsApp, tema, senha,
backup, "limpar tudo", apagar linha ou tabela de Dados.

**O que cada coisa quer dizer**
- **Contatado** = o OK da lista. **Não é agendado.** Agendado = nota do cliente começando com "Agendado" (`orc.py agendado`, ou
  escrito por ele no app); foi o dono quem avisou que são coisas diferentes (31/12/2026).
- **Tirar de contatados** = desmarcar o OK: volta para Próximas, e o lembrete antigo volta junto (vencido, aparece no alto).
  Para chamar outro dia, mandar também um `lembrete` novo.
- **Excluir:** um por vez, só depois de ele confirmar o nome completo. A cópia fica no navegador dele (últimos 20), não no servidor.
- **Aprovou em parte** = dizer quais itens ficaram de fora. O total é sempre o do orçamento inteiro; o líquido segue o aprovado.
- **Senha:** nota, linha ou coluna que fala de senha (e sub-aba com esse nome) não sai do navegador; aparece "[oculto: fala de senha]".
- **Dados e Notas:** se ele mexeu depois da leitura, o pedido falha de propósito: ler de novo e repetir.
- O dia do contato só existe para quem foi marcado a partir da v0.264.0.
- Lembrete num contatado vale normalmente e o mantém em contatados.

## Peças
- **App:** `src/utils/pontePedidos.ts` (foto e pedidos), `src/utils/ponte.ts` (conversa com o servidor), `src/components/PonteClaude.tsx`
  (Configurações); testes em `tests/ponte.test.tsx` e `tests/ponte_pedidos.test.tsx`.
- **Servidor:** esta pasta é a fonte; `/opt/orcamento-ponte/` é a cópia em uso. Serviço `orcamento-ponte` (usuário `orcponte`,
  127.0.0.1:8096, 64 MB), rota `/orc/*` no Caddy (que atende outros apps: não mexer nas outras). Dados em `/var/lib/orcamento-ponte/`.
- **Mudou?** `install -m 755 ponte/*.py /opt/orcamento-ponte/`, `systemctl restart orcamento-ponte`, `/saude` = 200. Pedido novo =
  `COM_ALVO`/`SEM_ALVO` em `pontePedidos.ts` + teste + `orc.py` com a versão do app em `MIN`. Tela que guarda os dados na memória
  tem de reler no `MUDOU_POR_FORA_EVENTO`, senão a próxima edição dela grava por cima. Prova de ponta a ponta: `scripts/prova-ponte.mjs` (depois do build).

- **Servidor novo, do zero:** criar o usuário `orcponte`; `/var/lib/orcamento-ponte/` dele (700); copiar os dois `.py` para
  `/opt/orcamento-ponte/`; criar ali o `.env` (600) com `PONTE_URL` (endereço público terminado em `/orc`) e `PONTE_TOKEN` (chave longa e
  aleatória); instalar o `orcamento-ponte.service`; no Caddy, `handle_path /orc/* { reverse_proxy 127.0.0.1:8096 }`.

## Deu problema
| Sintoma | O que é e o que fazer |
|---|---|
| `orc.py` diz "Ainda não há foto" | Ele não conectou: Configurações → Ponte com o Claude → colar o código. |
| Dados velhos ou pedido parado na fila | O app está fechado no PC. Entra sozinho quando ele abrir. |
| App: "Código recusado" | A chave mudou ou foi colada pela metade: mandar o código de novo, se ele pedir. |
| App: "Outro navegador assumiu a ponte" | Conectou em outro Chrome. Para voltar: desconectar e colar o código neste. |
| Pedido não sai da fila com o app aberto | O app dele é mais antigo que o pedido (`orc.py info` diz a versão). Segura também os pedidos seguintes. Mandar o link fixo: entra quando ele atualizar. |
| App não conecta de jeito nenhum | `systemctl status orcamento-ponte` e `journalctl -u orcamento-ponte -n 30`. Servidor bem? Pode ser a rede da empresa. |

## Segredo e dados de cliente (repo PÚBLICO)
- Endereço e chave só em `/opt/orcamento-ponte/.env` e no navegador dele (fora do backup). `orc.py codigo` imprime o código: **só
  se ele pedir**. Trocar a chave = mudar `PONTE_TOKEN`, reiniciar e ele colar o código novo.
- A foto tem **nome, telefone, placa e chassi de clientes reais**, além das Notas e dos Dados dele: nada disso vai para repo, commit, memória, teste ou outro serviço.
  Fica só a última foto, sem histórico. "Desconectar" no app a apaga; sem o app, `orc.py apagar-copia`.
