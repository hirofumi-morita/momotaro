import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { JsonScenarioRepository } from "./src/infrastructure/scenario/JsonScenarioRepository.ts";
import { DefaultGameEngine } from "./src/domain/engine/GameEngine.ts";
import { InMemoryGameSessionService } from "./src/application/services/InMemoryGameSessionService.ts";

function parseJsonFile(path: string): unknown {
  const raw = readFileSync(path, "utf-8");
  return JSON.parse(raw.replace(/^\uFEFF/, ""));
}

async function runDemo(): Promise<void> {
  const scenarioPath = resolve(process.cwd(), "scenarios/chapter1.json");
  const scenario = parseJsonFile(scenarioPath);

  const repo = new JsonScenarioRepository(scenario as any);
  const engine = new DefaultGameEngine();
  const service = new InMemoryGameSessionService(repo, engine);

  await service.startNewGame();
  const first = await service.processAction({ type: "INPUT_COMMAND", raw: "look" });
  console.log("[LOOK]", first.logs[0]);

  const second = await service.processAction({ type: "SELECT_CHOICE", choiceId: "take_key" });
  console.log("[TAKE_KEY]", second.logs.join(" / "));

  const third = await service.processAction({ type: "SELECT_CHOICE", choiceId: "open_door" });
  console.log("[OPEN_DOOR]", third.logs[0]);
  console.log("Choices:", third.availableChoices.map((c) => c.label));
}

runDemo().catch((err) => {
  console.error(err);
  process.exit(1);
});
