import type { DemoState, MonitoringEntry, Project, Tree } from './types';

// ------------------------------------------------------------------
// SAMPLE DATA. Every project, organisation, person and number below is
// fictional and illustrative. Place names and coordinates are real so the
// map is meaningful; nothing here is official or verified.
// ------------------------------------------------------------------

const projects: Project[] = [
  {
    id: 'jimma-coffee-forest',
    name: 'Jimma Highlands Coffee Agroforestry',
    summary: 'Shade trees above smallholder coffee to protect forest cover and farm income.',
    description:
      'Smallholder farmers around Jimma interplant native shade trees with coffee. The canopy keeps soils cool and moist, shelters wild coffee genetics and gives farmers timber and honey over time.',
    category: 'Agroforestry', status: 'Active', region: 'Oromia', area: 'Jimma Zone',
    lat: 7.674, lng: 36.835, startDate: '2025-06-15', steward: 'Jimma Green Growers Union (fictional)',
    hectares: 42, treeTarget: 12000, treesPlanted: 7840,
    contributions: [
      { id: 'c1', date: '2025-07-02', contributor: 'Kebele 04 farmer group', type: 'Seedlings planted', amount: 4740 },
      { id: 'c2', date: '2025-07-20', contributor: 'Jimma University green club', type: 'Volunteer hours', amount: 320 },
      { id: 'c3', date: '2026-07-11', contributor: 'Abba Jifar youth volunteers', type: 'Seedlings planted', amount: 3100, note: 'Second rainy-season planting.' },
      { id: 'c4', date: '2026-10-03', contributor: 'E-GOX field team (demo)', type: 'Monitoring visit', amount: 1, note: 'Survival check on 200 sample trees.' },
    ],
    updates: [
      { date: '2026-10-03', title: 'Survival check: 86% alive', body: 'A sample of 200 tagged trees was checked; most losses were on the steepest plots.' },
      { date: '2026-07-11', title: 'Second planting season done', body: '3,100 shade seedlings planted with the first heavy rains.' },
      { date: '2025-06-15', title: 'Project launched', body: 'Nursery set up with Birbira, Wanza and Bisana seedlings.' },
    ],
  },
  {
    id: 'tana-shoreline',
    name: 'Lake Tana Shoreline Restoration',
    summary: 'Replanting buffer strips to slow erosion and silt flowing into the lake.',
    description:
      'Communities near Bahir Dar replant a vegetated buffer along streams that feed Lake Tana. Roots hold the banks, trap sediment and give fish and birds cover.',
    category: 'Watershed', status: 'Active', region: 'Amhara', area: 'Bahir Dar',
    lat: 11.62, lng: 37.36, startDate: '2025-05-01', steward: 'Tana Shores Collective (fictional)',
    hectares: 28, treeTarget: 9000, treesPlanted: 5210,
    contributions: [
      { id: 'c1', date: '2025-07-14', contributor: 'Bahir Dar high school eco club', type: 'Seedlings planted', amount: 1800 },
      { id: 'c2', date: '2026-07-05', contributor: 'Riverbank farmer cooperative', type: 'Seedlings planted', amount: 3410 },
      { id: 'c3', date: '2026-08-21', contributor: 'Weekend volunteers', type: 'Volunteer hours', amount: 410 },
    ],
    updates: [
      { date: '2026-08-21', title: 'Bank stabilisation visible', body: 'Grass and fig cuttings now cover most of the replanted stream banks.' },
      { date: '2025-05-01', title: 'Project launched', body: 'Six stream mouths mapped and fenced from livestock.' },
    ],
  },
  {
    id: 'addis-school-canopy',
    name: 'Addis Ababa School Canopy',
    summary: 'Shade trees for schoolyards, cared for by the students who plant them.',
    description:
      'Each participating school adopts a row of trees. Students record height and health every term, turning the schoolyard into a living science lesson.',
    category: 'Urban greening', status: 'Monitoring', region: 'Addis Ababa', area: 'Bole and Yeka',
    lat: 9.01, lng: 38.79, startDate: '2025-09-10', steward: 'Green Classrooms Addis (fictional)',
    hectares: 6, treeTarget: 2500, treesPlanted: 2350,
    contributions: [
      { id: 'c1', date: '2025-09-25', contributor: 'Grade 8 students, 12 schools', type: 'Seedlings planted', amount: 2350 },
      { id: 'c2', date: '2026-03-14', contributor: 'Parent volunteers', type: 'Volunteer hours', amount: 260 },
      { id: 'c3', date: '2026-11-08', contributor: 'Student eco clubs', type: 'Monitoring visit', amount: 12, note: 'Term check at all 12 schools.' },
    ],
    updates: [
      { date: '2026-11-08', title: 'Term monitoring complete', body: 'All 12 schools submitted height and health readings.' },
    ],
  },
  {
    id: 'tigray-terraces',
    name: 'Mekelle Hillside Terraces',
    summary: 'Stone terraces and drought-tolerant trees to keep soil and rain on the hills.',
    description:
      'Farmers build stone bunds along the contour, then plant acacia and wild olive behind them. Terraces slow runoff so rainwater soaks in instead of washing soil away.',
    category: 'Soil conservation', status: 'Planning', region: 'Tigray', area: 'Mekelle surroundings',
    lat: 13.45, lng: 39.52, startDate: '2027-02-01', steward: 'Highland Terraces Network (fictional)',
    hectares: 60, treeTarget: 15000, treesPlanted: 0,
    contributions: [
      { id: 'c1', date: '2026-11-20', contributor: 'Community survey team', type: 'Volunteer hours', amount: 140, note: 'Slope and soil survey.' },
    ],
    updates: [
      { date: '2026-11-20', title: 'Site survey finished', body: 'Eight hillsides mapped; terrace building planned for the dry season.' },
    ],
  },
  {
    id: 'bale-native-nursery',
    name: 'Bale Mountains Native Nursery',
    summary: 'A nursery growing rare highland natives for forest edges.',
    description:
      'A community nursery near Dinsho raises Kosso, Juniper and Zigba seedlings from locally collected seed, then replants them where farmland meets forest.',
    category: 'Biodiversity', status: 'Active', region: 'Oromia', area: 'Dinsho, Bale',
    lat: 7.1, lng: 39.78, startDate: '2025-03-20', steward: 'Bale Seed Keepers (fictional)',
    hectares: 12, treeTarget: 6000, treesPlanted: 3460,
    contributions: [
      { id: 'c1', date: '2025-08-02', contributor: 'Dinsho women nursery group', type: 'Nursery supplies', amount: 4000, note: 'Seedling bags filled.' },
      { id: 'c2', date: '2026-07-18', contributor: 'Forest-edge households', type: 'Seedlings planted', amount: 3460 },
    ],
    updates: [
      { date: '2026-07-18', title: 'First native outplanting', body: '3,460 seedlings moved from nursery to forest edges.' },
    ],
  },
  {
    id: 'hawassa-clean-cooking',
    name: 'Hawassa Clean Cookstoves',
    summary: 'Efficient stoves that cut firewood use and smoke at home.',
    description:
      'Households swap open fires for efficient cookstoves, using less firewood each day and taking pressure off nearby woodland.',
    category: 'Clean energy', status: 'Completed', region: 'Sidama', area: 'Hawassa',
    lat: 7.05, lng: 38.47, startDate: '2025-01-15', steward: 'Lakeside Energy Circle (fictional)',
    hectares: 0, treeTarget: 0, treesPlanted: 0,
    contributions: [
      { id: 'c1', date: '2025-04-30', contributor: 'Local stove makers', type: 'Volunteer hours', amount: 900, note: '1,200 stoves built and installed.' },
    ],
    updates: [
      { date: '2025-12-15', title: 'Project complete', body: '1,200 stoves installed; follow-up visits found most still in daily use.' },
    ],
  },
  {
    id: 'dire-dawa-dryland',
    name: 'Dire Dawa Dryland Green Belt',
    summary: 'A belt of drought-hardy trees to shelter the city edge from wind and dust.',
    description:
      'Moringa and acacia are planted in water-harvesting pits along the city edge, creating a windbreak that also provides fodder and food.',
    category: 'Reforestation', status: 'Planning', region: 'Dire Dawa', area: 'City outskirts',
    lat: 9.6, lng: 41.86, startDate: '2027-04-01', steward: 'Dryland Futures (fictional)',
    hectares: 35, treeTarget: 8000, treesPlanted: 0,
    contributions: [],
    updates: [{ date: '2026-10-12', title: 'Water-pit design agreed', body: 'Half-moon pits chosen to catch the short rains.' }],
  },
  {
    id: 'gondar-church-forests',
    name: 'Gondar Church Forest Corridors',
    summary: 'Linking church forests with planted corridors so wildlife can move between them.',
    description:
      'Church forests are small refuges of native trees. This project plants native corridors between neighbouring church forests so birds, seeds and pollinators can travel.',
    category: 'Biodiversity', status: 'Active', region: 'Amhara', area: 'Gondar',
    lat: 12.6, lng: 37.47, startDate: '2025-06-01', steward: 'Forest Corridors Fellowship (fictional)',
    hectares: 18, treeTarget: 5000, treesPlanted: 2980,
    contributions: [
      { id: 'c1', date: '2025-07-28', contributor: 'Parish youth groups', type: 'Seedlings planted', amount: 1480 },
      { id: 'c2', date: '2026-07-22', contributor: 'Parish youth groups', type: 'Seedlings planted', amount: 1500 },
    ],
    updates: [{ date: '2026-07-22', title: 'Two corridors connected', body: 'The first two church forests are now joined by young native trees.' }],
  },
  {
    id: 'arba-minch-moringa',
    name: 'Arba Minch Moringa Gardens',
    summary: 'Home gardens of moringa for nutrition, shade and income.',
    description:
      'Families plant moringa around their homes. Leaves feed the household, surplus is sold at market, and the trees shade gardens through the dry season.',
    category: 'Agroforestry', status: 'Monitoring', region: 'South Ethiopia', area: 'Arba Minch',
    lat: 6.03, lng: 37.55, startDate: '2025-04-10', steward: 'Gamo Garden Network (fictional)',
    hectares: 9, treeTarget: 3000, treesPlanted: 2870,
    contributions: [{ id: 'c1', date: '2025-05-20', contributor: '310 participating households', type: 'Seedlings planted', amount: 2870 }],
    updates: [{ date: '2026-09-30', title: 'Harvest season', body: 'Most gardens report regular leaf harvests.' }],
  },
  {
    id: 'gambela-wetlands',
    name: 'Gambela Wetland Watch',
    summary: 'Community monitoring of wetland health along the Baro River.',
    description:
      'Trained community monitors record water levels, bird counts and riverbank vegetation each season to guide future restoration.',
    category: 'Watershed', status: 'Planning', region: 'Gambela', area: 'Baro River',
    lat: 8.25, lng: 34.59, startDate: '2027-01-10', steward: 'Baro Wetland Friends (fictional)',
    hectares: 80, treeTarget: 0, treesPlanted: 0,
    contributions: [],
    updates: [{ date: '2026-11-02', title: 'Monitor training planned', body: 'Twelve community monitors selected for training.' }],
  },
];

