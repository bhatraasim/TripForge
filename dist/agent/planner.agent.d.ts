import { Agent } from "@openai/agents";
export declare const plannerAgent: Agent<unknown, import("zod").ZodObject<{
    origin: import("zod").ZodString;
    destination: import("zod").ZodString;
    startDate: import("zod").ZodString;
    endDate: import("zod").ZodString;
    travelers: import("zod").ZodNumber;
    budgetUSD: import("zod").ZodNullable<import("zod").ZodNumber>;
    preferences: import("zod").ZodArray<import("zod").ZodString>;
}, import("zod/v4/core").$strip>>;
//# sourceMappingURL=planner.agent.d.ts.map