import 'dotenv/config';
export interface GetFlightsParams {
    departure_id: string;
    arrival_id: string;
    currency: string;
    type: string;
    outbound_date: string;
    return_date?: string;
}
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
export declare function formatFlightsForAgent(rawJson: any): AgentFlightResponse;
export declare const getFlights: (params: GetFlightsParams) => Promise<AgentFlightResponse>;
//# sourceMappingURL=flight.api.d.ts.map