// Builds a believable monitoring history: one reading per visit, height grows
// at a species-dependent rate.
function history(planted: string, visits: string[], rateCmPerMonth: number, by: string, last?: Partial<MonitoringEntry>): MonitoringEntry[] {
  const start = new Date(planted + 'T00:00:00').getTime();
  const entries: MonitoringEntry[] = visits.map((date, i) => {
    const months = (new Date(date + 'T00:00:00').getTime() - start) / (30.4 * 864e5);
    return {
      date,
      heightCm: Math.round(25 + months * rateCmPerMonth),
      health: 'Healthy',
      note: i === 0 ? 'Planted and tagged.' : 'Routine check.',
      by,
    };
  });
  entries[0].heightCm = 25;
  if (last) Object.assign(entries[entries.length - 1], last);
  return entries;
}

const trees: Tree[] = [
  { id: 'EGX-T-0001', speciesId: 'millettia', projectId: 'jimma-coffee-forest', plantedOn: '2025-07-02', place: 'Kebele 04 coffee plot, Jimma', lat: 7.681, lng: 36.828, contributor: 'Hana Tesfaye',
    monitoring: history('2025-07-02', ['2025-07-02', '2025-10-15', '2026-02-10', '2026-06-20', '2026-10-03'], 6.5, 'Jimma field team (demo)', { note: 'Strong canopy, shading 3 coffee shrubs.' }) },
  { id: 'EGX-T-0002', speciesId: 'cordia', projectId: 'jimma-coffee-forest', plantedOn: '2025-07-02', place: 'Kebele 04 coffee plot, Jimma', lat: 7.678, lng: 36.84, contributor: 'Abebe Girma',
    monitoring: history('2025-07-02', ['2025-07-02', '2025-10-15', '2026-02-10', '2026-06-20', '2026-10-03'], 7.2, 'Jimma field team (demo)') },
  { id: 'EGX-T-0003', speciesId: 'coffee', projectId: 'jimma-coffee-forest', plantedOn: '2026-07-11', place: 'Shade-coffee terrace, Jimma', lat: 7.665, lng: 36.83, contributor: 'Abba Jifar youth volunteers',
    monitoring: history('2026-07-11', ['2026-07-11', '2026-10-03'], 3, 'Jimma field team (demo)') },
  { id: 'EGX-T-0004', speciesId: 'ficus', projectId: 'tana-shoreline', plantedOn: '2025-07-14', place: 'Stream mouth 2, Bahir Dar', lat: 11.628, lng: 37.352, contributor: 'Meron Alemu',
    monitoring: history('2025-07-14', ['2025-07-14', '2025-12-01', '2026-05-05', '2026-08-21'], 5.5, 'Tana Shores Collective (demo)') },
  { id: 'EGX-T-0005', speciesId: 'cordia', projectId: 'tana-shoreline', plantedOn: '2026-07-05', place: 'Stream mouth 5, Bahir Dar', lat: 11.611, lng: 37.371, contributor: 'Riverbank farmer cooperative',
    monitoring: history('2026-07-05', ['2026-07-05', '2026-08-21'], 5, 'Tana Shores Collective (demo)', { health: 'Needs care', note: 'Browsed by livestock; fence repaired.' }) },
  { id: 'EGX-T-0006', speciesId: 'acacia', projectId: 'addis-school-canopy', plantedOn: '2025-09-25', place: 'Schoolyard row B, Bole', lat: 9.005, lng: 38.79, contributor: 'Grade 8, Section C',
    monitoring: history('2025-09-25', ['2025-09-25', '2026-01-20', '2026-05-28', '2026-11-08'], 4.8, 'Student eco club (demo)', { note: 'Students added mulch around the base.' }) },
  { id: 'EGX-T-0007', speciesId: 'olive', projectId: 'addis-school-canopy', plantedOn: '2025-09-25', place: 'Schoolyard row A, Yeka', lat: 9.03, lng: 38.82, contributor: 'Dawit Bekele',
    monitoring: history('2025-09-25', ['2025-09-25', '2026-01-20', '2026-05-28', '2026-11-08'], 2.6, 'Student eco club (demo)') },
  { id: 'EGX-T-0008', speciesId: 'hagenia', projectId: 'bale-native-nursery', plantedOn: '2026-07-18', place: 'Forest edge plot 3, Dinsho', lat: 7.105, lng: 39.79, contributor: 'Dinsho women nursery group',
    monitoring: history('2026-07-18', ['2026-07-18', '2026-09-30'], 2.2, 'Bale Seed Keepers (demo)') },
  { id: 'EGX-T-0009', speciesId: 'juniper', projectId: 'bale-native-nursery', plantedOn: '2026-07-18', place: 'Forest edge plot 1, Dinsho', lat: 7.095, lng: 39.77, contributor: 'Tsion Haile',
    monitoring: history('2026-07-18', ['2026-07-18', '2026-09-30'], 1.8, 'Bale Seed Keepers (demo)') },
  { id: 'EGX-T-0010', speciesId: 'olive', projectId: 'gondar-church-forests', plantedOn: '2025-07-28', place: 'Corridor 1, north of Gondar', lat: 12.62, lng: 37.46, contributor: 'Parish youth group',
    monitoring: history('2025-07-28', ['2025-07-28', '2026-01-15', '2026-07-22'], 2.4, 'Corridors Fellowship (demo)') },
  { id: 'EGX-T-0011', speciesId: 'moringa', projectId: 'arba-minch-moringa', plantedOn: '2025-05-20', place: 'Home garden, Sikela', lat: 6.035, lng: 37.555, contributor: 'Almaz Woldemariam',
    monitoring: history('2025-05-20', ['2025-05-20', '2025-10-01', '2026-03-15', '2026-09-30'], 11, 'Gamo Garden Network (demo)', { note: 'First leaf harvest taken this season.' }) },
  { id: 'EGX-T-0012', speciesId: 'croton', projectId: 'gondar-church-forests', plantedOn: '2026-07-22', place: 'Corridor 2, Gondar', lat: 12.585, lng: 37.48, contributor: 'Yonas Mekonnen',
    monitoring: history('2026-07-22', ['2026-07-22', '2026-10-28'], 6, 'Corridors Fellowship (demo)', { health: 'Lost', note: 'Seedling did not survive a dry spell; replacement scheduled.' }) },
];

export const SEED_VERSION = 1;

export function seedState(): DemoState {
  // structuredClone so edits never mutate the original seed objects.
  return structuredClone({ version: SEED_VERSION, projects, trees });
}
