import type { Scene } from "../model/Scene.ts";

export interface ScenarioRepository {
  getScene(sceneId: string): Promise<Scene>;
  getInitialSceneId(): Promise<string>;
}

