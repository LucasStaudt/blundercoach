---
name: threejs-fundamentals
description: "Use /threejs-fundamentals. Revise câmera, iluminação, materiais, desempenho e ciclo de vida das cenas Three.js."
---

# Revise câmera, iluminação, materiais, desempenho e ciclo de vida das cenas Three.js.

1. Comece por TownView.tsx e scene/view.ts em src/components/town. Mapeie criação, redimensionamento, quadro de animação e desmontagem. Identifique recursos emprestados pelo cache de modelos.

2. Registre tempo de quadro e chamadas de desenho no mesmo enquadramento antes e depois. Só aplique instâncias, redução de resolução ou mudanças de sombra quando houver evidência de gargalo.

3. Verifique espaço de cor das texturas, escala, oclusão e contraste dos personagens no piso. Preserve a praça ao trabalhar em personagens.

4. Entre e saia do clube cinco vezes. Procure acúmulo de canvas, listeners e loops. Libere apenas recursos próprios. Confira o resultado no celular e registre problemas que dependam de GPU real.
