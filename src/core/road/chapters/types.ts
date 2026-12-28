export type Lines = readonly string[];

/** O que um rival diz. As chaves contam quantos duelos do capítulo a pessoa já venceu. */
export interface RivalLines {
  before?: Readonly<Record<number, Lines>>;
  turn: Lines;
  after?: Readonly<Record<number, Lines>>;
}
