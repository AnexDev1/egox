// Major towns with their region, used to suggest a region and area for a
// point picked on the map. Works offline; it is a suggestion the user can
// edit, not a boundary lookup. Region names follow the post-2023 regions.
const TOWNS: { name: string; region: string; lat: number; lng: number }[] = [
  { name: 'Addis Ababa', region: 'Addis Ababa', lat: 9.03, lng: 38.74 },
  { name: 'Adama', region: 'Oromia', lat: 8.54, lng: 39.27 },
  { name: 'Jimma', region: 'Oromia', lat: 7.67, lng: 36.83 },
  { name: 'Nekemte', region: 'Oromia', lat: 9.08, lng: 36.55 },
  { name: 'Shashemene', region: 'Oromia', lat: 7.2, lng: 38.6 },
  { name: 'Robe, Bale', region: 'Oromia', lat: 7.12, lng: 40.0 },
  { name: 'Metu', region: 'Oromia', lat: 8.3, lng: 35.58 },
  { name: 'Negele Borana', region: 'Oromia', lat: 5.33, lng: 39.58 },
  { name: 'Moyale', region: 'Oromia', lat: 3.53, lng: 39.05 },
  { name: 'Fiche', region: 'Oromia', lat: 9.8, lng: 38.73 },
  { name: 'Bahir Dar', region: 'Amhara', lat: 11.59, lng: 37.39 },
  { name: 'Gondar', region: 'Amhara', lat: 12.6, lng: 37.47 },
  { name: 'Dessie', region: 'Amhara', lat: 11.13, lng: 39.63 },
  { name: 'Debre Markos', region: 'Amhara', lat: 10.33, lng: 37.72 },
  { name: 'Debre Birhan', region: 'Amhara', lat: 9.68, lng: 39.53 },
  { name: 'Lalibela', region: 'Amhara', lat: 12.03, lng: 39.04 },
  { name: 'Mekelle', region: 'Tigray', lat: 13.5, lng: 39.47 },
  { name: 'Axum', region: 'Tigray', lat: 14.12, lng: 38.72 },
  { name: 'Shire', region: 'Tigray', lat: 14.1, lng: 38.28 },
  { name: 'Semera', region: 'Afar', lat: 11.79, lng: 41.01 },
  { name: 'Awash', region: 'Afar', lat: 8.98, lng: 40.17 },
  { name: 'Jijiga', region: 'Somali', lat: 9.35, lng: 42.8 },
  { name: 'Gode', region: 'Somali', lat: 5.95, lng: 43.55 },
  { name: 'Kebri Dahar', region: 'Somali', lat: 6.74, lng: 44.27 },
  { name: 'Dire Dawa', region: 'Dire Dawa', lat: 9.6, lng: 41.85 },
  { name: 'Harar', region: 'Harari', lat: 9.31, lng: 42.12 },
  { name: 'Hawassa', region: 'Sidama', lat: 7.06, lng: 38.48 },
  { name: 'Arba Minch', region: 'South Ethiopia', lat: 6.03, lng: 37.55 },
  { name: 'Wolaita Sodo', region: 'South Ethiopia', lat: 6.86, lng: 37.76 },
  { name: 'Jinka', region: 'South Ethiopia', lat: 5.78, lng: 36.56 },
  { name: 'Hosaena', region: 'Central Ethiopia', lat: 7.55, lng: 37.85 },
  { name: 'Butajira', region: 'Central Ethiopia', lat: 8.12, lng: 38.37 },
  { name: 'Bonga', region: 'South West Ethiopia', lat: 7.27, lng: 36.24 },
  { name: 'Mizan Teferi', region: 'South West Ethiopia', lat: 6.98, lng: 35.58 },
  { name: 'Gambela', region: 'Gambela', lat: 8.25, lng: 34.59 },
  { name: 'Assosa', region: 'Benishangul-Gumuz', lat: 10.07, lng: 34.53 },
];

/** The nearest major town to a point, with its region and rough distance in km. */
export function nearestTown(lat: number, lng: number) {
  const k = Math.cos((lat * Math.PI) / 180);
  let best = TOWNS[0];
  let bestD = Infinity;
  for (const t of TOWNS) {
    const d = Math.hypot((t.lng - lng) * k, t.lat - lat);
    if (d < bestD) { bestD = d; best = t; }
  }
  return { ...best, km: Math.round(bestD * 111) };
}
