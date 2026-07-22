import dotenv from "dotenv";
import { runPipeline } from "./orchestrator/pipeline.js";

dotenv.config();

const testInput = "I want to fly from Srinagar to Delhi the captial of india, july 29 2026 , my budget is $100";

runPipeline(testInput).then(console.log);
