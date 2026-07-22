import { z } from "zod";

export const ActivityCategorySchema = z.enum([
  "adventure",
  "art",
  "history",
  "nature",
  "food",
  "shopping",
  "nightlife",
  "wellness",
  "family",
  "none",
]);

export const ActivitySchema = z.object({
  time: z.string().describe("e.g. '09:00 AM' or 'Morning'"),
  name: z.string().describe("Name of the activity or place"),
  category: ActivityCategorySchema,
  description: z.string().describe("1–2 sentence description of the activity"),
  durationHours: z.number().describe("Estimated duration in hours"),
  estimatedCostUSD: z.number().nullable().describe("Rough cost per person in USD, null if free"),
  tags: z.array(z.string()).max(3),
});

export const DayPlanSchema = z.object({
  day: z.number().int().min(1).describe("Day number, starting from 1"),
  date: z.string().describe("YYYY-MM-DD"),
  theme: z.string().describe("Short theme for the day, e.g. 'Old City & Culture'"),
  activities: z.array(ActivitySchema).min(1).max(6),
  note: z.string().nullable().describe("Optional tip or heads-up for the day"),
});

export const ItinerarySchema = z.object({
  destination: z.string(),
  totalDays: z.number().int().min(1),
  days: z.array(DayPlanSchema),
  generalTips: z.array(z.string()).max(5).describe("Up to 5 destination-wide travel tips"),
});

export type ActivityCategory = z.infer<typeof ActivityCategorySchema>;
export type Activity = z.infer<typeof ActivitySchema>;
export type DayPlan = z.infer<typeof DayPlanSchema>;
export type Itinerary = z.infer<typeof ItinerarySchema>;
