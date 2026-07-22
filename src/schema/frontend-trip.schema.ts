import { z } from "zod";
import { TripRequestchema } from "./trip-request.schema.js";
import { ItinerarySchema } from "./itinerary.schema.js";

export const FrontendFlightOptionSchema = z.object({
  id: z.string(),
  airline: z.string(),
  flightNumber: z.string(),
  priceUSD: z.number(),
  priceDisplay: z.string(),
  departureCode: z.string(),
  departureTime: z.string(),
  departureDisplay: z.string(),
  arrivalCode: z.string(),
  arrivalTime: z.string(),
  arrivalDisplay: z.string(),
  totalDurationMinutes: z.number().int().nonnegative(),
  totalDurationDisplay: z.string(),
  stopsCount: z.number().int().nonnegative(),
  layovers: z.array(z.string()),
  bookingToken: z.string().optional().nullable(),
  oftenDelayed: z.boolean(),
  score: z.number(),
  tags: z.array(z.string()),
});

export const FrontendFlightSectionSchema = z.object({
  status: z.enum(["ok", "no_results", "invalid_airport", "provider_error"]),
  route: z.object({
    originQuery: z.string(),
    destinationQuery: z.string(),
    originAirportCode: z.string().optional(),
    destinationAirportCode: z.string().optional(),
    travelDate: z.string(),
  }),
  recommendation: z.string(),
  priceContext: z
    .object({
      currentLevel: z.string(),
      typicalRange: z.string(),
    })
    .nullable(),
  options: z.array(FrontendFlightOptionSchema),
  errors: z.array(z.string()),
});

export const FrontendHotelOptionSchema = z.object({
  id: z.string(),
  name: z.string(),
  pricePerNightUSD: z.number(),
  pricePerNightDisplay: z.string(),
  totalPriceUSD: z.number().nullable(),
  totalPriceDisplay: z.string().nullable(),
  rating: z.number().nullable(),
  reviewCount: z.number().int().nullable(),
  hotelClass: z.string().nullable(),
  amenities: z.array(z.string()),
  description: z.string().nullable(),
  imageUrl: z.string().nullable(),
  bookingLink: z.string().nullable(),
  checkInDate: z.string(),
  checkOutDate: z.string(),
  score: z.number(),
  tags: z.array(z.string()),
});

export const FrontendHotelSectionSchema = z.object({
  status: z.enum(["ok", "no_results", "invalid_location", "provider_error"]),
  location: z.object({
    query: z.string(),
    resolvedCity: z.string().nullable(),
    checkInDate: z.string(),
    checkOutDate: z.string(),
    travelers: z.number().int().min(1),
  }),
  recommendation: z.string(),
  options: z.array(FrontendHotelOptionSchema),
  errors: z.array(z.string()),
});

export const FrontendUiSectionSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  badges: z.array(z.string()).max(3),
  primaryActionLabel: z.string(),
});

export const FrontendTripUiSchema = z.object({
  heroTitle: z.string(),
  summary: z.string(),
  highlights: z.array(z.string()).max(3),
  ctaLabel: z.string(),
  flightSection: FrontendUiSectionSchema,
  hotelSection: FrontendUiSectionSchema,
});

export const FrontendTripResponseSchema = z.object({
  tripRequest: TripRequestchema,
  flights: FrontendFlightSectionSchema,
  hotels: FrontendHotelSectionSchema,
  itinerary: ItinerarySchema.nullable().describe(
    "Day-by-day itinerary, present only when the trip spans multiple days"
  ),
  ui: FrontendTripUiSchema,
  metadata: z.object({
    generatedAt: z.string(),
    sources: z.array(
      z.enum(["serpapi_google_flights", "serpapi_google_hotels"])
    ),
  }),
});

export type FrontendFlightOption = z.infer<typeof FrontendFlightOptionSchema>;
export type FrontendFlightSection = z.infer<typeof FrontendFlightSectionSchema>;
export type FrontendHotelOption = z.infer<typeof FrontendHotelOptionSchema>;
export type FrontendHotelSection = z.infer<typeof FrontendHotelSectionSchema>;
export type FrontendUiSection = z.infer<typeof FrontendUiSectionSchema>;
export type FrontendTripUi = z.infer<typeof FrontendTripUiSchema>;
export type FrontendTripResponse = z.infer<typeof FrontendTripResponseSchema>;
export type { Itinerary, DayPlan, Activity, ActivityCategory } from "./itinerary.schema.js";
