# Seek: HDD Optimizer

A high-performance disk seek scheduling visualizer and optimizer. This tool demonstrates various algorithms for solving the Traveling Salesperson Problem (TSP) in the context of HDD head movement, helping visualize the trade-offs between different scheduling heuristics.

## Features

- **Interactive HDD Platter**: Visualize disk sectors and head movement in real-time.
- **Multiple Algorithms**:
  - **Brute Force**: Exhaustive search for the absolute shortest path (optimal for small queues).
  - **Dynamic Programming (Held-Karp)**: Efficient optimal solver for medium-sized queues.
  - **Branch and Bound**: Pruned search tree for faster optimal results.
  - **Nearest Neighbour**: High-speed greedy heuristic for instant local optimization.
- **Comparative Analysis**: Compare optimized paths against the default First-Come-First-Served (FCFS) order.
- **Live Metrics**: Track sector distance, latency, improvement percentages, and exact compute times.
- **Collapsible Logs**: Detailed system activity and traversal data.

## Getting Started

1. **Randomize Requests**: Click "Random Requests" to populate the HDD queue.
2. **Select Algorithm**: Choose a solver method from the right-hand panel.
3. **Solve**: Execute the optimizer to find the most efficient seek path.
4. **Analyze**: Use the visualization and metrics to compare performance gains.

## Authors

- **Atharv Gogia** - RA2411003010944
- **Vedant Panchal** - RA2411003010934
- **Alveera Singh Sood** - RA2411003010927

## Technical Details

- **Frontend**: React 19, TypeScript, Tailwind CSS
- **Animations**: Motion (framer-motion)
- **Algorithms**: Custom TSP implementations optimized for seek scheduling.
