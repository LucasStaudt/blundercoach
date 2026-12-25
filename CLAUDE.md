@AGENTS.md
@docs/produto.md

# Como trabalhar no BlunderCoach

- Converse com a Anne em português do Brasil, sem jargão desnecessário. A interface do site também é em pt-BR.
- Trabalhe em etapas pequenas e testáveis. Antes de escrever código grande, mostre os arquivos que vai criar ou alterar e espere o ok.
- `docs/produto.md` é a única fonte sobre o que o produto é. Se ele não responde ou marca algo como em aberto, pergunte à Anne em vez de decidir. Não copie fatos do produto para agentes ou skills.
- `docs/historia.md`, quando existir, é a única fonte sobre personagens, mundo e tom da campanha.
- `docs/visual.md`, quando existir, é a única fonte sobre cores, fontes e estilo. Use as variáveis do tema, não valores soltos.
- Regras de xadrez, engine e campanha ficam em `src/core`, sem importar React. A interface fica em `src/components` e `src/app`.
- TypeScript estrito, sem `any` para contornar erro de tipo.
- Anúncios usam só o componente `AdSlot` e nunca ficam sobre, colados ou entre o tabuleiro e os botões de jogada.
- Commit, push e pull request só quando a Anne pedir.
- Verificação antes de dizer que algo está pronto: `npm run lint`, `npm test` e `npm run build`.
