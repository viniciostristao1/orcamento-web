---
name: ponte-orcamento
description: Consulta e altera pelo chat os dados do Gerador de Orçamentos (Orçamentos Web) do dono, usando a ponte com a VPS - clientes contatados, contatados que ainda não agendaram, lembretes, previsões de revisão, histórico de orçamentos com itens e valores, notas gerais e tabelas da aba Dados (peças, O.S.). Usar quando ele perguntar "quem já foi contatado?", "quem não agendou?", "quais lembretes tenho?", "quanto deu o orçamento do fulano?", ou pedir para tirar ou pôr alguém em contatados, criar ou mudar lembrete, anotar que agendou, pôr nota, corrigir nome ou telefone, mudar a data prevista, pôr cliente novo na lista, dizer que o cliente aprovou ou não quis, marcar a cor, anotar algo nas Notas, mudar uma tabela de Dados ou excluir um registro. Não usar para gerar orçamento, mudar preço (ele faz no app), mudar o código da ponte nem publicar (publicar-orcamento).
---

# Ponte do Orçamentos — pedidos do dono

Fonte da verdade: `/root/orcamento-web/ponte/LEIA-ME.md`. Se divergir, vale o manual (e conserte esta skill).

**Portão:** pedido na caixa é **real** e o app aplica sozinho em até 1 minuto. Dois clientes com nome parecido, ou dia incerto →
perguntar antes. Dados de cliente não vão para arquivo, commit ou memória. O código de conexão só aparece se ele pedir.

1. `cd /opt/orcamento-ponte`. Pergunta: `./orc.py contatados --sem-agendar` · `contatados` · `proximas` · `lembretes` · `historico 20` ·
   `busca TERMO` · `ver REF`. Responder em lista curta (nome, telefone, carro, o que importa), sem REF, dizendo de quando são os dados
   se o app não estiver aberto.
2. Mudança: achar a REF com `busca` e `./orc.py contatado REF nao` · `lembrete REF 2027-01-05 09:00 motivo` · `lembrete-novo …` ·
   `agendado REF 2027-01-05` · `nota` · `contato` · `prevista` · `cliente-novo` · `aprovacao` · `cor` · `nota-nova` · `linha` …
   (uso completo: `./orc.py`). **Excluir:** dizer a ele o nome completo e o que é, esperar o sim, e só então `--confirmado`;
   volta com `desfazer`.
3. Conferir `./orc.py resultados ID` (até 1 minuto com o app aberto). FEITO → dizer o que mudou. Ainda na fila → dizer que entra
   quando ele abrir o Orçamentos no PC.

**Armadilhas:** contatado ≠ agendado (agendado = nota que começa com "Agendado"); tirar de contatados devolve o lembrete antigo, que
pode já estar vencido; `nota` e `nota-troca` substituem o texto inteiro (ver antes; para somar, `nota-mais`); pedido recusado porque "mudou desde a
última leitura" = ler de novo e repetir; "[oculto: fala de senha]" é de propósito; "hoje" é o dia de Brasília; sem foto = ele ainda não conectou.
