import { z } from "zod";

export const TripRequestAgentSchema = z.object({
  origin: z.string().describe("Departure city or airport code"),
  destination: z.string().describe("Destination city or airport code"),
  startDate: z.string().describe("YYYY-MM-DD"),
  endDate: z.string().describe("YYYY-MM-DD"),
  travelers: z.number().int().min(1),
  budgetUSD: z.number().nullable().optional(),
  preferences: z.array(z.string()), // e.g. ["beach", "budget", "solo"]
});

export const TripRequestchema = TripRequestAgentSchema.transform((value) => ({
  ...value,
  budgetUSD: value.budgetUSD ?? undefined,
  preferences: value.preferences ?? [],
}));

export type TripRequest = z.infer<typeof TripRequestchema>;
