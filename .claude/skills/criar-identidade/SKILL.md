---
name: criar-identidade
description: Define ou muda a identidade visual do BlunderCoach (cores, fontes, tabuleiro, peças, ilustração, movimento) e a registra em docs/visual.md. Use antes de refazer o visual ou quando uma tela não souber que estilo seguir.
argument-hint: "[o que definir ou mudar]"
---

# Criar a identidade visual: $ARGUMENTS

O resultado é uma identidade que a Anne reconheça como dela, não um tema bonito qualquer.

1. **Ponto de partida:** leia a seção "Visual" de `docs/produto.md` e `docs/visual.md`, se existir. Continue a direção de que a Anne já gostou e respeite o que ela recusou. Ela não precisa trazer sites de referência: parta das reações dela às prévias.
2. **Direções:** se já há uma direção preferida, varie só o que ela pediu para mudar, com 2 ou 3 opções. Só abra direções novas se ela pedir. Nesse caso, peça ao agente `designer-ux` 2 que não pareçam irmãs.
3. **Mostrar:** monte cada opção como uma página simples e temporária, com a mesma tela em todas: tabuleiro, painel, um diálogo da campanha e um botão. Texto não basta para escolher visual. Mostre em celular e desktop.
4. **Escolha:** espere a Anne escolher ou misturar. Ajuste no máximo o que ela pediu.
5. **Registro:** grave a escolhida em `docs/visual.md` com:
   - a ideia em uma frase e 3 coisas que o BlunderCoach nunca faz no visual;
   - cores por função (fundo, texto, casa clara, casa escura, acerto, erro, destaque), com contraste conferido;
   - fontes com acentos do português e licença para uso comercial, e a escala de tamanhos;
   - espaçamento, cantos, bordas e sombras;
   - estilo das peças, dos personagens e dos ícones;
   - movimento: o que se mexe, por quanto tempo e por quê.
6. **Código:** leve cores e fontes para `src/app/globals.css` como variáveis do tema. Apague as páginas temporárias.

As peças precisam ser distinguidas em 40 px, e o último lance, o xeque e as casas possíveis precisam continuar legíveis sobre as duas cores do tabuleiro. Se a beleza atrapalhar a leitura da posição, a leitura vence.
