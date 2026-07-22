// import 'dotenv/config'; 
// import { getJson } from "serpapi";



// console.log(process.env.SERPAPI_API_KEY);

// export interface GetFlightsParams {
//   departure_id: string;
//   arrival_id: string;
//   currency: string;
//   type: string;
//   outbound_date: string;
// }


// export const getFlights = (params: GetFlightsParams): Promise<any> => {
//   return new Promise((resolve, reject) => {
//     getJson(
//       {
//         engine: "google_flights",
//         departure_id: params.departure_id,
//         arrival_id: params.arrival_id,
//         currency: params.currency,
//         type: params.type,
//         outbound_date: params.outbound_date,
//         api_key: process.env.SERPAPI_API_KEY,
//       },
//       (json) => {
//         if (json.error) {
//           reject(json.error);
//         } else {
//           resolve(json["best_flights"]);
//         }
//       }
//     );
//   });
// };

// const o : GetFlightsParams = {
//   departure_id:"SRG",
//   arrival_id:"DEL",
//   currency:"USD",
//   type : "2",
//   outbound_date: "2026-07-22"

// }


// console.log(getFlights(o).then(async (data) => {
//   console.log(data.best_flights);
// }));






import 'dotenv/config';
import { getJson } from "serpapi";

// 1. Input Parameters Interface
export interface GetFlightsParams {
  departure_id: string;
  arrival_id: string;
  currency: string;
  type: string;
  outbound_date: string;
}

// 2. Minimal Output Interface for your Agent
export interface AgentFlightSegment {
  airline: string;
  flightNumber: string;
  departure: string;
  arrival: string;
  duration: string;
  oftenDelayed: boolean;
}

export interface AgentFlightOption {
  price: string;
  totalDuration: string;
  stopsCount: number;
  layoverAirports: string[];
  bookingToken: string;
  segments: AgentFlightSegment[];
}

export interface AgentFlightResponse {
  priceContext?: {
    currentLevel: string;
    typicalRange: string;
  } | undefined;
  topOptions: AgentFlightOption[];
}

// 3. Helper to sanitize SerpAPI JSON into agent-friendly format
export function formatFlightsForAgent(rawJson: any): AgentFlightResponse {
  const mapOption = (option: any): AgentFlightOption => ({
    price: `$${option.price}`,
    totalDuration: `${Math.floor(option.total_duration / 60)}h ${option.total_duration % 60}m`,
    stopsCount: option.layovers?.length || 0,
    layoverAirports: option.layovers?.map((l: any) => `${l.name} (${l.duration}m)`) || [],
    bookingToken: option.booking_token,
    segments: (option.flights || []).map((f: any) => ({
      airline: f.airline,
      flightNumber: f.flight_number,
      departure: `${f.departure_airport?.id} at ${f.departure_airport?.time}`,
      arrival: `${f.arrival_airport?.id} at ${f.arrival_airport?.time}`,
      duration: `${f.duration}m`,
      oftenDelayed: f.often_delayed_by_over_30_min || false,
    })),
  });

  const bestFlights = rawJson["best_flights"] || rawJson["other_flights"] || []
  const insights = rawJson["price_insights"];

  return {
    priceContext: insights ? {
      currentLevel: insights.price_level,
      typicalRange: `$${insights.typical_price_range?.[0]} - $${insights.typical_price_range?.[1]}`,
    } : undefined,
    // Take top 3 best options to keep token usage super low
    topOptions: bestFlights.slice(0, 3).map(mapOption),
  };
}

// 4. Clean Async Flight Fetcher
export const getFlights = (params: GetFlightsParams): Promise<AgentFlightResponse> => {
  return new Promise((resolve, reject) => {
    getJson(
      {
        engine: "google_flights",
        departure_id: params.departure_id,
        arrival_id: params.arrival_id,
        currency: params.currency,
        type: params.type,
        outbound_date: params.outbound_date,
        api_key: process.env.SERPAPI_API_KEY,
      },
      (json) => {
        if (json.error) {
          reject(json.error);
        } else {
          // Transform raw output before returning to caller/agent
          resolve(formatFlightsForAgent(json));
        }
      }
    );
  });
};
