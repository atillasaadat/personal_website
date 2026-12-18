// NORAD catalog numbers the globe (public/satmap.html) tracks. /tles only ever
// stores and serves these, so it cannot be used as an open Celestrak proxy.
// Keep in step with the SATELLITES list in satmap.html: tests/unit/tles.spec.ts
// fails when the two differ.
export const SATMAP_IDS = [
  52757, 52756, 52754, 55327, 55324, 55326, 56191, 56193, 56200, 59443, 59445,
  59449, 59446, 59450, 59448, 56965, 63223, 66747, 64543, 100883, 100884, 57392,
];
