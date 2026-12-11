import type { Species } from './types';

// Real species native to (or long grown in) Ethiopia. Heights are typical
// mature heights, rounded, for display only.
export const SPECIES: Species[] = [
  { id: 'cordia', scientific: 'Cordia africana', common: 'Wanza', amharic: 'ዋንዛ', native: true, matureHeightM: 20, note: 'Fast-growing shade and timber tree; its flowers feed bees.' },
  { id: 'juniper', scientific: 'Juniperus procera', common: 'African pencil cedar', amharic: 'ጽድ', native: true, matureHeightM: 35, note: 'Highland conifer; a backbone species of dry Afromontane forest.' },
  { id: 'hagenia', scientific: 'Hagenia abyssinica', common: 'Kosso', amharic: 'ኮሶ', native: true, matureHeightM: 20, note: 'High-altitude tree with hanging pink-red flower clusters.' },
  { id: 'podocarpus', scientific: 'Podocarpus falcatus', common: 'Zigba', amharic: 'ዝግባ', native: true, matureHeightM: 40, note: 'Tall, slow-growing conifer of moist montane forest.' },
  { id: 'croton', scientific: 'Croton macrostachyus', common: 'Bisana', amharic: 'ብሳና', native: true, matureHeightM: 20, note: 'Pioneer species that quickly shades and protects degraded land.' },
  { id: 'millettia', scientific: 'Millettia ferruginea', common: 'Birbira', amharic: 'ብርብራ', native: true, matureHeightM: 20, note: 'Endemic nitrogen-fixing legume, widely used as shade for coffee.' },
  { id: 'coffee', scientific: 'Coffea arabica', common: 'Arabica coffee', amharic: 'ቡና', native: true, matureHeightM: 4, note: 'Native to the forests of south-west Ethiopia; grown under shade trees.' },
  { id: 'acacia', scientific: 'Vachellia abyssinica', common: 'Grar', amharic: 'ግራር', native: true, matureHeightM: 15, note: 'Flat-topped acacia that fixes nitrogen and tolerates dry soils.' },
  { id: 'olive', scientific: 'Olea europaea subsp. cuspidata', common: 'African wild olive', amharic: 'ወይራ', native: true, matureHeightM: 15, note: 'Hardy, long-lived tree, common in church forests.' },
  { id: 'bamboo', scientific: 'Yushania alpina', common: 'Highland bamboo', amharic: 'ቀርከሃ', native: true, matureHeightM: 15, note: 'Fast-growing bamboo for livelihoods and slope protection.' },
  { id: 'moringa', scientific: 'Moringa stenopetala', common: 'Cabbage tree', amharic: 'ሽፈራው', native: true, matureHeightM: 10, note: 'Drought-tolerant tree whose leaves are eaten in southern Ethiopia.' },
  { id: 'ficus', scientific: 'Ficus sycomorus', common: 'Sycamore fig', amharic: 'ሾላ', native: true, matureHeightM: 20, note: 'Large shade tree that feeds birds and protects riverbanks.' },
];

export const speciesById = (id: string) => SPECIES.find((s) => s.id === id);
