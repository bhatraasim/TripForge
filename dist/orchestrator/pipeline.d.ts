export declare function runPipeline(userMessage: string): Promise<{
    tripRequest: {
        origin: string;
        destination: string;
        startDate: string;
        endDate: string;
        travelers: number;
        budgetUSD: number | undefined;
        preferences: string[];
    };
    flights: {
        status: "invalid_airport" | "no_results" | "ok" | "provider_error";
        route: {
            originQuery: string;
            destinationQuery: string;
            originAirportCode?: string | undefined;
            destinationAirportCode?: string | undefined;
            travelDate: string;
        };
        recommendation: string;
        priceContext: {
            currentLevel: string;
            typicalRange: string;
        } | null;
        options: {
            id: string;
            airline: string;
            flightNumber: string;
            priceUSD: number;
            priceDisplay: string;
            departureCode: string;
            departureTime: string;
            departureDisplay: string;
            arrivalCode: string;
            arrivalTime: string;
            arrivalDisplay: string;
            totalDurationMinutes: number;
            totalDurationDisplay: string;
            stopsCount: number;
            layovers: string[];
            bookingToken: string;
            oftenDelayed: boolean;
            score: number;
            tags: string[];
        }[];
        errors: string[];
    };
    hotels: {
        status: "invalid_location" | "no_results" | "ok" | "provider_error";
        location: {
            query: string;
            resolvedCity: string | null;
            checkInDate: string;
            checkOutDate: string;
            travelers: number;
        };
        recommendation: string;
        options: {
            id: string;
            name: string;
            pricePerNightUSD: number;
            pricePerNightDisplay: string;
            totalPriceUSD: number | null;
            totalPriceDisplay: string | null;
            rating: number | null;
            reviewCount: number | null;
            hotelClass: string | null;
            amenities: string[];
            description: string | null;
            imageUrl: string | null;
            bookingLink: string | null;
            checkInDate: string;
            checkOutDate: string;
            score: number;
            tags: string[];
        }[];
        errors: string[];
    };
    ui: {
        heroTitle: string;
        summary: string;
        highlights: string[];
        ctaLabel: string;
        flightSection: {
            title: string;
            subtitle: string;
            badges: string[];
            primaryActionLabel: string;
        };
        hotelSection: {
            title: string;
            subtitle: string;
            badges: string[];
            primaryActionLabel: string;
        };
    };
    metadata: {
        generatedAt: string;
        sources: ("serpapi_google_flights" | "serpapi_google_hotels")[];
    };
}>;
//# sourceMappingURL=pipeline.d.ts.map