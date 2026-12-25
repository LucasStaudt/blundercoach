---
name: polir-tela
description: Dá acabamento visual a uma tela que já funciona, olhando capturas reais em celular e desktop. Use quando a Anne disser que algo está feio, genérico, estranho ou sem graça, e antes de fechar uma etapa com tela.
argument-hint: "[tela ou rota]"
---

# Polir a tela: $ARGUMENTS

Trabalhe só na aparência. Não mude comportamento nem adicione funcionalidade.

1. **Olhe de verdade:** abra a tela e capture em 360, 768 e 1440 px de largura. Se não conseguir ver a tela, peça uma captura à Anne em vez de julgar pelo código.
2. **Primeira impressão:** escreva em uma frase para onde o olho vai primeiro. Se não for o tabuleiro ou a ação principal, comece por aí.
3. **Aponte até 5 problemas**, do que mais incomoda ao que menos incomoda:
   - **Hierarquia:** tudo com o mesmo peso, ou vários destaques competindo.
   - **Espaço:** itens relacionados distantes, grupos diferentes colados, margens que variam sem motivo.
   - **Alinhamento:** bordas que quase coincidem.
   - **Texto:** linhas longas demais, quebras ruins em títulos, tamanhos parecidos demais.
   - **Cor:** valores soltos fora do tema, destaque usado como enfeite.
   - **Estados:** toque, foco, desabilitado, carregando, vazio e erro sem cuidado.
   - **Personalidade:** nada na tela seria reconhecido como BlunderCoach.
4. **Corrija** seguindo `docs/visual.md`. Se ele não existir, corrija só espaço, alinhamento e leitura, e sugira a skill `criar-identidade`. Tire antes de acrescentar: menos caixas, bordas e sombras costumam resolver.
5. **Compare:** capture de novo nas mesmas larguras. Confira nomes longos, textos com acento e zoom de 200%.
6. **Mostre à Anne** o antes e o depois, com uma linha por mudança.

Pare quando os problemas listados estiverem resolvidos. Não redesenhe a tela inteira sem ela pedir.
