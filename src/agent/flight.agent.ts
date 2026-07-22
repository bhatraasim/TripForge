import { Agent } from "@openai/agents";
import { z } from "zod";
import { flightSearchTool } from "../tools/flight-search.tool.js";

const FlightResultSchema = z.object({
  options: z.array(
    z.object({
      airline: z.string(),
      price: z.number(),
      departure: z.string(),
      arrival: z.string(),
    })
  ),
  recommendation: z.string(),
});

export const flightAgent = new Agent({
  name: "Flight Agent",
  instructions: `
You receive a structured trip request and must find flight options using the search_flights tool.
Use the origin, destination, and startDate values from the trip request exactly as provided.
Return output that matches the schema exactly.
If the tool returns no options, keep options as an empty array and explain the issue in recommendation.
Recommend the best option considering price and timing.
Do not discuss hotels, weather, or budget — those come later in the pipeline.
  `,
  model: "gpt-4.1-mini",
  tools: [flightSearchTool],
  outputType: FlightResultSchema,
});
