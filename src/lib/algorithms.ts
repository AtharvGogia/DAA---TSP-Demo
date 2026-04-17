import { RequestNode, OptimizationResult } from '../types';

/**
 * Calculates the distance between two points on the HDD platter.
 * We'll use simple Euclidean for this visualization as accurate seek time (angular + radial)
 * is complex, but the UI prompt implies sector/track distance.
 */
function calculateDistance(a: RequestNode, b: RequestNode): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy) * 10000; // Scaling for "sectors"
}

export type SolverMethod = 'brute' | 'dp' | 'bb' | 'nn';

export function solveScheduling(
  nodes: RequestNode[], 
  headPos: { x: number, y: number },
  method: SolverMethod = 'dp'
): OptimizationResult {
  const startTime = performance.now();
  const allNodes: RequestNode[] = [
    { id: 0, label: 'HEAD', x: headPos.x, y: headPos.y, radius: 0, angle: 0 },
    ...nodes
  ];
  const numAll = allNodes.length;

  const distMatrix: number[][] = Array(numAll).fill(0).map(() => Array(numAll).fill(0));
  for (let i = 0; i < numAll; i++) {
    for (let j = 0; j < numAll; j++) {
      distMatrix[i][j] = calculateDistance(allNodes[i], allNodes[j]);
    }
  }

  // 1. FCFS (Unoptimized)
  let fcfsDist = 0;
  const fcfsPath = [0];
  for (let i = 1; i < numAll; i++) {
    fcfsDist += distMatrix[i - 1][i];
    fcfsPath.push(i);
  }

  let tspPath: number[] = [];
  let tspDist = Infinity;

  // Implementation logic (Brute, DP, BB, NN) remains same...
  if (method === 'nn') {
    // Nearest Neighbour
    const visited = new Array(numAll).fill(false);
    let curr = 0;
    visited[0] = true;
    tspPath.push(0);
    tspDist = 0;

    for (let i = 1; i < numAll; i++) {
      let next = -1;
      let minDist = Infinity;
      for (let j = 0; j < numAll; j++) {
        if (!visited[j] && distMatrix[curr][j] < minDist) {
          minDist = distMatrix[curr][j];
          next = j;
        }
      }
      if (next !== -1) {
        visited[next] = true;
        tspDist += minDist;
        tspPath.push(next);
        curr = next;
      }
    }
    tspDist += distMatrix[curr][0];
    tspPath.push(0);
  } else if (method === 'dp') {
    // Dynamic Programming (Held-Karp)
    const memo: number[][] = Array(1 << numAll).fill(0).map(() => Array(numAll).fill(Infinity));
    const parent: number[][] = Array(1 << numAll).fill(0).map(() => Array(numAll).fill(-1));
    memo[1][0] = 0;

    for (let mask = 1; mask < (1 << numAll); mask++) {
      for (let i = 0; i < numAll; i++) {
        if (!(mask & (1 << i))) continue;
        if (memo[mask][i] === Infinity) continue;
        for (let j = 0; j < numAll; j++) {
          if (mask & (1 << j)) continue;
          const nextMask = mask | (1 << j);
          const newDist = memo[mask][i] + distMatrix[i][j];
          if (newDist < memo[nextMask][j]) {
            memo[nextMask][j] = newDist;
            parent[nextMask][j] = i;
          }
        }
      }
    }

    const fullMask = (1 << numAll) - 1;
    let lastNode = -1;
    for (let i = 1; i < numAll; i++) {
      const d = memo[fullMask][i] + distMatrix[i][0];
      if (d < tspDist) {
        tspDist = d;
        lastNode = i;
      }
    }

    let currMask = fullMask;
    let currNode = lastNode;
    while (currNode !== -1) {
      tspPath.push(currNode);
      const prevNode = parent[currMask][currNode];
      currMask ^= (1 << currNode);
      currNode = prevNode;
    }
    tspPath.reverse();
    tspPath.unshift(0);
    tspPath.push(0);
  } else if (method === 'brute') {
    // Brute Force
    const nodesToVisit = Array.from({ length: numAll - 1 }, (_, i) => i + 1);
    const permutations: number[][] = [];
    
    const generatePermutations = (arr: number[], m: number = 0) => {
      if (m === arr.length) {
        permutations.push([0, ...arr, 0]);
        return;
      }
      for (let i = m; i < arr.length; i++) {
        [arr[m], arr[i]] = [arr[i], arr[m]];
        generatePermutations(arr, m + 1);
        [arr[m], arr[i]] = [arr[i], arr[m]];
      }
    };

    if (numAll <= 10) {
      generatePermutations(nodesToVisit);
      permutations.forEach(path => {
        let d = 0;
        for (let i = 0; i < path.length - 1; i++) {
          d += distMatrix[path[i]][path[i+1]];
        }
        if (d < tspDist) {
          tspDist = d;
          tspPath = path;
        }
      });
    } else {
      return solveScheduling(nodes, headPos, 'nn');
    }
  } else if (method === 'bb') {
    // Branch and Bound
    let bestPath: number[] = [];
    let bestDist = Infinity;

    const solveBB = (curr: number, mask: number, dist: number, path: number[]) => {
      if (dist >= bestDist) return;
      if (mask === (1 << numAll) - 1) {
        const totalDist = dist + distMatrix[curr][0];
        if (totalDist < bestDist) {
          bestDist = totalDist;
          bestPath = [...path, 0];
        }
        return;
      }

      for (let i = 0; i < numAll; i++) {
        if (!(mask & (1 << i))) {
          solveBB(i, mask | (1 << i), dist + distMatrix[curr][i], [...path, i]);
        }
      }
    };

    if (numAll <= 12) {
      solveBB(0, 1, 0, [0]);
      tspDist = bestDist;
      tspPath = bestPath;
    } else {
      return solveScheduling(nodes, headPos, 'nn');
    }
  }

  const endTime = performance.now();
  const computeTime = parseFloat((endTime - startTime).toFixed(4));
  const rawImprovement = Math.round((1 - tspDist / fcfsDist) * 100);

  return {
    fcfsPath,
    tspPath,
    fcfsDistance: Math.round(fcfsDist),
    tspDistance: Math.round(tspDist),
    improvement: Math.max(0, rawImprovement), // Remove negative improvement
    method,
    computeTime
  };
}

export function generateRequests(count: number): RequestNode[] {
  return Array.from({ length: count }, (_, i) => {
    // Generate polar coordinates for random points on a platter
    // radius between 0.2 and 0.9 (avoid center bearing)
    const r = 0.2 + Math.random() * 0.7;
    const theta = Math.random() * Math.PI * 2;
    return {
      id: i + 1,
      label: `Req ${i + 1}`,
      x: 0.5 + Math.cos(theta) * r * 0.45,
      y: 0.5 + Math.sin(theta) * r * 0.45,
      radius: r,
      angle: theta
    };
  });
}
