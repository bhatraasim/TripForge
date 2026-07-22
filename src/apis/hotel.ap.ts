import 'dotenv/config';
import { getJson } from "serpapi";

// 1. Input Parameters Interface
export interface GetHotelsParams {
  q: string; // e.g. "Bali Resorts" or "Paris Hotels"
  check_in_date: string; // YYYY-MM-DD
  check_out_date: string; // YYYY-MM-DD
  adults?: number;
  currency?: string;
}

// 2. Minimal Output Interface for your Agent
export interface AgentHotelOption {
  name: string;
  ratePerNight: string;
  totalPrice?: string;
  rating?: number;
  reviewsCount?: number;
  hotelClass?: string;
  amenities: string[];
  description?: string;
  image?: string;
  link?: string;
}

export interface AgentHotelResponse {
  topOptions: AgentHotelOption[];
}  


// 3. Helper to sanitize raw SerpAPI Hotel JSON into agent-friendly format
export function formatHotelsForAgent(rawJson: any): AgentHotelResponse {
  const properties = rawJson["properties"] || [];

  const mapOption = (property: any): AgentHotelOption => {
    const rate = property.rate_per_night;
    const priceExtracted = rate?.extracted_lowest || rate?.lowest;
    const option: AgentHotelOption = {
      name: property.name || "Unknown Hotel",
      ratePerNight: priceExtracted ? `$${priceExtracted}` : rate?.lowest || "N/A",
      amenities: (property.amenities || []).slice(0, 5), // Keep top 5 amenities
    };

    if (property.total_rate?.lowest) {
      option.totalPrice = `$${property.total_rate.lowest}`;
    }
    if (property.overall_rating !== undefined) {
      option.rating = property.overall_rating;
    }
    if (property.reviews !== undefined) {
      option.reviewsCount = property.reviews;
    }
    if (property.hotel_class !== undefined) {
      option.hotelClass = property.hotel_class;
    }
    if (property.description) {
      option.description = property.description;
    }

    const image =
      property.images?.[0]?.original_image ||
      property.images?.[0]?.thumbnail ||
      property.thumbnail;
    if (image) {
      option.image = image;
    }
    if (property.link) {
      option.link = property.link;
    }

    return option;
  };

  return {
    // Take top 3-5 options to keep token usage low
    topOptions: properties.slice(0, 3).map(mapOption),
  };
}

// 4. Clean Async Hotel Fetcher
export const getHotels = (params: GetHotelsParams): Promise<AgentHotelResponse> => {
  return new Promise((resolve, reject) => {
    getJson(
      {
        engine: "google_hotels",
        q: params.q,
        check_in_date: params.check_in_date,
        check_out_date: params.check_out_date,
        adults: params.adults || 1,
        currency: params.currency || "USD",
        api_key: process.env.SERPAPI_API_KEY,
      },
      (json) => {
        if (json.error) {
          reject(json.error);
        } else {
          // Transform raw output before returning to caller/agent
          resolve(formatHotelsForAgent(json));
        }
      }
    );
  });
};
