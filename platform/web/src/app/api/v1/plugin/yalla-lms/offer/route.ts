import { yallaOfferResponse } from "@/lib/yalla/offer-route";

/**
 * 238 GET /api/v1/plugin/yalla-lms/offer (docs/api/platform.yaml: getYallaOffer):
 * the items on sale with their prices (251 each with its period, and the
 * discount or inclusion by the plan's rule). The answer is built in
 * lib/yalla/offer-route.ts, shared with /plugin/yalla-exams/offer.
 */
export function GET(request: Request): Promise<Response> {
  return yallaOfferResponse(request);
}
