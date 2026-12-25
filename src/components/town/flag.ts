import { NO_COUNTRY } from "@/core/road/countries";

/** O endereço da bandeira, copiada por scripts/copiar-bandeiras.mjs. */
export function flagOf(country: string) {
  return country === NO_COUNTRY ? null : `/flags/${country.toLowerCase()}.svg`;
}
