# Personagens do Road To GM

O personagem é montado de partes: roupa, cabelo, rosto, óculos e detalhe. Pele, cabelo, olhos e tecido são tingidos na hora.

- `src/core/road/looks.ts`: o que existe, os oito prontos e a leitura do que está salvo. As quatro aparências antigas viram uma montagem equivalente.
- `public/town/heroes/`: `head.bin` (cabeça, rostos, óculos, detalhes), um `hair-*.bin` por cabelo e um `outfit-*.bin` por roupa, com criança e adolescente. Só baixa o que a pessoa usa, uns 0,45 MB.
- `src/components/town/scene/hero.ts` monta, e `heroStage.ts` mostra na tela de criação.
- Os modelos saem de scripts do Blender guardados fora do repositório. A idade adulta já sai deles, para quando a história chegar lá.

Para somar um cabelo ou uma roupa: criar o modelo, copiar o `.bin`, pôr o nome em `looks.ts` e o retrato em `pictures.ts`.
