import { Agent } from "@openai/agents";
export declare const tripSummaryAgent: Agent<unknown, import("zod").ZodObject<{
    heroTitle: import("zod").ZodString;
    summary: import("zod").ZodString;
    highlights: import("zod").ZodArray<import("zod").ZodString>;
    ctaLabel: import("zod").ZodString;
    flightSection: import("zod").ZodObject<{
        title: import("zod").ZodString;
        subtitle: import("zod").ZodString;
        badges: import("zod").ZodArray<import("zod").ZodString>;
        primaryActionLabel: import("zod").ZodString;
    }, import("zod/v4/core").$strip>;
    hotelSection: import("zod").ZodObject<{
        title: import("zod").ZodString;
        subtitle: import("zod").ZodString;
        badges: import("zod").ZodArray<import("zod").ZodString>;
        primaryActionLabel: import("zod").ZodString;
    }, import("zod/v4/core").$strip>;
}, import("zod/v4/core").$strip>>;
//# sourceMappingURL=trip-summary.agent.d.ts.map