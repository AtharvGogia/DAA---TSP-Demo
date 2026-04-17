export interface RequestNode {
  id: number;
  label: string;
  x: number; // 0 to 1 scale
  y: number; // 0 to 1 scale
  radius: number; // distance from center for polar mapping if needed
  angle: number; // angle for polar mapping
}

export interface OptimizationResult {
  fcfsPath: number[]; // indices
  tspPath: number[]; // indices
  fcfsDistance: number;
  tspDistance: number;
  improvement: number;
  method: string;
  computeTime: number; // in ms
}
