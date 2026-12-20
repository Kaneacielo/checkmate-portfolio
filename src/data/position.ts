export type PieceType = "K" | "Q" | "R" | "B" | "N" | "P";
export type PieceColor = "white" | "black";

export type PieceState = {
  /** The chapter id this piece belongs to, for example "ch3" */
  id: string;
  type: PieceType;
  color: PieceColor;
  /** 0 to 7, a to h */
  file: number;
  /** 0 to 7, rank 1 to 8 */
  rank: number;
  /** Order of arrival for the drop-in intro (the chapter order) */
  order: number;
  /** Chapter number, starting at 1 */
  chapter: number;
  /** Short name of the chapter, used for screen readers */
  label: string;
};

export const FILES = "abcdefgh";

/** "e4" -> { file: 4, rank: 3 } */
export function squareToCoords(square: string) {
  return { file: FILES.indexOf(square[0]), rank: Number(square[1]) - 1 };
}