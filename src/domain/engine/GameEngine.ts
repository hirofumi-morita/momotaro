import type { PlayerAction } from "../model/Action.ts";
import type { GameState } from "../model/GameState.ts";
import type { Choice, Scene } from "../model/Scene.ts";
import type { TurnResult } from "../../application/services/GameSessionService.ts";
import { ConditionEvaluator } from "./ConditionEvaluator.ts";
import { EffectExecutor } from "./EffectExecutor.ts";

export interface TurnResultWithState {
  nextState: GameState;
  result: TurnResult;
}

export interface GameEngine {
  evaluateChoices(state: GameState, scene: Scene): Choice[];
  applyAction(state: GameState, scene: Scene, action: PlayerAction): TurnResultWithState;
}

export class DefaultGameEngine implements GameEngine {
  private readonly conditionEvaluator: ConditionEvaluator;
  private readonly effectExecutor: EffectExecutor;

  constructor(conditionEvaluator = new ConditionEvaluator(), effectExecutor = new EffectExecutor()) {
    this.conditionEvaluator = conditionEvaluator;
    this.effectExecutor = effectExecutor;
  }

  evaluateChoices(state: GameState, scene: Scene): Choice[] {
    return scene.choices.filter((choice) => this.conditionEvaluator.evaluateAll(state, choice.conditions));
  }

  applyAction(state: GameState, scene: Scene, action: PlayerAction): TurnResultWithState {
    const baseState: GameState = {
      ...state,
      turn: state.turn + 1,
    };

    if (action.type === "INPUT_COMMAND") {
      const command = action.raw.trim().toLowerCase();
      if (command === "look") {
        return this.result(baseState, scene, [scene.text], false);
      }
      if (command === "next" || command === "advance") {
        return this.advance(baseState, scene);
      }
      return this.result(baseState, scene, ["そのコマンドはまだ使えません。"], false);
    }

    if (action.type === "ADVANCE") {
      return this.advance(baseState, scene);
    }

    const selected = this.evaluateChoices(baseState, scene).find((choice) => choice.id === action.choiceId);
    if (!selected) {
      return this.result(baseState, scene, ["選択肢が不正です。"], false);
    }

    let nextState = this.effectExecutor.applyEffects(baseState, selected.effects);
    if (selected.nextSceneId) {
      nextState = {
        ...nextState,
        sceneId: selected.nextSceneId,
      };
    }

    return {
      nextState,
      result: {
        logs: [selected.label],
        sceneChanged: nextState.sceneId !== state.sceneId,
        availableChoices: [],
        gameOver: nextState.isGameOver,
      },
    };
  }

  private advance(state: GameState, scene: Scene): TurnResultWithState {
    const availableChoices = this.evaluateChoices(state, scene);
    if (availableChoices.length > 0) {
      return this.result(state, scene, ["この章は選択肢を選んで進めてください。"], false);
    }

    let nextState = this.effectExecutor.applyEffects(state, scene.onAdvanceEffects);

    if (scene.nextSceneId) {
      nextState = {
        ...nextState,
        sceneId: scene.nextSceneId,
      };
      return this.result(nextState, scene, ["物語を進めた。"], true);
    }

    if (!nextState.isGameOver) {
      nextState = {
        ...nextState,
        isGameOver: true,
      };
    }

    return this.result(nextState, scene, ["物語はここで終わりです。"], false);
  }

  private result(state: GameState, scene: Scene, logs: string[], sceneChanged: boolean): TurnResultWithState {
    return {
      nextState: state,
      result: {
        logs,
        sceneChanged,
        availableChoices: this.evaluateChoices(state, scene).map((choice) => ({
          id: choice.id,
          label: choice.label,
        })),
        gameOver: state.isGameOver,
      },
    };
  }
}
