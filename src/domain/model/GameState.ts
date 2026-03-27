export interface GameState {
  sceneId: string;
  flags: Record<string, boolean>;
  vars: Record<string, number | string>;
  inventory: string[];
  turn: number;
  isGameOver: boolean;
}

export function createInitialGameState(sceneId: string): GameState {
  return {
    sceneId,
    flags: {},
    vars: {},
    inventory: [],
    turn: 0,
    isGameOver: false,
  };
}
