import Fuse from "fuse.js";
import airportsRaw from "../data/airports.json" with { type: "json" };

interface Airport {
  iata: string;
  city: string;
  name: string;
  country: string;
}

// Flatten + keep only entries with a real IATA code
const airports: Airport[] = Object.values(airportsRaw as any)
  .filter((a: any) => a.iata && a.iata.length === 3)
  .map((a: any) => ({
    iata: a.iata,
    city: a.city,
    name: a.name,
    country: a.country,
  }));

const airportsByIata = new Map(
  airports.map((airport) => [airport.iata.toUpperCase(), airport] as const)
);

const fuse = new Fuse(airports, {
  keys: ["city", "name"],
  threshold: 0.2, // lower = stricter match
});

export function resolveCityToIATA(query: string): Airport | null {
  const normalizedQuery = query.trim();

  if (!normalizedQuery) {
    return null;
  }

  const directIataMatch = airportsByIata.get(normalizedQuery.toUpperCase());
  if (directIataMatch) {
    return directIataMatch;
  }

  const loweredQuery = normalizedQuery.toLowerCase();
  const exactTextMatch = airports.find(
    (airport) =>
      airport.city.toLowerCase() === loweredQuery ||
      airport.name.toLowerCase() === loweredQuery
  );

  if (exactTextMatch) {
    return exactTextMatch;
  }

  const containsTextMatch = airports.find(
    (airport) =>
      airport.city.toLowerCase().includes(loweredQuery) ||
      airport.name.toLowerCase().includes(loweredQuery)
  );

  if (containsTextMatch) {
    return containsTextMatch;
  }

  const result = fuse.search(normalizedQuery);
  return result.length > 0 ? result[0]!.item : null;
}

export function getAirportByIata(iataCode: string): Airport | null {
  return airportsByIata.get(iataCode.trim().toUpperCase()) ?? null;
}
