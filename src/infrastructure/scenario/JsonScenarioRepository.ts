import type { ScenarioRepository } from "../../domain/ports/ScenarioRepository.ts";
import type { Scene, Scenario } from "../../domain/model/Scene.ts";

export class JsonScenarioRepository implements ScenarioRepository {
  private readonly scenario: Scenario;
  private readonly sceneMap: Map<string, Scene>;

  constructor(scenario: Scenario) {
    this.scenario = scenario;
    this.sceneMap = new Map(scenario.scenes.map((scene) => [scene.id, scene]));
  }

  async getScene(sceneId: string): Promise<Scene> {
    const scene = this.sceneMap.get(sceneId);
    if (!scene) {
      throw new Error(`Scene not found: ${sceneId}`);
    }
    return scene;
  }

  async getInitialSceneId(): Promise<string> {
    return this.scenario.initialSceneId;
  }
}
