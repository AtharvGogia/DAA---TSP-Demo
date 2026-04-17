import React from 'react';
import { motion } from 'motion/react';
import { OptimizationResult } from '../types';
import { Cpu, Zap, Activity } from 'lucide-react';

interface StatsPanelProps {
  result: OptimizationResult | null;
}

export const StatsPanel: React.FC<StatsPanelProps> = ({ result }) => {
  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="text-[10px] text-text-dim font-mono uppercase tracking-[2px] mb-2">Stats</div>
      
      <div className="bg-white/[0.08] sleek-border p-4 rounded-lg space-y-1">
        <div className="text-[11px] text-text-dim uppercase">Algorithm</div>
        <div className="text-sm font-mono text-text-main uppercase">
          {result ? 'Optimized (TSP)' : 'None'}
        </div>
      </div>

      <div className="bg-white/[0.08] sleek-border p-4 rounded-lg space-y-1">
        <div className="text-[11px] text-text-dim uppercase">Distance</div>
        <div className="text-sm font-mono text-text-main uppercase">
          {result ? `${result.tspDistance.toLocaleString()} Sectors` : '0 Sectors'}
        </div>
      </div>

      <div className="bg-white/[0.08] sleek-border p-4 rounded-lg space-y-1">
        <div className="text-[11px] text-text-dim uppercase">Latency</div>
        <div className="text-sm font-mono text-text-main uppercase">
          {result ? '2.4 ms' : '0 ms'}
        </div>
      </div>

      <div className="bg-white/[0.08] sleek-border p-4 rounded-lg space-y-1">
        <div className="text-[11px] text-text-dim uppercase">Compute Time</div>
        <div className="text-sm font-mono text-text-main uppercase">
          {result ? `${result.computeTime} ms` : '0 ms'}
        </div>
      </div>

      <div className="bg-white/[0.08] sleek-border p-4 rounded-lg space-y-1">
        <div className="text-[11px] text-text-dim uppercase">Improvement</div>
        <div className="text-2xl font-mono text-text-main">
          {result ? `${result.improvement}%` : '0.0%'}
        </div>
        <div className="text-[9px] text-text-dim uppercase font-bold tracking-tight">Better than default</div>
      </div>
    </div>
  );
};

interface ControlPanelProps {
  onGenerate: () => void;
  onSolve: () => void;
  isLoading: boolean;
  hasNodes: boolean;
  method: string;
  setMethod: (m: any) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ 
  onGenerate, 
  onSolve, 
  isLoading, 
  hasNodes,
  method,
  setMethod
}) => {
  const algorithms = [
    { id: 'brute', label: 'Brute Force' },
    { id: 'dp', label: 'Dynamic Programming' },
    { id: 'bb', label: 'Branch and Bound' },
    { id: 'nn', label: 'Nearest Neighbour' }
  ];

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="text-[10px] text-text-dim font-mono uppercase tracking-[2px] mb-2">Algorithm</div>
      
      <div className="grid grid-cols-1 gap-2">
        {algorithms.map((algo) => (
          <button
            key={algo.id}
            onClick={() => setMethod(algo.id)}
            className={`px-3 py-2 rounded text-[10px] border transition-all text-left uppercase tracking-wider font-mono ${
              method === algo.id 
                ? 'bg-white/10 border-white/30 text-text-main font-bold' 
                : 'bg-transparent border-white/5 text-text-dim hover:bg-white/5'
            }`}
          >
            {algo.label}
          </button>
        ))}
      </div>

      <div className="h-px bg-white/5 my-4" />
      
      <div className="text-[10px] text-text-dim font-mono uppercase tracking-[2px] mb-2">Controls</div>
      
      <button
        onClick={onGenerate}
        className="w-full px-5 py-3 rounded border border-white/10 text-text-main text-[12px] font-semibold uppercase tracking-wider hover:bg-white/5 transition-colors active:scale-95"
      >
        Random Requests
      </button>

      <button
        onClick={onSolve}
        disabled={!hasNodes || isLoading}
        className={`w-full px-8 py-3 rounded border border-white/20 bg-white/5 text-text-main text-[12px] font-semibold uppercase tracking-wider transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/10`}
      >
        {isLoading ? 'Solving...' : 'Solve'}
      </button>

      <button
        className="w-full px-5 py-3 rounded border border-white/10 text-text-main text-[12px] font-semibold uppercase tracking-wider hover:bg-white/5 transition-colors active:scale-95"
      >
        Export
      </button>
    </div>
  );
};
