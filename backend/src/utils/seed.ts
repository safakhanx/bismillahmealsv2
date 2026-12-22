import haversine from 'haversine-distance';
import { deliveryAreas } from '../data/deliveryAreas.js';

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export function formatIndianPhone(normalized10: string): string {
  if (normalized10.length !== 10) return normalized10;
  return `+91 ${normalized10.slice(0, 5)} ${normalized10.slice(5)}`;
}

export function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "BM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export type Coordinates = { latitude: number; longitude: number };
export type DeliveryArea = Coordinates & { name: string };

export type NearestAreaResult = {
  area: DeliveryArea;
  distanceKm: number;
  needsReview: boolean;
  reviewReason: string | null;
};

// Review rules. Adjust these after testing with real addresses.
const MAX_DISTANCE_KM = 3;
const CLOSE_CALL_KM = 0.5;

// Straight-line distance between two points, in kilometres.
export function calculateDistance(
  beneficiaryCoordinates: Coordinates,
  deliveryCoordinates: Coordinates,
): number {
  // haversine-distance returns metres.
  return haversine(beneficiaryCoordinates, deliveryCoordinates) / 1000;
}

export function nearestArea(
  deliveryAreasList: DeliveryArea[],
  beneficiaryCoordinates: Coordinates,
): NearestAreaResult | null {
  if (deliveryAreasList.length === 0) return null;

  // Distance to every area, sorted from nearest to farthest.
  const ranked = deliveryAreasList
    .map((area) => ({
      area,
      distanceKm: calculateDistance(beneficiaryCoordinates, area),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm);

  const nearest = ranked[0]!;
  const secondNearest = ranked[1];

  let reviewReason: string | null = null;
  if (nearest.distanceKm > MAX_DISTANCE_KM) {
    reviewReason = `Nearest area is ${nearest.distanceKm.toFixed(1)} km away.`;
  } else if (
    secondNearest &&
    secondNearest.distanceKm - nearest.distanceKm < CLOSE_CALL_KM
  ) {
    reviewReason = `${secondNearest.area.name} is almost as close (${secondNearest.distanceKm.toFixed(1)} km).`;
  }

  return {
    area: nearest.area,
    distanceKm: Number(nearest.distanceKm.toFixed(2)),
    needsReview: reviewReason !== null,
    reviewReason,
  };
}
