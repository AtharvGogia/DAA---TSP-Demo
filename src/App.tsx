/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RequestNode, OptimizationResult } from './types';
import { solveScheduling, generateRequests } from './lib/algorithms';
import { HDDVisualization } from './components/HDDVisualization';
import { StatsPanel, ControlPanel } from './components/Panels';
import { SolverMethod } from './lib/algorithms';

export default function App() {
  const [nodes, setNodes] = useState<RequestNode[]>([]);
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPaths, setShowPaths] = useState({ fcfs: false, tsp: false });
  const [logs, setLogs] = useState<string[]>(["SYSTEM READY", "WAITING FOR INPUT..."]);
  const [logOpen, setLogOpen] = useState(true);
  const [method, setMethod] = useState<SolverMethod>('dp');

  const addLog = useCallback((msg: string) => {
    setLogs(prev => [...prev.slice(-19), `[${new Date().toLocaleTimeString()}] ${msg}`]);
  }, []);

  const handleGenerate = useCallback(() => {
    const newNodes = generateRequests(10);
    setNodes(newNodes);
    setResult(null);
    setShowPaths({ fcfs: false, tsp: false });
    addLog("Created 10 random requests");
  }, [addLog]);

  const handleAddNode = useCallback((x: number, y: number) => {
    const dx = x - 0.5;
    const dy = y - 0.5;
    const r = Math.sqrt(dx * dx + dy * dy);
    
    const newNode: RequestNode = {
      id: nodes.length + 1,
      label: `Req ${nodes.length + 1}`,
      x,
      y,
      radius: r,
      angle: Math.atan2(dy, dx)
    };
    
    setNodes(prev => [...prev, newNode]);
    setResult(null);
    setShowPaths({ fcfs: false, tsp: false });
    addLog(`Manually added request at x:${Math.round(x*100)}, y:${Math.round(y*100)}`);
  }, [nodes, addLog]);

  const handleSolve = useCallback(() => {
    if (nodes.length === 0) return;
    setLoading(true);
    addLog(`Solving using ${method.toUpperCase()}...`);
    
    setTimeout(() => {
      const solved = solveScheduling(nodes, { x: 0.5, y: 0.5 }, method);
      setResult(solved);
      setLoading(false);
      setShowPaths({ fcfs: true, tsp: true });
      addLog(`Done in ${solved.computeTime}ms. ${solved.improvement}% better.`);
      
      const allNodes = [{ id: 0, x: 0.5, y: 0.5 }, ...nodes];
      addLog(`--- ${method.toUpperCase()} Order ---`);
      solved.tspPath.forEach((nodeIdx, order) => {
        const node = allNodes[nodeIdx];
        if (!node) return;
        const x = Math.round(node.x * 1000);
        const y = Math.round(node.y * 1000);
        addLog(`Step ${order}: Node ${nodeIdx} [${x}, ${y}]`);
      });
      addLog("-----------------------");
    }, 800);
  }, [nodes, addLog, method]);

  return (
    <div 
      className="h-screen w-full bg-terminal-bg grid grid-rows-[60px_1fr_60px] grid-cols-[auto_1fr_300px] overflow-hidden"
      style={{
        backgroundImage: `
          linear-gradient(rgba(255, 255, 255, 0.01) 1px, transparent 1px), 
          linear-gradient(90deg, rgba(255, 255, 255, 0.01) 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px, 40px 40px'
      }}
    >
      {/* Header */}
      <header className="col-span-3 flex items-center justify-between px-6 border-b border-white/5 bg-surface/80 backdrop-blur-md z-30">
        <div className="text-[12px] font-mono font-bold text-text-main tracking-[2px] uppercase">
          Seek
        </div>
        <div className="flex items-center gap-2">
          <div className="px-2.5 py-1 rounded border border-white/10 text-[10px] text-text-dim uppercase font-bold tracking-wider">
            {result ? 'Solved' : 'Waiting'}
          </div>
        </div>
      </header>

      {/* Sidebar Left: Logs */}
      <aside 
        className={`border-r border-white/5 bg-surface/40 backdrop-blur-sm transition-all duration-300 ${logOpen ? 'w-[300px]' : 'w-12'} flex flex-col overflow-hidden z-20 relative`}
      >
        <div 
          className="h-10 border-b border-white/5 flex items-center justify-between px-4 shrink-0 cursor-pointer hover:bg-white/5 transition-colors"
          onClick={() => setLogOpen(!logOpen)}
        >
          {logOpen && <span className="text-[10px] text-text-dim font-mono uppercase tracking-[2px]">Core Logs</span>}
          <div className="text-[10px] text-text-dim opacity-60 ml-auto">
            {logOpen ? '«' : '»'}
          </div>
        </div>
        
        {logOpen && (
          <div className="flex-1 p-4 font-mono text-[10px] text-text-dim space-y-1 overflow-y-auto selection:bg-white/10 custom-scrollbar">
            {logs.map((log, i) => (
              <div key={i} className={i === logs.length - 1 ? "text-text-main" : ""}>{log}</div>
            ))}
          </div>
        )}

        {!logOpen && (
          <div className="flex-1 flex flex-col items-center py-6 gap-8">
            <div className="[writing-mode:vertical-lr] rotate-180 text-[10px] text-text-dim/40 font-mono uppercase tracking-[4px]">Logs</div>
          </div>
        )}
      </aside>

      {/* Main View: Visualization */}
      <main className="relative flex flex-col z-10 select-none">
        <div className="flex-1 relative flex items-center justify-center p-8 overflow-hidden">
          <div className="absolute top-8 left-8 p-4 bg-black/60 border border-white/10 rounded-lg space-y-3 z-20 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="w-5 border-[#ef4444] opacity-50" style={{ borderBottomWidth: 1.5, borderStyle: 'dashed' }} />
              <span className="text-[11px] text-red-400 font-medium uppercase tracking-wider opacity-80">Default</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-5 h-[2px] bg-text-main" />
              <span className="text-[11px] text-text-main font-medium uppercase tracking-wider">Optimized</span>
            </div>
          </div>

          <HDDVisualization 
            nodes={nodes} 
            onAddNode={handleAddNode}
            result={result} 
            showPaths={showPaths} 
            animatingPath={null}
            animatingIndex={0}
          />
        </div>
      </main>

      {/* Sidebar Right: Stats & Controls */}
      <aside className="border-l border-white/5 p-6 bg-surface overflow-y-auto z-20 flex flex-col gap-6">
        <StatsPanel result={result} />
        <div className="pt-6 border-t border-white/5">
          <ControlPanel 
            onGenerate={handleGenerate} 
            onSolve={handleSolve} 
            isLoading={loading} 
            hasNodes={nodes.length > 0} 
            method={method}
            setMethod={setMethod}
          />
        </div>
      </aside>

      {/* Footer */}
      <footer className="col-span-3 border-t border-white/5 bg-surface z-30 px-6 py-2 flex items-center justify-between">
        <div className="text-[10px] text-text-dim font-mono uppercase tracking-[2px]">System Ready</div>
        <div className="flex flex-col items-end gap-0.5 pointer-events-none">
          <div className="text-[9px] text-text-dim/60 font-mono uppercase tracking-widest">Made by</div>
          <div className="text-[9px] text-text-dim font-mono uppercase">RA2411003010944 - Atharv Gogia</div>
          <div className="text-[9px] text-text-dim font-mono uppercase">RA2411003010934 - Vedant Panchal</div>
          <div className="text-[9px] text-text-dim font-mono uppercase">RA2411003010927 - Alveera Singh Sood</div>
        </div>
      </footer>

      {/* Algorithms Overlay */}
      <AnimatePresence>
        {loading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md"
          >
            <div className="bg-surface border border-white/10 p-10 rounded shadow-2xl flex flex-col items-center gap-6">
              <div className="w-12 h-12 border border-white/20 border-t-text-main animate-spin" />
              <div className="text-text-main font-mono text-xs uppercase tracking-[4px]">Solving...</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
