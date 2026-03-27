import type { GameState } from "../model/GameState.ts";
import type { Condition } from "../model/Scene.ts";

export class ConditionEvaluator {
  evaluateAll(state: GameState, conditions: Condition[] | undefined): boolean {
    if (!conditions || conditions.length === 0) {
      return true;
    }
    return conditions.every((condition) => this.evaluate(state, condition));
  }

  private evaluate(state: GameState, condition: Condition): boolean {
    switch (condition.type) {
      case "FLAG_IS":
        return (state.flags[condition.key] ?? false) === condition.value;
      case "HAS_ITEM":
        return state.inventory.includes(condition.itemId);
      case "VAR_GTE": {
        const value = state.vars[condition.key];
        return typeof value === "number" && value >= condition.value;
      }
      default:
        return false;
    }
  }
}

