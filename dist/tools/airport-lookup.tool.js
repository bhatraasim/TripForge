// tools/airport-lookup.tool.ts
import { tool } from "@openai/agents";
import { z } from "zod";
import { resolveCityToIATA } from "../utils/airpot-lookups.js";
import console from "console";
export const airportLookupTool = tool({
    name: "resolve_airport_code",
    description: "Convert a city or airport name into its IATA airport code",
    parameters: z.object({
        cityName: z.string(),
    }),
    execute: async ({ cityName }) => {
        const match = resolveCityToIATA(cityName);
        if (!match) {
            return { found: false, message: `No airport found for "${cityName}"` };
        }
        return { found: true, iata: match.iata, airportName: match.name, city: match.city };
    },
});
//# sourceMappingURL=airport-lookup.tool.js.map