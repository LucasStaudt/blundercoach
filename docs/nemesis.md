# Victor Knell e o treino pessoal

## Como jogar

- Em `/road-to-gm/nemesis`, qualquer pessoa com um rating inicial pode desafiar Victor. A opção também está na página inicial e no RPG. Após criar o herói, procure o rival na praça. Ele aparece até o primeiro duelo concluído de cada capítulo e, depois do final, fica na praça de vez. As falas de cada capítulo estão em `src/core/road/chapters/victor.ts`: ele começa com o cartão de "runner-up" e termina guardando uma cadeira. Um duelo livre feito nesse capítulo também conta. Recusar ou perder nunca bloqueia a campanha.
- A força estimada do Victor parte do rating de Play e considera dificuldade, capítulo e os últimos seis resultados na dificuldade escolhida. O motor interpola a profundidade e o peso de avaliação dos dois níveis vizinhos. O intervalo é de 400 a 1900 e no Fácil o máximo é 850. A previsão contra cada bot considera uma diferença de pelo menos 75 pontos para apontar um favorito. Victor tenta explorar até dois padrões do treinador. Ele pode escolher uma resposta de abertura problemática se houver partidas suficientes e o lance for seguro. O tabuleiro nem sempre oferece uma oportunidade para testar um padrão.
- Sem dados, o foco começa em peças soltas e trocas. Ao vencer, o jogador muda o foco seguinte se houver outra fraqueza disponível. As provocações dependem do resultado mais recente, da fase da partida e dos testes superados.
- As partidas são sem dicas, sem voltar lances e sem alteração do rating. O botão de revanche leva à preparação. Se houve erro relevante, a tela do resultado oferece a revisão do maior erro detectado e permite continuar do lance corrigido.
- A missão opcional escolhe um erro do caderno, prioriza padrões recorrentes e concede uma medalha por tipo ao acertar de primeira sem ajuda. Os erros das partidas contra Victor também alimentam o caderno.

## Memória das partidas

A lista Recent duels mostra os últimos cinco resultados. Quando o caderno ainda tem o maior erro de um desses duelos, o botão Retry move abre a posição original com a cor correta. A pessoa pode tentar outra vez, inclusive depois de fechar a página. Resolver de primeira sem ajuda e concluir a revisão marca a posição como resolvida. Essa prática não concede a medalha da missão nem altera o resultado da partida.

O diálogo da praça e a tela de revanche reagem à última posição lembrada. Depois de uma derrota, se o erro ainda for um dos pontos fracos treináveis, Victor dá prioridade a ele até a correção. Quando a posição sai do caderno ou o duelo é antigo e não possui vínculo, permanece o placar.

## Campanhas e coroas

Cada dificuldade guarda os próprios duelos vencidos, o lugar na cidade e as partidas interrompidas. O herói é compartilhado. Saves anteriores entram no Médio. O Fácil permite dicas e desfazer lances nos duelos de história. O Difícil mantém a força após derrotas. O duelo opcional contra Victor continua sem dicas.

Vencer os 18 duelos da história em uma dificuldade rende uma coroa no perfil e libera um tabuleiro com efeito em /pieces. Lagoon corresponde ao Fácil, Sunset ao Médio e Aurora ao Difícil. O efeito pode ser desligado e respeita a preferência de reduzir movimento. A simultânea de Sylvie é opcional. Após a primeira vitória, a seta aponta para Bishop. Pontos por oponente da campanha só entram uma vez entre os três modos.

Com a conta configurada, sincronizam-se os resultados, o tema dos erros e a situação da correção. Só é possível repetir o lance no aparelho com a posição no caderno.

## Progresso

O perfil mostra o Blunder DNA após seis revisões, comparando dois grupos iguais de até 20 partidas pela ordem de análise. Cada padrão conta uma vez por jogo, entre no máximo três erros selecionados. A amostra é um sinal de treino, não uma porcentagem de todos os lances.

Em `/coach/past`, o jogador encontra uma aproximação de seu nível na primeira partida salva ou há 30 ou 90 dias. O adversário tenta reproduzir respostas de abertura disponíveis no aparelho até a data selecionada, respeitando a cor. Quando a linha acaba, assume o motor no nível mais próximo do rating histórico.

## Configuração para publicar

- Manter `NEXT_PUBLIC_CHESSCOM_IMPORT=false` até confirmar por escrito o uso na ferramenta educacional com publicidade. A análise de PGN autorizado e de partidas locais funciona sem a API.
- Os anúncios ficam desligados com `NEXT_PUBLIC_ADSENSE_ENABLED=false`. Em desenvolvimento aparecem só molduras. Não configurar anúncios automáticos. Os espaços manuais correspondem a `NEXT_PUBLIC_ADSENSE_SIDEBAR`, `NEXT_PUBLIC_ADSENSE_FOOTER` e `NEXT_PUBLIC_ADSENSE_POST_GAME`. Cada ID de bloco tem dez dígitos, e `NEXT_PUBLIC_ADSENSE_CLIENT` usa o formato ca-pub- seguido por 16 dígitos. Os valores são públicos e entram na compilação.
- Antes de ativar, aprovar o domínio e os blocos, conferir a política de privacidade e configurar as mensagens de consentimento e a CMP aplicável. A escolha de adultos no rodapé vale só na aba e não substitui essas etapas. Validar em produção o carregamento, as dimensões, o consentimento e a política de segurança de conteúdo antes de distribuir.
- Não há compras, vantagens pagas ou assinatura nesta etapa.

