// Monta o mapa-múndi do Road To GM: o contorno dos continentes (public/world.svg) e onde fica cada
// país (src/core/road/atlas.json). Só precisa rodar de novo se a lista de países mudar.
//
//   npm install --no-save world-atlas topojson-client d3-geo i18n-iso-countries
//   node scripts/montar-mapa.mjs
//
// Dados: Natural Earth, em domínio público. O mapa não desenha fronteiras.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { geoArea, geoCentroid, geoContains, geoDistance, geoEquirectangular, geoPath } from "d3-geo";
import { feature } from "topojson-client";

const require = createRequire(import.meta.url);
const open = (name) => JSON.parse(readFileSync(require.resolve(`world-atlas/${name}.json`), "utf8"));
const iso = require("i18n-iso-countries");
const list = readFileSync(new URL("../src/core/road/countries.ts", import.meta.url), "utf8").match(/`([^`]+)`/)[1].trim().split(/\s+/);

/** Mil unidades de largura, do fim da Antártida ao norte da Groenlândia. */
const TOP = 84;
const BOTTOM = -57;
const flat = ([lon, lat]) => [((lon + 180) / 360) * 1000, ((TOP - lat) / 360) * 1000].map((value) => Math.round(value * 10) / 10);

const polygonsOf = ({ geometry }) => (geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates);
const countries = feature(open("countries-10m"), open("countries-10m").objects.countries).features;

/** O meio do maior pedaço de terra do país e outro ponto dele, a caminho da ponta mais distante. */
function pointsOf(code) {
  const country = countries.find(({ id }) => id === iso.alpha2ToNumeric(code));
  if (!country) throw new Error(`${code} não está no mapa.`);
  const main = polygonsOf(country)
    .map((coordinates) => ({ type: "Polygon", coordinates }))
    .reduce((best, shape) => (geoArea(shape) > geoArea(best) ? shape : best));
  const center = geoCentroid(main);
  const far = main.coordinates[0].reduce((best, point) => (geoDistance(center, point) > geoDistance(center, best) ? point : best));
  const along = (part) => [center[0] + (far[0] - center[0]) * part, center[1] + (far[1] - center[1]) * part];
  const trip = [0.8, 0.7, 0.6, 0.5].map(along).find((point) => geoContains(main, point)) ?? center;
  return [...flat(center), ...flat(trip)];
}

const atlas = Object.fromEntries(list.map((code) => [code, pointsOf(code)]));
writeFileSync(new URL("../src/core/road/atlas.json", import.meta.url), `${JSON.stringify(atlas).replaceAll("],", "],\n")}\n`);

// A projeção corta quem atravessa a borda do mapa, como a Rússia.
const projection = geoEquirectangular().scale(1000 / (2 * Math.PI)).translate([500, (TOP / 360) * 1000]).precision(0);
const lands = feature(open("land-110m"), open("land-110m").objects.land).features.flatMap(polygonsOf);
const path = lands
  .filter(([ring]) => ring.some(([, lat]) => lat > BOTTOM))
  .map((coordinates) => geoPath(projection).digits(1)({ type: "Polygon", coordinates }))
  .join("");
const height = ((TOP - BOTTOM) / 360) * 1000;
writeFileSync(
  new URL("../public/world.svg", import.meta.url),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 ${Math.round(height)}"><path d="${path}" fill="#e9f8ea"/></svg>\n`,
);
