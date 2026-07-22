import { tool } from "@openai/agents";
import { z } from "zod";
import { getFlights } from "../utils/flight.api.js";
import { resolveCityToIATA } from "../utils/airpot-lookups.js";

const FlightSearchResultSchema = z.object({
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

type FlightSearchResult = z.infer<typeof FlightSearchResultSchema>;

function emptyFlightResult(recommendation: string): FlightSearchResult {
  return {
    options: [],
    recommendation,
  };
}

export const flightSearchTool = tool({
  name: "search_flights",
  description: "Search for flights between two cities or airport codes on given dates",
  parameters: z.object({
    origin: z.string(),
    destination: z.string(),
    startDate: z.string(),
  }),


  execute: async ({ origin, destination, startDate }) => {
    const originAirport = resolveCityToIATA(origin);
    const destinationAirport = resolveCityToIATA(destination);

    if (!originAirport) {
      return emptyFlightResult(
        `I could not find a departure airport for "${origin}". Please confirm the city or airport code.`
      );
    }
    if (!destinationAirport) {
      return emptyFlightResult(
        `I could not find an arrival airport for "${destination}". Please confirm the city or airport code.`
      );
    }

    try {
     
      const flights = await getFlights({
        departure_id: originAirport.iata,
        arrival_id: destinationAirport.iata,
        currency: "USD",
        type: "2",
        outbound_date: startDate,
      });

      const options = flights.topOptions.map((option) => {
        const firstSegment = option.segments[0];
        const lastSegment = option.segments[option.segments.length - 1] ?? firstSegment;
        const numericPrice = Number.parseFloat(option.price.replace(/[^\d.]/g, ""));

        return {
          airline: firstSegment?.airline ?? "Unknown airline",
          price: Number.isFinite(numericPrice) ? numericPrice : 0,
          departure: firstSegment?.departure ?? `${originAirport.iata} at unknown time`,
          arrival: lastSegment?.arrival ?? `${destinationAirport.iata} at unknown time`,
        };
      });

      if (options.length === 0) {
        return emptyFlightResult(
          `No flight options were found from ${originAirport.iata} to ${destinationAirport.iata} on ${startDate}.`
        );
      }

      const bestOption = options[0]!;
      return {
        options,
        recommendation: `Best current option is ${bestOption.airline} for $${bestOption.price} from ${bestOption.departure} to ${bestOption.arrival}.`,
      };
    } catch (err: any) {
      return emptyFlightResult(
        `Flight search failed for ${originAirport.iata} to ${destinationAirport.iata} on ${startDate}: ${err.message || err}`
      );
    }
  },
});

