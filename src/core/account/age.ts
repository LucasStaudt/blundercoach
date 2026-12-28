/** Maior de idade, até um advogado dizer se o ECA Digital permite contas de quem tem menos. */
export const MINIMUM_AGE = 18;

/**
 * Diz se a pessoa já tem idade para criar conta. Só pedimos mês e ano, então quem faz
 * aniversário neste mês ainda conta como mais novo.
 */
export function isOldEnough(year: number, month: number, today: Date) {
  const months = (today.getFullYear() - year) * 12 + (today.getMonth() + 1 - month);
  return months > MINIMUM_AGE * 12;
}
