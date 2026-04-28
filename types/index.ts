// types/index.ts
export interface Build {
  id: number;
  name: string;
  partIds: number[];
  toolIds: number[];
}

export const BUILDS: Build[] = [
  {
    id: 1,
    name: "DSOX1204G",
    partIds: [1, 2, 3, 4, 5, 6],
    toolIds: [1, 2, 3, 4],
  },
  {
    id: 2,
    name: "DSOX3054T",
    partIds: [1, 2, 4, 5, 7, 8],
    toolIds: [1, 2, 3, 4, 5],
  },
  { id: 3, name: "EDUX1052A", partIds: [1, 3, 4, 6], toolIds: [1, 2, 5] },
  { id: 4, name: "DSOX1102G", partIds: [1, 2, 3, 4], toolIds: [1, 2, 3] },
  {
    id: 5,
    name: "MSOX3034T",
    partIds: [1, 2, 4, 5, 7, 8, 9],
    toolIds: [1, 2, 3, 4, 5],
  },
];

export interface Part {
  id: number;
  name: string;
  category: string;
  stock: number;
  min_required: number;
  unit: string;
  compatible_models: string[];
}

export interface Tool {
  id: number;
  name: string;
  type: string;
  is_available: boolean;
  condition: string;
  required_for_models: string[];
}

export interface MachineStats {
  cpu: number; // percentage 0-100
  machineName: string;
  mem: number; // percentage 0-100
  disk: number; // percentage 0-100
  temp: number; // celsius
  freq: number; // GHz
  status: "ok" | "warn" | "bad";
}

export interface AiCheckRequest {
  buildId: number;
  buildName: string;
  neededParts: { id: number; name: string; req: number; stock: number }[];
  neededTools: { id: number; name: string; avail: boolean }[];
  machineStats: MachineStats;
  calculatedQuantity: number;
}

export interface AiCheckResponse {
  verdict: "go" | "partial" | "no-go";
  quantity: number;
  title: string;
  body: string;
  promptSent: string;
  neededPartIds: number[];
  blockedPartIds: number[];
  neededToolIds: number[];
  blockedToolIds: number[];
}
