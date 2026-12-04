import { yallaOfferResponse } from "@/lib/yalla/offer-route";

/** 251 GET /api/v1/plugin/yalla-exams/offer (docs/api/platform.yaml: getYallaExamsOffer): the same answer as /plugin/yalla-lms/offer, for Yalla Exams. */
export function GET(request: Request): Promise<Response> {
  return yallaOfferResponse(request);
}
