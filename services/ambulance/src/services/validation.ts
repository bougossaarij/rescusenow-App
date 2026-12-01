import type { Location } from "../domain/ambulance";
import { InvalidArgumentError } from "../domain/error";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function clean(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function requireUuid(value: string, field: string): string {
  if (!UUID_PATTERN.test(value)) {
    throw new InvalidArgumentError(`${field} invalide (un UUID est attendu)`);
  }
  return value.toLowerCase();
}

export function requireText(value: string, field: string, maxLength: number): string {
  const text = clean(value);
  if (text.length === 0) {
    throw new InvalidArgumentError(`${field} est obligatoire`);
  }
  if (text.length > maxLength) {
    throw new InvalidArgumentError(`${field} dépasse ${maxLength} caractères`);
  }
  return text;
}

export function optionalText(value: string, field: string, maxLength: number): string {
  const text = clean(value);
  if (text.length > maxLength) {
    throw new InvalidArgumentError(`${field} dépasse ${maxLength} caractères`);
  }
  return text;
}

export function requirePlateNumber(value: string): string {
  return requireText(value, "plateNumber", 20).toUpperCase();
}

export function requireLocation(location: Location): Location {
  const { latitude, longitude } = location;
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    throw new InvalidArgumentError("latitude invalide (entre -90 et 90)");
  }
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new InvalidArgumentError("longitude invalide (entre -180 et 180)");
  }
  return { latitude, longitude };
}
