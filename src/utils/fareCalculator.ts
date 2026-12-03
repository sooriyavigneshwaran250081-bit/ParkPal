export interface FareTier {
  label: string;
  minKm: number;
  maxKm: number | null;
  fareDescription: string;
}

export const SAMPLE_FARE_TIERS: FareTier[] = [
  { label: '0–5 km', minKm: 0, maxKm: 5, fareDescription: '₹10' },
  { label: '5–10 km', minKm: 5, maxKm: 10, fareDescription: '₹15' },
  { label: '10–15 km', minKm: 10, maxKm: 15, fareDescription: '₹20' },
  { label: '15–20 km', minKm: 15, maxKm: 20, fareDescription: '₹25' },
  { label: 'Above 20 km', minKm: 20, maxKm: null, fareDescription: '₹30+' },
];

/**
 * Calculates the estimated sample ticket fare in INR (₹) from distance in km.
 * 0–5 km: ₹10
 * 5–10 km: ₹15
 * 10–15 km: ₹20
 * 15–20 km: ₹25
 * Above 20 km: ₹30 base + ₹5 per extra 5 km band (e.g., 21–25 km = ₹35, 26–30 km = ₹40).
 */
export function calculateSampleFare(distanceKm: number): number {
  if (!Number.isFinite(distanceKm) || distanceKm <= 0) {
    return 10;
  }
  if (distanceKm <= 5) return 10;
  if (distanceKm <= 10) return 15;
  if (distanceKm <= 15) return 20;
  if (distanceKm <= 20) return 25;

  const extraBands = Math.ceil((distanceKm - 20) / 5);
  return 30 + extraBands * 5;
}

export function getFareTierLabel(distanceKm: number): string {
  if (distanceKm <= 5) return '0–5 km';
  if (distanceKm <= 10) return '5–10 km';
  if (distanceKm <= 15) return '10–15 km';
  if (distanceKm <= 20) return '15–20 km';
  return 'Above 20 km';
}

export function estimateTravelMinutes(distanceKm: number): number {
  if (!Number.isFinite(distanceKm) || distanceKm <= 0) {
    return 10;
  }
  // Sample city bus speed estimate (~26 km/h average with stops)
  return Math.max(10, Math.round((distanceKm / 26) * 60));
}

export function formatRupees(amount: number): string {
  return `₹${Math.round(amount)}`;
}
