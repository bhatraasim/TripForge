import 'dotenv/config';
import { getJson } from "serpapi";
// 3. Helper to sanitize SerpAPI JSON into agent-friendly format
export function formatFlightsForAgent(rawJson) {
    const mapOption = (option) => ({
        price: `$${option.price}`,
        totalDuration: `${Math.floor(option.total_duration / 60)}h ${option.total_duration % 60}m`,
        stopsCount: option.layovers?.length || 0,
        layoverAirports: option.layovers?.map((l) => `${l.name} (${l.duration}m)`) || [],
        bookingToken: option.booking_token,
        segments: (option.flights || []).map((f) => ({
            airline: f.airline,
            flightNumber: f.flight_number,
            departure: `${f.departure_airport?.id} at ${f.departure_airport?.time}`,
            arrival: `${f.arrival_airport?.id} at ${f.arrival_airport?.time}`,
            duration: `${f.duration}m`,
            oftenDelayed: f.often_delayed_by_over_30_min || false,
        })),
    });
    const bestFlights = rawJson["best_flights"] || rawJson["other_flights"] || [];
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
export const getFlights = (params) => {
    return new Promise((resolve, reject) => {
        const requestParams = {
            engine: "google_flights",
            departure_id: params.departure_id,
            arrival_id: params.arrival_id,
            currency: params.currency,
            type: params.type,
            outbound_date: params.outbound_date,
            api_key: process.env.SERPAPI_API_KEY,
            ...(params.return_date ? { return_date: params.return_date } : {}),
        };
        getJson(requestParams, (json) => {
            if (json.error) {
                reject(json.error);
            }
            else {
                // Transform raw output before returning to caller/agent
                resolve(formatFlightsForAgent(json));
            }
        });
    });
};
//# sourceMappingURL=flight.api.js.map