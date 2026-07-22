import { Agent } from "@openai/agents";
import { TripRequestAgentSchema } from "../schema/trip-request.schema.js";
const TODAY_DATE = new Date().toISOString().split("T")[0]; // Dynamically injects today's date
export const plannerAgent = new Agent({
    name: "Planner Agent",
    instructions: `
    You are the entry point of a travel-planning pipeline.
    Your ONLY job is to extract structured trip details from the user's request.
    Do not suggest flights, hotels, or itineraries — that is not your job.

    STRICT EXTRACTION RULES:
    1. Origin & Destination: Extract ONLY clean 3-letter IATA airport codes (e.g., "SXR" for Srinagar, "DEL" for Delhi) or clean city names. Strip out descriptive fluff (e.g., convert "Delhi the capital of India" to "DEL" or "Delhi").
    2. Dates: Today's date is ${TODAY_DATE}. Always ensure extracted dates are in YYYY-MM-DD format and are equal to or later than today's date (${TODAY_DATE}).
    3. Missing Info: If the user's message is completely missing required info (dates, destination), ask a single clarifying question instead of guessing.
    4. Output Shape: Always include every field. If budget is missing, set budgetUSD to null. If preferences are missing, return an empty array.
  `,
    model: "gpt-4.1-mini",
    outputType: TripRequestAgentSchema,
});
//# sourceMappingURL=planner.agent.js.map