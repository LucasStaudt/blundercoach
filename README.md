# Road to GM

Aplicação web gratuita de xadrez para jogadores de aproximadamente 400 a 1600 de rating.

## Como rodar

Requer Node.js 24 (recomendado), ou 22.18 em diante.

```bash
npm install
npm run dev
```

Abra http://localhost:3000.

## Comandos

- `npm run dev`: ambiente de desenvolvimento, com os espaços de anúncio visíveis
- `npm test`: testes
- `npm run lint`: verificação de código
- `npm run build`: versão de produção, sem os espaços de anúncio

## Organização

- `src/app`: páginas
- `src/components`: interface
- `src/config`: textos e dados do site
- `src/core` (a partir da Etapa 2): regras de xadrez, engine e campanha, sem React
