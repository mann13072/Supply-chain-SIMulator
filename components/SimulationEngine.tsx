import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, FastForward, AlertTriangle, TrendingUp, DollarSign, Package } from 'lucide-react';
import { SupplyNode, Route, SimulationState, KPI, NodeStatus } from '../types';
import { motion } from 'framer-motion';

interface SimulationEngineProps {
  nodes: SupplyNode[];
  routes: Route[];
  setNodes: React.Dispatch<React.SetStateAction<SupplyNode[]>>;
}

const SimulationEngine: React.FC<SimulationEngineProps> = ({ nodes, routes, setNodes }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [day, setDay] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const runSimulationStep = () => {
    setDay(prev => prev + 1);
    
    setNodes(currentNodes => {
      return currentNodes.map(node => {
        let newInventory = node.inventoryLevel;
        let newStatus = node.status;
        
        // Basic simulation logic
        if (node.type === 'RETAIL') {
          const demand = Math.floor(Math.random() * 10) + 5;
          newInventory = Math.max(0, newInventory - demand);
          if (newInventory < 20) {
            newStatus = NodeStatus.WARNING;
            setLogs(prev => [`Day ${day + 1}: Low inventory at ${node.name}`, ...prev.slice(0, 49)]);
          }
        } else if (node.type === 'FACTORY') {
          const production = Math.floor(Math.random() * 8) + 4;
          newInventory = Math.min(node.maxCapacity, newInventory + production);
        }

        // Capacity utilization
        const utilization = (newInventory / node.maxCapacity) * 100;

        return {
          ...node,
          inventoryLevel: newInventory,
          capacityUtilization: utilization,
          status: newStatus
        };
      });
    });
  };

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(runSimulationStep, 1000 / speed);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, speed, day]);

  const resetSimulation = () => {
    setIsPlaying(false);
    setDay(0);
    setLogs([]);
    // Reset nodes to initial state if needed, but for now just stop
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Simulation Engine</h2>
          <p className="text-white/40 text-sm mt-1">Time-based supply chain dynamics</p>
        </div>
        <div className="flex items-center gap-4 bg-white/5 p-2 rounded-2xl border border-white/10">
          <div className="px-4 py-2">
            <p className="text-[10px] text-white/40 uppercase tracking-widest">Simulation Day</p>
            <p className="text-xl font-mono text-white font-bold">{day}</p>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div className="flex gap-1 p-1">
            <button 
              onClick={resetSimulation}
              className="p-3 text-white/60 hover:text-white hover:bg-white/5 rounded-xl transition-all"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-3 bg-white text-black rounded-xl hover:scale-105 transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)]"
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-black" /> : <Play className="w-5 h-5 fill-black" />}
            </button>
            <button 
              onClick={() => setSpeed(prev => prev === 4 ? 1 : prev * 2)}
              className="p-3 text-white/60 hover:text-white hover:bg-white/5 rounded-xl transition-all flex items-center gap-1"
            >
              <FastForward className="w-5 h-5" />
              <span className="text-xs font-bold">{speed}x</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Real-time Metrics */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white/5 rounded-3xl border border-white/5 p-8 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-24 h-24 text-white" />
            </div>
            <p className="text-[10px] text-white/40 uppercase tracking-[0.2em] font-bold mb-2">Service Level</p>
            <h3 className="text-5xl font-bold text-white tracking-tighter mb-4">98.4<span className="text-white/20 text-2xl">%</span></h3>
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-medium">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Optimal Performance
            </div>
          </div>

          <div className="bg-white/5 rounded-3xl border border-white/5 p-8 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
              <DollarSign className="w-24 h-24 text-white" />
            </div>
            <p className="text-[10px] text-white/40 uppercase tracking-[0.2em] font-bold mb-2">Total Cost</p>
            <h3 className="text-5xl font-bold text-white tracking-tighter mb-4">12.4<span className="text-white/20 text-2xl">M</span></h3>
            <p className="text-white/40 text-xs">Projected Annual Spend</p>
          </div>

          <div className="bg-white/5 rounded-3xl border border-white/5 p-8 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
              <Package className="w-24 h-24 text-white" />
            </div>
            <p className="text-[10px] text-white/40 uppercase tracking-[0.2em] font-bold mb-2">Inventory Value</p>
            <h3 className="text-5xl font-bold text-white tracking-tighter mb-4">4.2<span className="text-white/20 text-2xl">M</span></h3>
            <p className="text-white/40 text-xs">Across all nodes</p>
          </div>

          <div className="bg-white/5 rounded-3xl border border-white/5 p-8 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
              <AlertTriangle className="w-24 h-24 text-white" />
            </div>
            <p className="text-[10px] text-white/40 uppercase tracking-[0.2em] font-bold mb-2">Risk Exposure</p>
            <h3 className="text-5xl font-bold text-white tracking-tighter mb-4">Low</h3>
            <p className="text-white/40 text-xs">0 Active Disruptions</p>
          </div>
        </div>

        {/* Event Logs */}
        <div className="bg-[#050505] rounded-3xl border border-white/5 p-8 flex flex-col h-[500px]">
          <h3 className="text-white font-semibold mb-6 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
            Live Event Stream
          </h3>
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
            {logs.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
                  <Play className="w-6 h-6 text-white/20" />
                </div>
                <p className="text-white/20 text-sm font-medium">Start simulation to see events</p>
              </div>
            ) : (
              logs.map((log, i) => (
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={i} 
                  className="p-4 bg-white/5 rounded-2xl border border-white/5 text-xs font-mono text-white/60 leading-relaxed"
                >
                  {log}
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimulationEngine;
