import { err, ok, type LocationContentInput, type PayloadResult } from "../types";

export function buildLocationPayload(input: LocationContentInput): PayloadResult {
  const { latitude, longitude } = input;

  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    return err("Latitude must be between -90 and 90.");
  }
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    return err("Longitude must be between -180 and 180.");
  }

  return ok(`geo:${latitude},${longitude}`);
}
