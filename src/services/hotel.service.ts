import {
  type FrontendHotelOption,
  type FrontendHotelSection,
} from "../schema/frontend-trip.schema.js";
import { type TripRequest } from "../schema/trip-request.schema.js";
import { getHotels } from "../apis/hotel.ap.js";
import { getAirportByIata, resolveCityToIATA } from "../utils/airpot-lookups.js";

function parsePriceUSD(value: string | undefined | null) {
  if (!value) {
    return 0;
  }

  const numericPrice = Number.parseFloat(value.replace(/[^\d.]/g, ""));
  return Number.isFinite(numericPrice) ? numericPrice : 0;
}

function resolveHotelSearchLocation(destination: string) {
  const directAirport = getAirportByIata(destination);
  if (directAirport) {
    return directAirport.city;
  }

  const resolved = resolveCityToIATA(destination);
  if (resolved) {
    return resolved.city;
  }

  const trimmed = destination.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function buildTags(option: Omit<FrontendHotelOption, "score" | "tags">) {
  const tags: string[] = [];

  if (option.rating !== null && option.rating >= 4.5) {
    tags.push("Highly rated");
  }

  if (option.pricePerNightUSD > 0 && option.pricePerNightUSD <= 150) {
    tags.push("Budget stay");
  }

  if (option.imageUrl) {
    tags.push("Has photos");
  }

  if (option.bookingLink) {
    tags.push("Booking link");
  }

  return tags.slice(0, 3);
}

function scoreHotel(option: FrontendHotelOption) {
  const ratingBonus = option.rating ? option.rating * 12 : 0;
  const reviewBonus = option.reviewCount ? Math.min(option.reviewCount / 50, 10) : 0;
  const amenityBonus = Math.min(option.amenities.length * 2, 10);
  const imageBonus = option.imageUrl ? 5 : 0;
  const linkBonus = option.bookingLink ? 3 : 0;

  return Number(
    (
      option.pricePerNightUSD -
      ratingBonus -
      reviewBonus -
      amenityBonus -
      imageBonus -
      linkBonus
    ).toFixed(2)
  );
}

function makeFailureResponse(
  tripRequest: TripRequest,
  status: FrontendHotelSection["status"],
  recommendation: string,
  errors: string[],
  resolvedCity: string | null
): FrontendHotelSection {
  return {
    status,
    location: {
      query: tripRequest.destination,
      resolvedCity,
      checkInDate: tripRequest.startDate,
      checkOutDate: tripRequest.endDate,
      travelers: tripRequest.travelers,
    },
    recommendation,
    options: [],
    errors,
  };
}

export async function searchHotelsForFrontend(
  tripRequest: TripRequest
): Promise<FrontendHotelSection> {
  const resolvedCity = resolveHotelSearchLocation(tripRequest.destination);

  if (!resolvedCity) {
    return makeFailureResponse(
      tripRequest,
      "invalid_location",
      `I could not resolve a hotel search location for "${tripRequest.destination}".`,
      [`Unknown hotel location: ${tripRequest.destination}`],
      null
    );
  }

  try {
    const hotels = await getHotels({
      q: `${resolvedCity} hotels`,
      check_in_date: tripRequest.startDate,
      check_out_date: tripRequest.endDate,
      adults: tripRequest.travelers,
      currency: "USD",
    });

    const unsortedOptions: FrontendHotelOption[] = hotels.topOptions.map(
      (option, index) => {
        const baseOption = {
          id: `${resolvedCity.replace(/\s+/g, "-").toLowerCase()}-${tripRequest.startDate}-${index + 1}`,
          name: option.name,
          pricePerNightUSD: parsePriceUSD(option.ratePerNight),
          pricePerNightDisplay: option.ratePerNight,
          totalPriceUSD: option.totalPrice ? parsePriceUSD(option.totalPrice) : null,
          totalPriceDisplay: option.totalPrice ?? null,
          rating: option.rating ?? null,
          reviewCount: option.reviewsCount ?? null,
          hotelClass: option.hotelClass ?? null,
          amenities: option.amenities,
          description: option.description ?? null,
          imageUrl: option.image ?? null,
          bookingLink: option.link ?? null,
          checkInDate: tripRequest.startDate,
          checkOutDate: tripRequest.endDate,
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
        score: scoreHotel(option),
      }))
      .sort((left, right) => left.score - right.score);

    if (options.length === 0) {
      return makeFailureResponse(
        tripRequest,
        "no_results",
        `No hotel options were found for ${resolvedCity} from ${tripRequest.startDate} to ${tripRequest.endDate}.`,
        [],
        resolvedCity
      );
    }

    const bestOption = options[0]!;
    return {
      status: "ok",
      location: {
        query: tripRequest.destination,
        resolvedCity,
        checkInDate: tripRequest.startDate,
        checkOutDate: tripRequest.endDate,
        travelers: tripRequest.travelers,
      },
      recommendation: `Best current hotel option is ${bestOption.name} at ${bestOption.pricePerNightDisplay} per night${bestOption.rating ? ` with a ${bestOption.rating} rating` : ""}.`,
      options,
      errors: [],
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return makeFailureResponse(
      tripRequest,
      "provider_error",
      `Hotel search failed for ${resolvedCity} from ${tripRequest.startDate} to ${tripRequest.endDate}.`,
      [message],
      resolvedCity
    );
  }
}
