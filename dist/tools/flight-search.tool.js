import { tool } from "@openai/agents";
import { z } from "zod";
import { searchFlightsForFrontend } from "../services/flight.service.js";
import { TripRequestAgentSchema, TripRequestchema, } from "../schema/trip-request.schema.js";
const FlightSearchResultSchema = z.object({
    options: z.array(z.object({
        airline: z.string(),
        price: z.number(),
        departure: z.string(),
        arrival: z.string(),
    })),
    recommendation: z.string(),
});
function emptyFlightResult(recommendation) {
    return {
        options: [],
        recommendation,
    };
}
export const flightSearchTool = tool({
    name: "search_flights",
    description: "Search for flights between two cities or airport codes on given dates",
    parameters: TripRequestAgentSchema.pick({
        origin: true,
        destination: true,
        startDate: true,
        endDate: true,
        travelers: true,
        budgetUSD: true,
        preferences: true,
    }),
    execute: async (tripRequest) => {
        const normalizedTripRequest = TripRequestchema.parse(tripRequest);
        const flights = await searchFlightsForFrontend(normalizedTripRequest);
        return {
            options: flights.options.map((option) => ({
                airline: option.airline,
                price: option.priceUSD,
                departure: option.departureDisplay,
                arrival: option.arrivalDisplay,
            })),
            recommendation: flights.recommendation ||
                emptyFlightResult("Flight search could not produce a recommendation.")
                    .recommendation,
        };
    },
});
//# sourceMappingURL=flight-search.tool.js.map