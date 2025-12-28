"use client";

import { Activity } from "lucide-react";
import { Machine } from "@/lib/workoutApi";

interface MachineCardProps {
  machine: Machine;
}

export default function MachineCard({ machine }: MachineCardProps) {
  return (
    <div className="rounded-xl bg-zinc-900/80 border border-zinc-800 p-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-red-600/20 flex items-center justify-center">
          <Activity className="w-5 h-5 text-red-500" />
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-white">{machine.name}</h3>
          {machine.type && (
            <p className="text-xs text-zinc-400">{machine.type}</p>
          )}
          {machine.status && (
            <span className={`inline-block mt-1 px-2 py-0.5 rounded text-xs ${
              machine.status === "connected" 
                ? "bg-green-600/20 text-green-400" 
                : "bg-zinc-700 text-zinc-400"
            }`}>
              {machine.status}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

