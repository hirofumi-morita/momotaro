import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { JsonScenarioRepository } from "./src/infrastructure/scenario/JsonScenarioRepository.ts";
import { DefaultGameEngine } from "./src/domain/engine/GameEngine.ts";
import { InMemoryGameSessionService } from "./src/application/services/InMemoryGameSessionService.ts";

function parseJsonFile(path: string): unknown {
  const raw = readFileSync(path, "utf-8");
  return JSON.parse(raw.replace(/^\uFEFF/, ""));
}

async function runMomotaroDemo(): Promise<void> {
  const scenarioPath = resolve(process.cwd(), "scenarios/momotaro_linear.json");
  const scenario = parseJsonFile(scenarioPath);

  const repo = new JsonScenarioRepository(scenario as any);
  const engine = new DefaultGameEngine();
  const service = new InMemoryGameSessionService(repo, engine);

  const preferredChoices = ["route_sf", "sf_hack"];
  let preferredIndex = 0;

  const state = await service.startNewGame();
  let scene = await repo.getScene(state.sceneId);
  console.log("\n[Start]");
  console.log(scene.text);

  while (!service.getState().isGameOver) {
    const result = await service.processAction({ type: "ADVANCE" });

    if (result.logs.length > 0) {
      console.log(`\n[ADVANCE] ${result.logs[0]}`);
    }

    if (result.availableChoices.length > 0) {
      const choiceId = preferredChoices[preferredIndex] ?? result.availableChoices[0].id;
      preferredIndex += 1;

      const selected = await service.processAction({ type: "SELECT_CHOICE", choiceId });
      console.log(`\n[Choice: ${choiceId}]`);
      if (selected.logs.length > 0) {
        console.log(selected.logs[0]);
      }
    }
  }

  console.log("\n=== END ===");
}

runMomotaroDemo().catch((err) => {
  console.error(err);
  process.exit(1);
});
