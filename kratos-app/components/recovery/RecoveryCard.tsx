"use client";

import { Edit2, Trash2 } from "lucide-react";
import { RecoveryLog, FoodItem } from "@/lib/recoveryApi";
import { format } from "date-fns";

interface RecoveryCardProps {
  log: RecoveryLog;
  onEdit: (log: RecoveryLog) => void;
  onDelete: (id: string) => void;
}

export default function RecoveryCard({ log, onEdit, onDelete }: RecoveryCardProps) {
  const hasFood = log.breakfast || log.lunch || log.dinner || log.snacks;
  const hasSleep = log.sleep_hours !== undefined || log.sleep_quality || log.energy_level !== undefined || log.soreness_level !== undefined;

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this log?")) {
      onDelete(log.id);
    }
  };

  const getStatusTag = () => {
    if (log.sleep_quality) {
      return `Sleep: ${log.sleep_quality}`;
    }
    if (log.energy_level !== undefined) {
      if (log.energy_level >= 7) return "Energy: High";
      if (log.energy_level >= 4) return "Energy: Medium";
      return "Energy: Low";
    }
    return null;
  };

  return (
    <div className="rounded-xl bg-zinc-900/80 border border-zinc-800 p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold">
          {format(new Date(log.date), "MMM d, yyyy")}
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(log)}
            className="text-zinc-400 hover:text-red-600"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleDelete}
            className="text-zinc-400 hover:text-red-600"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {hasSleep && (
        <div className="space-y-2 mb-3">
          {log.sleep_hours !== undefined && (
            <p className="text-sm text-zinc-300">
              Sleep: <span className="text-white">{log.sleep_hours} hours</span>
            </p>
          )}
          {log.energy_level !== undefined && (
            <p className="text-sm text-zinc-300">
              Energy: <span className="text-white">{log.energy_level}/10</span>
            </p>
          )}
          {log.soreness_level !== undefined && (
            <p className="text-sm text-zinc-300">
              Soreness: <span className="text-white">{log.soreness_level}/10</span>
            </p>
          )}
        </div>
      )}

      {hasFood && (
        <div className="space-y-2 mb-3">
          {log.breakfast && (
            <div>
              <p className="text-sm font-medium text-zinc-300 mb-1">Breakfast:</p>
              {Array.isArray(log.breakfast) ? (
                <div className="space-y-1">
                  {log.breakfast.map((item: FoodItem, idx: number) => (
                    <p key={idx} className="text-sm text-white pl-2">
                      • {item.name} - {item.amount} {item.unit}
                    </p>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-white pl-2">{log.breakfast}</p>
              )}
            </div>
          )}
          {log.lunch && (
            <div>
              <p className="text-sm font-medium text-zinc-300 mb-1">Lunch:</p>
              {Array.isArray(log.lunch) ? (
                <div className="space-y-1">
                  {log.lunch.map((item: FoodItem, idx: number) => (
                    <p key={idx} className="text-sm text-white pl-2">
                      • {item.name} - {item.amount} {item.unit}
                    </p>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-white pl-2">{log.lunch}</p>
              )}
            </div>
          )}
          {log.dinner && (
            <div>
              <p className="text-sm font-medium text-zinc-300 mb-1">Dinner:</p>
              {Array.isArray(log.dinner) ? (
                <div className="space-y-1">
                  {log.dinner.map((item: FoodItem, idx: number) => (
                    <p key={idx} className="text-sm text-white pl-2">
                      • {item.name} - {item.amount} {item.unit}
                    </p>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-white pl-2">{log.dinner}</p>
              )}
            </div>
          )}
          {log.snacks && (
            <div>
              <p className="text-sm font-medium text-zinc-300 mb-1">Snacks:</p>
              {Array.isArray(log.snacks) ? (
                <div className="space-y-1">
                  {log.snacks.map((item: FoodItem, idx: number) => (
                    <p key={idx} className="text-sm text-white pl-2">
                      • {item.name} - {item.amount} {item.unit}
                    </p>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-white pl-2">{log.snacks}</p>
              )}
            </div>
          )}
        </div>
      )}

      {getStatusTag() && (
        <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-red-600/20 text-red-400 border border-red-600/30">
          {getStatusTag()}
        </span>
      )}
    </div>
  );
}

