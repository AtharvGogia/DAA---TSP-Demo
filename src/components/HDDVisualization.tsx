/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RequestNode, OptimizationResult } from '../types';

interface HDDVisualizationProps {
  nodes: RequestNode[];
  onAddNode: (x: number, y: number) => void;
  result: OptimizationResult | null;
  showPaths: { fcfs: boolean; tsp: boolean };
}

export const HDDVisualization: React.FC<HDDVisualizationProps> = ({ 
  nodes, 
  onAddNode,
  result, 
  showPaths,
}) => {
  const allNodes = useMemo(() => [
    { id: 0, label: 'HEAD', x: 0.5, y: 0.5, radius: 0, angle: 0 },
    ...nodes
  ], [nodes]);

  const renderPathSegments = (indices: number[], color: string, isOptimized: boolean = false) => {
    return indices.slice(0, -1).map((startIdx, i) => {
      const endIdx = indices[i + 1];
      const startNode = allNodes[startIdx];
      const endNode = allNodes[endIdx];
      
      // Calculate midpoint for the number label
      const midX = (startNode.x + endNode.x) / 2 * 600;
      const midY = (startNode.y + endNode.y) / 2 * 600;

      return (
        <g key={`${startIdx}-${endIdx}-${i}`}>
          <motion.line
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ 
              pathLength: 1, 
              opacity: isOptimized ? 0.8 : 0.3 
            }}
            exit={{ opacity: 0 }}
            x1={startNode.x * 600}
            y1={startNode.y * 600}
            x2={endNode.x * 600}
            y2={endNode.y * 600}
            stroke={color}
            strokeWidth={isOptimized ? 2 : 1.5}
            strokeDasharray={isOptimized ? "none" : "4 4"}
            strokeLinecap="round"
            transition={{ duration: 0.3, delay: i * 0.03 }}
          />
          {isOptimized && (
            <>
              <motion.circle
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                cx={midX}
                cy={midY}
                r="8"
                fill="#09090b"
                stroke={color}
                strokeWidth="1"
                transition={{ delay: i * 0.03 + 0.1 }}
              />
              <motion.text
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                x={midX}
                y={midY + 3}
                textAnchor="middle"
                fontSize="8"
                fill={color}
                className="font-mono font-bold pointer-events-none"
                transition={{ delay: i * 0.03 + 0.1 }}
              >
                {i + 1}
              </motion.text>
            </>
          )}
        </g>
      );
    });
  };

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    
    const dx = x - 0.5;
    const dy = y - 0.5;
    const r = Math.sqrt(dx * dx + dy * dy);
    if (r < 0.46) {
      onAddNode(x, y);
    }
  };

  return (
    <div className="relative w-full aspect-square max-w-[560px] mx-auto group">
      <div className="absolute inset-0 bg-white/5 rounded-full blur-3xl opacity-10" />
      
      <svg
        viewBox="0 0 600 600"
        className="w-full h-full relative z-10 cursor-crosshair"
        onClick={handleSvgClick}
        style={{ filter: 'drop-shadow(0 0 20px rgba(255, 255, 255, 0.05))' }}
      >
        <g transform="translate(60, 60) scale(0.8)">
          <circle cx="300" cy="300" r="295" fill="none" stroke="#27272a" strokeWidth="2" />
          
          <motion.g
            style={{ originX: '300px', originY: '300px' }}
          >
            <circle
              cx="300"
              cy="300"
              r="280"
              fill="#09090b"
              stroke="#27272a"
              strokeWidth="2"
            />
            
            {[...Array(6)].map((_, i) => (
              <circle
                key={i}
                cx="300"
                cy="300"
                r={60 + i * 40}
                fill="none"
                stroke="rgba(255,255,255,0.02)"
                strokeWidth="1"
              />
            ))}

            <AnimatePresence>
              {showPaths.fcfs && result && renderPathSegments(result.fcfsPath, "#ef4444", false)}
              {showPaths.tsp && result && renderPathSegments(result.tspPath, "#f4f4f5", true)}
            </AnimatePresence>

            {nodes.map((node, i) => (
              <motion.g
                key={node.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.05 }}
              >
                <rect
                  x={node.x * 600 - 4}
                  y={node.y * 600 - 8}
                  width="8"
                  height="16"
                  rx="1"
                  fill={result ? '#f4f4f5' : '#3f3f46'}
                />
                <text
                  x={node.x * 600}
                  y={node.y * 600 + 20}
                  textAnchor="middle"
                  fill="rgba(255,255,255,0.3)"
                  fontSize="8"
                  className="font-mono pointer-events-none"
                >
                  {node.id}
                </text>
              </motion.g>
            ))}
          </motion.g>

          <circle cx="300" cy="300" r="20" fill="#18181b" stroke="#27272a" strokeWidth="2" />
          <circle cx="300" cy="300" r="8" fill="#27272a" />
        </g>
      </svg>
    </div>
  );
};
