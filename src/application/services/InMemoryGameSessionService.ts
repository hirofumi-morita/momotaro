import type { GameSessionService, TurnResult } from "./GameSessionService.ts";
import type { ScenarioRepository } from "../../domain/ports/ScenarioRepository.ts";
import type { GameState } from "../../domain/model/GameState.ts";
import { createInitialGameState } from "../../domain/model/GameState.ts";
import type { PlayerAction } from "../../domain/model/Action.ts";
import type { GameEngine } from "../../domain/engine/GameEngine.ts";

export class InMemoryGameSessionService implements GameSessionService {
  private readonly scenarioRepository: ScenarioRepository;
  private readonly gameEngine: GameEngine;
  private state: GameState = createInitialGameState("__unset__");

  constructor(scenarioRepository: ScenarioRepository, gameEngine: GameEngine) {
    this.scenarioRepository = scenarioRepository;
    this.gameEngine = gameEngine;
  }

  async startNewGame(initialSceneId?: string): Promise<GameState> {
    const sceneId = initialSceneId ?? (await this.scenarioRepository.getInitialSceneId());
    this.state = createInitialGameState(sceneId);
    return this.state;
  }

  async processAction(action: PlayerAction): Promise<TurnResult> {
    if (this.state.isGameOver) {
      return {
        logs: ["ゲームは終了しています。Rで再開してください。"],
        sceneChanged: false,
        availableChoices: [],
        gameOver: true,
      };
    }

    const currentScene = await this.scenarioRepository.getScene(this.state.sceneId);
    const applied = this.gameEngine.applyAction(this.state, currentScene, action);
    this.state = applied.nextState;

    const nextScene = await this.scenarioRepository.getScene(this.state.sceneId);
    const availableChoices = this.gameEngine
      .evaluateChoices(this.state, nextScene)
      .map((choice) => ({ id: choice.id, label: choice.label }));

    return {
      ...applied.result,
      logs: applied.result.sceneChanged ? [nextScene.text, ...applied.result.logs] : applied.result.logs,
      availableChoices,
      gameOver: this.state.isGameOver,
    };
  }

  getState(): GameState {
    return this.state;
  }
}
