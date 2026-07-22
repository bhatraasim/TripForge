import { Agent } from "@openai/agents";
import { FrontendTripUiSchema } from "../schema/frontend-trip.schema.js";
export const tripSummaryAgent = new Agent({
    name: "Trip Summary Agent",
    instructions: `
You are a frontend copy assistant for a travel-planning app.
You receive structured trip, hotel, and flight data that has already been fetched and ranked.
Do not invent flights, hotels, prices, times, airports, ratings, images, or links.
Write concise UI-ready copy that matches the schema exactly:
- heroTitle: short headline for the route
- summary: 1-2 sentences, grounded in the structured data
- highlights: up to 3 short bullets suitable for chips/cards
- ctaLabel: short action label
- flightSection: title, subtitle, up to 3 badges, primary action label for the flight UI
- hotelSection: title, subtitle, up to 3 badges, primary action label for the hotel UI
If no options are available in a section, explain the issue clearly and keep the tone helpful.
  `,
    model: "gpt-4.1-mini",
    outputType: FrontendTripUiSchema,
});
//# sourceMappingURL=trip-summary.agent.js.map