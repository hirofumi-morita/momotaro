import type { GameState } from "../../domain/model/GameState.ts";
import type { PlayerAction } from "../../domain/model/Action.ts";

export interface TurnResult {
  logs: string[];
  sceneChanged: boolean;
  availableChoices: { id: string; label: string }[];
  gameOver: boolean;
}

export interface GameSessionService {
  startNewGame(initialSceneId?: string): Promise<GameState>;
  processAction(action: PlayerAction): Promise<TurnResult>;
  getState(): GameState;
}

