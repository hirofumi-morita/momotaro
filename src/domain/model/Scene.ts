export interface Scenario {
  initialSceneId: string;
  scenes: Scene[];
}

export interface Scene {
  id: string;
  text: string;
  choices: Choice[];
  chapterId?: string;
  chapterTitle?: string;
  backgroundImage?: string;
  nextSceneId?: string;
  onEnterEffects?: Effect[];
  onAdvanceEffects?: Effect[];
}

export interface Choice {
  id: string;
  label: string;
  nextSceneId?: string;
  conditions?: Condition[];
  effects?: Effect[];
}

export type Condition =
  | { type: "FLAG_IS"; key: string; value: boolean }
  | { type: "HAS_ITEM"; itemId: string }
  | { type: "VAR_GTE"; key: string; value: number };

export type Effect =
  | { type: "SET_FLAG"; key: string; value: boolean }
  | { type: "ADD_ITEM"; itemId: string }
  | { type: "REMOVE_ITEM"; itemId: string }
  | { type: "SET_VAR"; key: string; value: number | string }
  | { type: "ADD_VAR"; key: string; value: number }
  | { type: "GOTO_SCENE"; sceneId: string }
  | { type: "END_GAME" };
