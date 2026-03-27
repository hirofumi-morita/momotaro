import type { Effect } from "../model/Scene.ts";
import type { GameState } from "../model/GameState.ts";

export class EffectExecutor {
  applyEffects(state: GameState, effects: Effect[] | undefined): GameState {
    if (!effects || effects.length === 0) {
      return state;
    }

    return effects.reduce((nextState, effect) => this.applyEffect(nextState, effect), state);
  }

  private applyEffect(state: GameState, effect: Effect): GameState {
    switch (effect.type) {
      case "SET_FLAG":
        return {
          ...state,
          flags: { ...state.flags, [effect.key]: effect.value },
        };
      case "ADD_ITEM":
        if (state.inventory.includes(effect.itemId)) return state;
        return {
          ...state,
          inventory: [...state.inventory, effect.itemId],
        };
      case "REMOVE_ITEM":
        return {
          ...state,
          inventory: state.inventory.filter((item) => item !== effect.itemId),
        };
      case "SET_VAR":
        return {
          ...state,
          vars: { ...state.vars, [effect.key]: effect.value },
        };
      case "ADD_VAR": {
        const current = state.vars[effect.key];
        const base = typeof current === "number" ? current : 0;
        return {
          ...state,
          vars: { ...state.vars, [effect.key]: base + effect.value },
        };
      }
      case "GOTO_SCENE":
        return {
          ...state,
          sceneId: effect.sceneId,
        };
      case "END_GAME":
        return {
          ...state,
          isGameOver: true,
        };
      default:
        return state;
    }
  }
}

