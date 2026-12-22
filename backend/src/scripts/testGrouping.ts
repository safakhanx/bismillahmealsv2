// Geocodes the test addresses and prints the nearest delivery area for each.
// Run with: npm run test:grouping
import "dotenv/config";
import { deliveryAreas, testAddresses } from "../data/deliveryAreas.js";
import { geocodeAddress } from "../services/geocodingService.js"
import { nearestArea } from "../utils/seed.js";

for (const address of testAddresses) {
  console.log(`\n${address}`);

  try {
    const location = await geocodeAddress(address);
    if (!location) {
      console.log("  NEEDS REVIEW: address not found");
      continue;
    }

    const result = nearestArea(deliveryAreas, location);
    if (!result) {
      console.log("  No delivery areas set up");
      continue;
    }

    console.log(`  Found:   ${location.formattedAddress}`);
    console.log(`  At:      ${location.latitude}, ${location.longitude}`);
    console.log(`  Nearest: ${result.area.name} (${result.distanceKm} km)`);
    if (result.needsReview) {
      console.log(`  NEEDS REVIEW: ${result.reviewReason}`);
    }
  } catch (error) {
    console.log(`  ERROR: ${(error as Error).message}`);
  }
}
