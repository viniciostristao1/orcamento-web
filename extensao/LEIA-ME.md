# Extensão "Átria e HSV → Orçamentos Web"

**HSV:** com um veículo na tela, o botão **+** (Prospectar) manda o texto da página ao app, que calcula, salva e responde. Vencida:
abre o WhatsApp com a mensagem pronta. Longe: só marca o lembrete. Sem contato conhecido: pede nome e telefone ali mesmo.
Salvou: caixinha verde por 3 segundos (com o botão do WhatsApp, fica até fechar no ×) e o botão vira ✓ até o próximo veículo.
**Ícone da extensão:** baixa uma foto da tela do NBS no tamanho original (para ensinar a leitura das letras; provisório).

## Átria

Põe o botão **Gerar orçamento** nas fichas do Átria. No clique, busca o PDF Orçamento daquela ficha, junta o telefone e
entrega ao Orçamentos Web aberto no Chrome. Não guarda nem envia dados para fora; só anota o endereço do arquivo do app.

**Instalar:** `chrome://extensions` → Modo do desenvolvedor → **Carregar sem compactação** → escolher esta pasta →
**Detalhes** → ligar **Permitir acesso a URLs de arquivo**. A pasta não pode ser apagada depois.

- `atria.js`: roda no Átria (botão, telefone, endereço do PDF).
- `fundo.js`: baixa o PDF, acha a aba do app pelo título "Gerador de Orçamentos" e entrega. Mudou o `<title>`? Mudar aqui.
- `hsv.js`: roda no HSV (botão e caixinha). O cálculo fica no app (`src/revisoes/utils/prospeccao.ts`).
- A leitura, a soma e os nomes ficam no app (`src/sistema/atria.ts` e `regrasNomes.ts`), com teste.
- `scripts/prova-extensao.mjs` prova a extensão num Chrome de verdade, com Átria, HSV e NBS de mentira. Mudou a extensão: subir a versão no `manifest.json` e rodar.
