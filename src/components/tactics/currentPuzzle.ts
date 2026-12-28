/** A posição que está na tela. Recarregar a página não troca uma posição difícil por outra. */
const KEY = "blundercoach.tactics";

export const currentPuzzle = {
  read(): string | null {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  },
  save(id: string | null) {
    try {
      if (id) localStorage.setItem(KEY, id);
      else localStorage.removeItem(KEY);
    } catch {
      // Sem armazenamento, recarregar traz outra posição.
    }
  },
};
