# Extensão "Átria → Orçamentos Web"

Põe o botão **Gerar orçamento** nas fichas do Átria. No clique, busca o PDF Orçamento daquela ficha, junta o telefone e
entrega ao Orçamentos Web aberto no Chrome. Não guarda nem envia dados para fora; só anota o endereço do arquivo do app.

**Instalar:** `chrome://extensions` → Modo do desenvolvedor → **Carregar sem compactação** → escolher esta pasta →
**Detalhes** → ligar **Permitir acesso a URLs de arquivo**. A pasta não pode ser apagada depois.

- `atria.js`: roda no Átria (botão, telefone, endereço do PDF).
- `fundo.js`: baixa o PDF, acha a aba do app pelo título "Gerador de Orçamentos" e entrega. Mudou o `<title>`? Mudar aqui.
- A leitura, a soma e os nomes ficam no app (`src/sistema/atria.ts` e `regrasNomes.ts`), com teste.
- `scripts/prova-extensao.mjs` prova a extensão num Chrome de verdade, com um Átria de mentira. Mudou a extensão: subir a versão no `manifest.json` e rodar.
