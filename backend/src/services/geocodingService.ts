import { randomUUID } from "node:crypto";
import { z } from "zod";

const OLA_BASE_URL = "https://api.olamaps.io/places/v1";

// Results are biased towards Bangalore (city centre, 30 km radius).
const BANGALORE_CENTRE = "12.9716,77.5946";
const BANGALORE_RADIUS_METRES = "30000";

export type GeocodeResult = {
  formattedAddress: string;
  latitude: number;
  longitude: number;
};

export type PlaceSuggestion = {
  placeId: string;
  mainText: string;
  secondaryText: string;
  description: string;
};

const locationSchema = z.object({ lat: z.number(), lng: z.number() });

// Only the fields we use from each Ola response.
const geocodeResponseSchema = z.object({
  geocodingResults: z
    .array(
      z.object({
        formatted_address: z.string(),
        geometry: z.object({ location: locationSchema }),
      }),
    )
    .default([]),
});

const autocompleteResponseSchema = z.object({
  predictions: z
    .array(
      z.object({
        place_id: z.string(),
        description: z.string(),
        structured_formatting: z
          .object({
            main_text: z.string().optional(),
            secondary_text: z.string().optional(),
          })
          .optional(),
      }),
    )
    .default([]),
});

const placeDetailsResponseSchema = z.object({
  result: z
    .object({
      formatted_address: z.string(),
      geometry: z.object({ location: locationSchema }),
    })
    .optional(),
});

// Calls an Ola Maps Places endpoint and checks the response shape.
async function olaGet<T>(
  path: string,
  params: Record<string, string>,
  schema: z.ZodType<T>,
): Promise<T> {
  const apiKey = process.env["OLA_MAPS_API_KEY"];
  if (!apiKey) {
    throw new Error("OLA_MAPS_API_KEY is missing from the .env file.");
  }

  const url = new URL(`${OLA_BASE_URL}/${path}`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  url.searchParams.set("api_key", apiKey);

  const response = await fetch(url, {
    headers: { "X-Request-Id": randomUUID() },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    // Don't put the URL in the error: it contains the API key.
    throw new Error(
      `Ola Maps ${path} failed with status ${response.status}: ${await response.text()}`,
    );
  }

  const parsed = schema.safeParse(await response.json());
  if (!parsed.success) {
    throw new Error(
      `Ola Maps ${path} returned an unexpected response: ${parsed.error.message}`,
    );
  }
  return parsed.data;
}

// Turns a typed address into coordinates. Returns null if Ola finds nothing.
export async function geocodeAddress(
  address: string,
): Promise<GeocodeResult | null> {
  const data = await olaGet(
    "geocode",
    { address, language: "English" },
    geocodeResponseSchema,
  );

  const first = data.geocodingResults[0];
  if (!first) return null;

  return {
    formattedAddress: first.formatted_address,
    latitude: first.geometry.location.lat,
    longitude: first.geometry.location.lng,
  };
}

// Address suggestions for what the user has typed so far.
export async function autocompletePlaces(
  input: string,
): Promise<PlaceSuggestion[]> {
  const data = await olaGet(
    "autocomplete",
    {
      input,
      location: BANGALORE_CENTRE,
      radius: BANGALORE_RADIUS_METRES,
    },
    autocompleteResponseSchema,
  );

  return data.predictions.map((prediction) => ({
    placeId: prediction.place_id,
    mainText: prediction.structured_formatting?.main_text ?? prediction.description,
    secondaryText: prediction.structured_formatting?.secondary_text ?? "",
    description: prediction.description,
  }));
}

// Full address and coordinates for a place the user picked.
// Returns null if Ola doesn't recognise the place ID.
export async function getPlaceDetails(
  placeId: string,
): Promise<GeocodeResult | null> {
  const data = await olaGet(
    "details",
    { place_id: placeId },
    placeDetailsResponseSchema,
  );
  if (!data.result) return null;

  return {
    formattedAddress: data.result.formatted_address,
    latitude: data.result.geometry.location.lat,
    longitude: data.result.geometry.location.lng,
  };
}
