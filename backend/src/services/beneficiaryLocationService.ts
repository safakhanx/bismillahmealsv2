import { deliveryAreas } from "../data/deliveryAreas.js";
import { nearestArea } from "../utils/seed.js";
import {
  geocodeAddress,
  getPlaceDetails,
  type GeocodeResult,
} from "./geocodingService.js";

export type BeneficiaryLocation = {
  placeId: string | null;
  formattedAddress: string | null;
  latitude: number | null;
  longitude: number | null;
  deliveryAreaName: string | null;
  needsReview: boolean;
  reviewReason: string | null;
};

// Finds the beneficiary's coordinates and nearest delivery area.
// Never throws: if anything fails, the beneficiary is saved and flagged
// for the organizer to check, so registration still works when Ola is down.
export async function resolveBeneficiaryLocation(input: {
  placeId?: string | undefined;
  address: string;
}): Promise<BeneficiaryLocation> {
  const placeId = input.placeId || null;
  const reasons: string[] = [];
  let location: GeocodeResult | null = null;

  try {
    if (placeId) {
      // They picked a suggestion. Look it up ourselves rather than trusting
      // coordinates sent from the browser.
      location = await getPlaceDetails(placeId);
      if (!location) reasons.push("The picked address could not be found.");
    } else {
      // They typed the address without picking a suggestion.
      reasons.push("Address was typed, not picked from the suggestions.");
      location = await geocodeAddress(input.address);
      if (!location) reasons.push("The typed address could not be found.");
    }
  } catch (error) {
    console.error("Beneficiary Location Error: ", error);
    reasons.push("Address lookup failed. Check the address manually.");
    location = null;
  }

  if (!location) {
    return {
      placeId,
      formattedAddress: null,
      latitude: null,
      longitude: null,
      deliveryAreaName: null,
      needsReview: true,
      reviewReason: reasons.join(" "),
    };
  }

  const nearest = nearestArea(deliveryAreas, location);
  if (!nearest) {
    reasons.push("No delivery areas are set up.");
  } else if (nearest.reviewReason) {
    reasons.push(nearest.reviewReason);
  }

  return {
    placeId,
    formattedAddress: location.formattedAddress,
    latitude: location.latitude,
    longitude: location.longitude,
    deliveryAreaName: nearest?.area.name ?? null,
    needsReview: reasons.length > 0,
    reviewReason: reasons.length > 0 ? reasons.join(" ") : null,
  };
}
