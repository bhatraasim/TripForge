import {
  type FrontendFlightOption,
  type FrontendFlightSection,
} from "../schema/frontend-trip.schema.js";
import { type TripRequest } from "../schema/trip-request.schema.js";
import { resolveCityToIATA } from "../utils/airpot-lookups.js";
import { getFlights } from "../apis/flight.api.js";

function parseAirportAndTime(value: string, fallbackCode: string) {
  const [maybeCode, ...rest] = value.split(" at ");
  return {
    code: maybeCode || fallbackCode,
    time: rest.join(" at ") || "unknown time",
  };
}

function parsePriceUSD(value: string) {
  const numericPrice = Number.parseFloat(value.replace(/[^\d.]/g, ""));
  return Number.isFinite(numericPrice) ? numericPrice : 0;
}

function parseDurationMinutes(value: string) {
  const match = value.match(/(?:(\d+)h)?\s*(?:(\d+)m)?/i);
  if (!match) {
    return 0;
  }

  const hours = Number.parseInt(match[1] || "0", 10);
  const minutes = Number.parseInt(match[2] || "0", 10);
  return hours * 60 + minutes;
}

function scoreFlight(option: FrontendFlightOption) {
  return (
    option.priceUSD +
    option.stopsCount * 25 +
    option.totalDurationMinutes * 0.12 +
    (option.oftenDelayed ? 15 : 0)
  );
}

function buildTags(option: Omit<FrontendFlightOption, "score" | "tags">) {
  const tags: string[] = [];

  if (option.stopsCount === 0) {
    tags.push("Nonstop");
  }

  if (option.priceUSD <= 100) {
    tags.push("Budget friendly");
  }

  if (option.totalDurationMinutes > 0 && option.totalDurationMinutes <= 120) {
    tags.push("Quick trip");
  }

  if (!option.oftenDelayed) {
    tags.push("Lower delay risk");
  }

  return tags.slice(0, 3);
}

function makeFailureResponse(
  tripRequest: TripRequest,
  status: FrontendFlightSection["status"],
  recommendation: string,
  errors: string[],
  originAirportCode?: string,
  destinationAirportCode?: string
): FrontendFlightSection {
  return {
    status,
    route: {
      originQuery: tripRequest.origin,
      destinationQuery: tripRequest.destination,
      originAirportCode,
      destinationAirportCode,
      travelDate: tripRequest.startDate,
    },
    recommendation,
    priceContext: null,
    options: [],
    errors,
  };
}

export async function searchFlightsForFrontend(
  tripRequest: TripRequest
): Promise<FrontendFlightSection> {
  const originAirport = resolveCityToIATA(tripRequest.origin);
  const destinationAirport = resolveCityToIATA(tripRequest.destination);

  if (!originAirport) {
    return makeFailureResponse(
      tripRequest,
      "invalid_airport",
      `I could not resolve the departure airport for "${tripRequest.origin}".`,
      [`Unknown origin airport: ${tripRequest.origin}`]
    );
  }

  if (!destinationAirport) {
    return makeFailureResponse(
      tripRequest,
      "invalid_airport",
      `I could not resolve the arrival airport for "${tripRequest.destination}".`,
      [`Unknown destination airport: ${tripRequest.destination}`],
      originAirport.iata
    );
  }

  try {
    const isRoundTrip = tripRequest.startDate !== tripRequest.endDate;
    const flights = await getFlights({
      departure_id: originAirport.iata,
      arrival_id: destinationAirport.iata,
      currency: "USD",
      type: isRoundTrip ? "1" : "2",
      outbound_date: tripRequest.startDate,
      ...(isRoundTrip ? { return_date: tripRequest.endDate } : {}),
    });

    const unsortedOptions: FrontendFlightOption[] = flights.topOptions.map(
      (option, index) => {
        const firstSegment = option.segments[0];
        const lastSegment = option.segments[option.segments.length - 1] ?? firstSegment;
        const departure = parseAirportAndTime(
          firstSegment?.departure ?? `${originAirport.iata} at unknown time`,
          originAirport.iata
        );
        const arrival = parseAirportAndTime(
          lastSegment?.arrival ?? `${destinationAirport.iata} at unknown time`,
          destinationAirport.iata
        );

        const baseOption = {
          id: `${originAirport.iata}-${destinationAirport.iata}-${tripRequest.startDate}-${index + 1}`,
          airline: firstSegment?.airline ?? "Unknown airline",
          flightNumber: firstSegment?.flightNumber ?? "Unknown flight",
          priceUSD: parsePriceUSD(option.price),
          priceDisplay: option.price,
          departureCode: departure.code,
          departureTime: departure.time,
          departureDisplay: `${departure.code} at ${departure.time}`,
          arrivalCode: arrival.code,
          arrivalTime: arrival.time,
          arrivalDisplay: `${arrival.code} at ${arrival.time}`,
          totalDurationMinutes: parseDurationMinutes(option.totalDuration),
          totalDurationDisplay: option.totalDuration,
          stopsCount: option.stopsCount,
          layovers: option.layoverAirports,
          bookingToken: option.bookingToken,
          oftenDelayed: option.segments.some((segment) => segment.oftenDelayed),
        };

        return {
          ...baseOption,
          score: 0,
          tags: buildTags(baseOption),
        };
      }
    );

    const options = unsortedOptions
      .map((option) => ({
        ...option,
        score: Number(scoreFlight(option).toFixed(2)),
      }))
      .sort((left, right) => left.score - right.score);

    if (options.length === 0) {
      return makeFailureResponse(
        tripRequest,
        "no_results",
        `No flight options were found from ${originAirport.iata} to ${destinationAirport.iata} on ${tripRequest.startDate}.`,
        [],
        originAirport.iata,
        destinationAirport.iata
      );
    }

    const bestOption = options[0]!;
    return {
      status: "ok",
      route: {
        originQuery: tripRequest.origin,
        destinationQuery: tripRequest.destination,
        originAirportCode: originAirport.iata,
        destinationAirportCode: destinationAirport.iata,
        travelDate: tripRequest.startDate,
      },
      recommendation: `Best current option is ${bestOption.airline} ${bestOption.flightNumber} for ${bestOption.priceDisplay} departing ${bestOption.departureDisplay} and arriving ${bestOption.arrivalDisplay}.`,
      priceContext: flights.priceContext ?? null,
      options,
      errors: [],
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return makeFailureResponse(
      tripRequest,
      "provider_error",
      `Flight search failed for ${originAirport.iata} to ${destinationAirport.iata} on ${tripRequest.startDate}.`,
      [message],
      originAirport.iata,
      destinationAirport.iata
    );
  }
}
