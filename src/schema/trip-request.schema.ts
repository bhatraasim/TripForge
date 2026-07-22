import { z } from "zod";

export const TripRequestchema = z.object({
    origin: z.string().describe("Departure city or airport code"),
    destination: z.string().describe("Destination city or airport code"),
    startDate: z.string().describe("YYYY-MM-DD"),
    endDate: z.string().describe("YYYY-MM-DD"),
    travelers: z.number().int().min(1),
    budgetUSD: z.number().optional(),
    preferences: z.array(z.string()).default([]), // e.g. ["beach", "budget", "solo"]
})
