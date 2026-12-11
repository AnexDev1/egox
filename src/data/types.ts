// Domain model for the E-GOX prototype.
// Every record in this demo is fictional and illustrative.

export const CATEGORIES = [
  'Reforestation',
  'Agroforestry',
  'Watershed',
  'Biodiversity',
  'Urban greening',
  'Soil conservation',
  'Clean energy',
] as const;
export type Category = (typeof CATEGORIES)[number];

export const PROJECT_STATUSES = ['Planning', 'Active', 'Monitoring', 'Completed'] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const TREE_HEALTH = ['Healthy', 'Needs care', 'Lost'] as const;
export type TreeHealth = (typeof TREE_HEALTH)[number];

export const CONTRIBUTION_TYPES = ['Seedlings planted', 'Volunteer hours', 'Nursery supplies', 'Monitoring visit'] as const;
export type ContributionType = (typeof CONTRIBUTION_TYPES)[number];

export interface Contribution {
  id: string;
  date: string; // YYYY-MM-DD
  contributor: string; // fictional person or group
  type: ContributionType;
  amount: number;
  note?: string;
}

export interface ProjectUpdate {
  date: string;
  title: string;
  body: string;
}

export interface Project {
  id: string;
  name: string;
  summary: string;
  description: string;
  category: Category;
  status: ProjectStatus;
  region: string;
  area: string;
  lat: number;
  lng: number;
  startDate: string;
  steward: string; // fictional organisation
  hectares: number;
  treeTarget: number;
  treesPlanted: number;
  contributions: Contribution[];
  updates: ProjectUpdate[];
}

export interface MonitoringEntry {
  date: string;
  heightCm: number;
  health: TreeHealth;
  note: string;
  by: string;
}

export interface Tree {
  id: string; // e.g. EGX-T-0001, printed under the QR code
  speciesId: string;
  projectId: string;
  plantedOn: string;
  place: string;
  lat: number;
  lng: number;
  contributor: string; // fictional
  monitoring: MonitoringEntry[];
}

export interface Species {
  id: string;
  scientific: string;
  common: string;
  amharic: string;
  native: boolean;
  matureHeightM: number;
  note: string;
}

export interface DemoState {
  version: number;
  projects: Project[];
  trees: Tree[];
}
