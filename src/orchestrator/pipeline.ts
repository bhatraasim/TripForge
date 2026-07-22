import { run } from "@openai/agents";
import { plannerAgent } from "../agent/planner.agent.js";
import { flightAgent } from "../agent/flight.agent.js";

export async function runPipeline(userMessage: string) {
  const plannerResult = await run(plannerAgent, userMessage);
  const tripRequest = plannerResult.finalOutput;

  console.log("Planner output:", tripRequest);

  const flightResult = await run(
    flightAgent,
    JSON.stringify(tripRequest)
  );

  console.log("Flight output:", flightResult.finalOutput);

  return { tripRequest, flights: flightResult.finalOutput };
}