---
name: threejs-animation
description: "Use /threejs-animation. Ajuste caminhada, gestos e transições de personagens Three.js no Road to GM."
---

# Ajuste caminhada, gestos e transições de personagens Three.js no Road to GM.

1. Siga o movimento em src/components/town/scene, de controls.ts a walker.ts e rig.ts. Identifique quem atualiza posição, rotação, fase do passo e pose de repouso.

2. Para caminhada, sincronize a fase pela distância percorrida. Compare o pé de apoio com um ponto do piso. Preserve o contato ao virar, parar ou colidir e evite deslocar a raiz duas vezes.

3. Use tempo em segundos nas transições. Evite saltos ao retomar a aba e respeite a preferência de movimento reduzido. Confira se acessórios seguem o esqueleto.

4. Compare frente, perfil e diagonal em duas taxas de quadros. Verifique ida, parada, retorno e personagens de alturas diferentes. Rode node scripts/check-town.mjs e distinga o teste dos modelos da inspeção visual.
