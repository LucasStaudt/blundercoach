# BlunderCoach: o produto

Resumo da visão de 24/12/2026: https://claude.ai/artifact/Fzr67n1EeH4qrvwTpJk8Ds
A Anne decidiu os pontos principais abaixo, mas ainda não aprovou o documento inteiro.

## Decidido pela Anne

- **Nome:** o site fica BlunderCoach por enquanto. O modo RPG se chama Road To GM. O domínio blundercoach.com é de outra pessoa, então não crie logo ainda.
- **Um site normal, com modos:** a pessoa entra e escolhe o que jogar, como no Chess.com. O mundo 3D existe só no modo Road To GM.
- **Objetivo:** um caminho estruturado para a pessoa melhorar no xadrez, com vários modos de jogo, e ajudar a comunidade.
- **Treinador (IA que aprende seu jogo):** joga as respostas conhecidas às suas aberturas, aprende suas ideias e lances, mostra quais têm mais chance de vencer, volta jogadas quando ajuda, sugere estratégias e melhora suas aberturas.
- **Road To GM (RPG cômico e leve):** a pessoa anda por uma cidade 3D, começa com rei e peões e conquista peças novas ao vencer duelos, como contra um bispo. O personagem começa criança e cresce conforme vence. Nenhum peão anda atrás dele. Representa um país. Depois vêm torneios, o título de GM, ser o melhor do mundo e a invasão alienígena.
- **Importação:** partidas do Chess.com primeiro.
- **Público:** menores de idade são aceitos.
- **Dinheiro:** gastar o mínimo no início. Anúncios, mesmo que rendam pouco.

## Ordem de construção

1. Visual novo e layout do site
2. Tabuleiro: primeiro a partida normal contra o computador, depois um duelo de teste, rei e peões contra rei e bispo
3. Treinador
4. Road To GM
5. Abertura ao público, com login, páginas legais e anúncios
6. Poderes e outros modos

## Visual

- O primeiro visual foi recusado: genérico e com cara de IA.
- Cores ousadas, de RPG, que ainda lembrem xadrez. A Anne não tem site de referência.
- Paleta verde e vermelha, escolhida de forma provisória. Rosa e amarelo foram recusados.
- Sem tema nordestino nem outro tema regional.
- A cidade 3D em miniatura foi aprovada como direção do Road To GM. Cenas com poucos elementos.
- Os detalhes ficam em `docs/visual.md`.

## Escolhas de trabalho, que a Anne pode mudar

- Países da lista da ONU mais uma bandeira neutra, em um mapa sem fronteiras. A cidade é a mesma para todos e só a bandeira muda.
- Cada duelo mantém um rei de cada lado, porque o `chess.js` e o Stockfish exigem. A condição de vitória do duelo é nossa.

## Do briefing inicial

- Público de aproximadamente 400 a 1600 de rating.
- Dá para jogar sem criar conta. O login com Google é opcional.
- Dados pessoais guardados: `user_id`, `email`, `display_name`, `avatar_url`, progresso e PGNs enviados.
- O Stockfish roda no navegador, em um Web Worker.

## Em aberto (não decidir sem a Anne)

- Partidas contra outras pessoas. Sugestão: fora da primeira versão.
- As aberturas que a Anne joga de pretas.
- Relógio e dicas durante a partida.
- Outras formas de renda além de anúncios.
