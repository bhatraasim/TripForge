import dotenv from "dotenv";
import { runPipeline } from "./orchestrator/pipeline.js";

dotenv.config();

const testInput = "I want to fly from Srinagar to Delhi  july 28 2026  to july 30 suggest me flight for going and coming back and hotel for 2 nights. suggest me how can i spend two days i want to see history ";

runPipeline(testInput).then(console.log);
