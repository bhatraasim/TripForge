import { z } from "zod";
export declare const flightSearchTool: import("@openai/agents").FunctionTool<unknown, z.ZodObject<{
    origin: z.ZodString;
    destination: z.ZodString;
    startDate: z.ZodString;
    endDate: z.ZodString;
    travelers: z.ZodNumber;
    budgetUSD: z.ZodNullable<z.ZodNumber>;
    preferences: z.ZodArray<z.ZodString>;
}, z.core.$strip>, string>;
//# sourceMappingURL=flight-search.tool.d.ts.map