interface Airport {
    iata: string;
    city: string;
    name: string;
    country: string;
}
export declare function resolveCityToIATA(query: string): Airport | null;
export declare function getAirportByIata(iataCode: string): Airport | null;
export {};
//# sourceMappingURL=airpot-lookups.d.ts.map