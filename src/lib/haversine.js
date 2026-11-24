/**
 * Calculates distance in kilometers between two lat/lng coordinates using the Haversine formula.
 * @param {{ lat: number, lng: number }} a
 * @param {{ lat: number, lng: number }} b
 * @returns {number}
 */
export function distanceKm(a, b) {
  if (!a || !b) return 0;
  const R = 6371; // Earth radius in km
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat2 = Math.sin(dLat / 2);
  const sinDLng2 = Math.sin(dLng / 2);

  const h =
    sinDLat2 * sinDLat2 +
    Math.cos(lat1) * Math.cos(lat2) * sinDLng2 * sinDLng2;

  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return R * c;
}

/**
 * Sorts a list of items with lat/lng by distance to the given coordinates ascending.
 * @template T
 * @param {T[]} items
 * @param {{ lat: number, lng: number }} coords
 * @returns {(T & { distanceKm: number })[]}
 */
export function sortByNearest(items, coords) {
  if (!coords || typeof coords.lat !== "number" || typeof coords.lng !== "number") {
    return items.map((item) => ({ ...item, distanceKm: 0 }));
  }

  return items
    .map((item) => ({
      ...item,
      distanceKm: Number(distanceKm(item, coords).toFixed(2)),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm);
}
