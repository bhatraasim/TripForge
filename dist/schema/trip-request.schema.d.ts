import { z } from "zod";
export declare const TripRequestAgentSchema: z.ZodObject<{
    origin: z.ZodString;
    destination: z.ZodString;
    startDate: z.ZodString;
    endDate: z.ZodString;
    travelers: z.ZodNumber;
    budgetUSD: z.ZodNullable<z.ZodNumber>;
    preferences: z.ZodArray<z.ZodString>;
}, z.core.$strip>;
export declare const TripRequestchema: z.ZodPipe<z.ZodObject<{
    origin: z.ZodString;
    destination: z.ZodString;
    startDate: z.ZodString;
    endDate: z.ZodString;
    travelers: z.ZodNumber;
    budgetUSD: z.ZodNullable<z.ZodNumber>;
    preferences: z.ZodArray<z.ZodString>;
}, z.core.$strip>, z.ZodTransform<{
    origin: string;
    destination: string;
    startDate: string;
    endDate: string;
    travelers: number;
    budgetUSD: number | undefined;
    preferences: string[];
}, {
    origin: string;
    destination: string;
    startDate: string;
    endDate: string;
    travelers: number;
    budgetUSD: number | null;
    preferences: string[];
}>>;
export type TripRequest = z.infer<typeof TripRequestchema>;
//# sourceMappingURL=trip-request.schema.d.ts.map