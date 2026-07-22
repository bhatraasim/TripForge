import 'dotenv/config';
export interface GetHotelsParams {
    q: string;
    check_in_date: string;
    check_out_date: string;
    adults?: number;
    currency?: string;
}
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
export declare function formatHotelsForAgent(rawJson: any): AgentHotelResponse;
export declare const getHotels: (params: GetHotelsParams) => Promise<AgentHotelResponse>;
//# sourceMappingURL=hotel.ap.d.ts.map