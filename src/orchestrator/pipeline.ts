import { run } from "@openai/agents";
import { plannerAgent } from "../agent/planner.agent.js";
import { tripSummaryAgent } from "../agent/trip-summary.agent.js";
import { itineraryAgent } from "../agent/itinerary.agent.js";
import {
  FrontendTripResponseSchema,
  type FrontendUiSection,
  FrontendTripUiSchema,
  type FrontendTripUi,
} from "../schema/frontend-trip.schema.js";
import { TripRequestchema } from "../schema/trip-request.schema.js";
import { type Itinerary } from "../schema/itinerary.schema.js";
import { searchFlightsForFrontend } from "../services/flight.service.js";
import { searchHotelsForFrontend } from "../services/hotel.service.js";

function buildFallbackSection(
  title: string,
  subtitle: string,
  badges: string[],
  primaryActionLabel: string
): FrontendUiSection {
  return {
    title,
    subtitle,
    badges: badges.slice(0, 3),
    primaryActionLabel,
  };
}

function buildFallbackUi(
  routeLabel: string,
  flightRecommendation: string,
  hotelRecommendation: string,
  highlights: string[],
  flightBadges: string[],
  hotelBadges: string[]
): FrontendTripUi {
  return {
    heroTitle: `Trip options for ${routeLabel}`,
    summary: `${flightRecommendation} ${hotelRecommendation}`.trim(),
    highlights: highlights.slice(0, 3),
    ctaLabel: "Explore trip options",
    flightSection: buildFallbackSection(
      "Flight options",
      flightRecommendation,
      flightBadges,
      "View flights"
    ),
    hotelSection: buildFallbackSection(
      "Hotel options",
      hotelRecommendation,
      hotelBadges,
      "View hotels"
    ),
  };
}

export async function runPipeline(userMessage: string) {
  const plannerResult = await run(plannerAgent, userMessage);
  const tripRequest = TripRequestchema.parse(plannerResult.finalOutput);

  console.log("Planner output:", tripRequest);

  const flights = await searchFlightsForFrontend(tripRequest);
  const hotels = await searchHotelsForFrontend(tripRequest);

  console.log("Flight output:", flights);
  console.log("Hotel output:", hotels);

  // Build itinerary when trip spans multiple days
  let itinerary: Itinerary | null = null;
  const isMultiDay = tripRequest.startDate !== tripRequest.endDate;

  if (isMultiDay) {
    try {
      const itineraryResult = await run(
        itineraryAgent,
        JSON.stringify({
          destination: tripRequest.destination,
          startDate: tripRequest.startDate,
          endDate: tripRequest.endDate,
          travelers: tripRequest.travelers,
          preferences: tripRequest.preferences,
          budgetUSD: tripRequest.budgetUSD ?? null,
        })
      );
      itinerary = itineraryResult.finalOutput as Itinerary;
      console.log("Itinerary output:", JSON.stringify(itinerary, null, 2));
    } catch (error) {
      console.warn("Itinerary agent failed, skipping itinerary.", error);
    }
  }

  const routeLabel = `${flights.route.originAirportCode ?? tripRequest.origin} to ${flights.route.destinationAirportCode ?? tripRequest.destination}`;
  const flightBadges =
    flights.options.length > 0
      ? [
          `${flights.options[0]!.priceDisplay} best-ranked option`,
          `${flights.options[0]!.stopsCount} stop(s) on the top result`,
          `${flights.options.length} option(s) available`,
        ]
      : [flights.status.replace("_", " "), "No bookable options yet"];
  const hotelBadges =
    hotels.options.length > 0
      ? [
          `${hotels.options[0]!.pricePerNightDisplay} per night`,
          hotels.options[0]!.imageUrl ? "Photos available" : "No photo available",
          hotels.options[0]!.bookingLink ? "Booking link available" : "No booking link",
        ]
      : [hotels.status.replace("_", " "), "No hotel options yet"];
  const defaultHighlights = [
    flightBadges[0]!,
    hotelBadges[0]!,
    `${flights.options.length} flights and ${hotels.options.length} hotels found`,
  ];

  let ui: FrontendTripUi = buildFallbackUi(
    routeLabel,
    flights.recommendation,
    hotels.recommendation,
    defaultHighlights,
    flightBadges,
    hotelBadges
  );

  try {
    const summaryResult = await run(
      tripSummaryAgent,
      JSON.stringify({
        tripRequest,
        flights,
        hotels,
      })
    );
    ui = FrontendTripUiSchema.parse(summaryResult.finalOutput);
  } catch (error) {
    console.warn("Summary agent failed, using fallback UI copy.", error);
  }

  const response = FrontendTripResponseSchema.parse({
    tripRequest,
    flights,
    hotels,
    itinerary,
    ui,
    metadata: {
      generatedAt: new Date().toISOString(),
      sources: ["serpapi_google_flights", "serpapi_google_hotels"],
    },
  });

  return response;
}
