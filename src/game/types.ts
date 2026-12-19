
export type TerrainType =
  | 'WATER'
  | 'ARID'
  | 'FOREST'
  | 'RIDGE'
  | 'LUSH'
  | 'SPROUTING';

export interface SettlementHub {
  id: number;
  name: string;
  row: number;
  col: number;
}

export interface Tile {
  id: string;
  row: number;
  col: number;
  terrain: TerrainType;
  settlement: SettlementHub | null;
  bridge: boolean;
}

export interface DailyBoard {
  dateKey: string;
  puzzleNumber: string;
  seed: number;
  rows: number;
  cols: number;
  tiles: Tile[];
  settlements: SettlementHub[];
}
