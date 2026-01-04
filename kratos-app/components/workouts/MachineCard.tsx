"use client";

import { useState } from "react";
import { Edit2, X, Plus, Trash2 } from "lucide-react";
import { Machine, MachineSet, updateMachine } from "@/lib/workoutApi";
import { format, formatDistanceToNow } from "date-fns";
import { getUserData } from "@/lib/userStorage";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface MachineCardProps {
  machine: Machine;
}

export default function MachineCard({ machine }: MachineCardProps) {
  const queryClient = useQueryClient();
  const userData = getUserData();
  const weightUnit = userData.units === "metric" ? "kg" : "lbs";
  const [isEditing, setIsEditing] = useState(false);
  const [editedMachine, setEditedMachine] = useState<Machine>(machine);
  const [editedTimestamp, setEditedTimestamp] = useState(
    machine.lastConnectedTime ? new Date(machine.lastConnectedTime).toISOString().slice(0, 16) : ""
  );

  const updateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Machine> }) =>
      updateMachine(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["machines"] });
      setIsEditing(false);
    },
  });

  const formatLastConnected = () => {
    if (!machine.lastConnectedTime) return null;
    const date = new Date(machine.lastConnectedTime);
    return formatDistanceToNow(date, { addSuffix: true });
  };

  const formatTimestamp = () => {
    if (!machine.lastConnectedTime) return null;
    const date = new Date(machine.lastConnectedTime);
    return format(date, "MMM d, h:mm a");
  };

  const isConnected = () => {
    if (!machine.lastConnectedTime) return false;
    const connectedTime = new Date(machine.lastConnectedTime);
    const now = new Date();
    const diffMinutes = (now.getTime() - connectedTime.getTime()) / (1000 * 60);
    // Connected if within the last 10 minutes (0-10 minutes ago)
    return diffMinutes >= 0 && diffMinutes <= 5;
  };

  const handleSetChange = (index: number, field: keyof MachineSet, value: number) => {
    const updatedSets = [...(editedMachine.sets || [])];
    updatedSets[index] = {
      ...updatedSets[index],
      [field]: value,
    };
    setEditedMachine({ ...editedMachine, sets: updatedSets });
  };

  const addSet = () => {
    const updatedSets = [...(editedMachine.sets || []), { weight: 0, reps: 0 }];
    setEditedMachine({ ...editedMachine, sets: updatedSets });
  };

  const removeSet = (index: number) => {
    const updatedSets = editedMachine.sets?.filter((_, i) => i !== index) || [];
    setEditedMachine({ ...editedMachine, sets: updatedSets });
  };

  const handleSave = () => {
    const timestamp = editedTimestamp ? new Date(editedTimestamp).toISOString() : new Date().toISOString();
    updateMutation.mutate({
      id: machine.id,
      updates: {
        ...editedMachine,
        lastConnectedTime: timestamp,
      },
    });
  };

  const handleCancel = () => {
    setEditedMachine(machine);
    setEditedTimestamp(machine.lastConnectedTime ? new Date(machine.lastConnectedTime).toISOString().slice(0, 16) : "");
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="rounded-xl bg-zinc-900/80 border border-zinc-800 p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-white">{machine.name}</h3>
          <button
            onClick={handleCancel}
            className="text-zinc-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Timestamp Editor */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Timestamp</label>
            <input
              type="datetime-local"
              value={editedTimestamp}
              onChange={(e) => setEditedTimestamp(e.target.value)}
              className="w-full h-10 rounded-lg border border-zinc-700 bg-zinc-800 px-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
            />
          </div>

          {/* Sets Editor */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs text-zinc-400">Sets</label>
              <button
                type="button"
                onClick={addSet}
                className="flex items-center gap-1 text-xs text-red-600 hover:text-red-700"
              >
                <Plus className="w-3 h-3" />
                Add Set
              </button>
            </div>

            <div className="space-y-2">
              {(editedMachine.sets || []).map((set, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="text-xs text-zinc-400 w-12">Set #{index + 1}</span>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={set.weight || ""}
                    onChange={(e) => handleSetChange(index, "weight", parseFloat(e.target.value) || 0)}
                    className="flex-1 h-8 rounded-lg border border-zinc-700 bg-zinc-800 px-2 text-white text-xs focus:outline-none focus:ring-2 focus:ring-red-600"
                    placeholder={`Weight (${weightUnit})`}
                  />
                  <span className="text-xs text-zinc-400">×</span>
                  <input
                    type="number"
                    min="0"
                    value={set.reps || ""}
                    onChange={(e) => handleSetChange(index, "reps", parseInt(e.target.value) || 0)}
                    className="w-16 h-8 rounded-lg border border-zinc-700 bg-zinc-800 px-2 text-white text-xs focus:outline-none focus:ring-2 focus:ring-red-600"
                    placeholder="Reps"
                  />
                  {editedMachine.sets && editedMachine.sets.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSet(index)}
                      className="text-zinc-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Duration */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Duration (minutes)</label>
            <input
              type="number"
              min="0"
              value={editedMachine.duration || ""}
              onChange={(e) => setEditedMachine({ ...editedMachine, duration: parseInt(e.target.value) || 0 })}
              className="w-full h-10 rounded-lg border border-zinc-700 bg-zinc-800 px-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
            />
          </div>

          {/* Save Button */}
          <button
            onClick={handleSave}
            className="w-full h-10 rounded-lg bg-red-600 text-white hover:bg-red-700 text-sm font-medium"
          >
            Save
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="rounded-xl bg-zinc-900 border-4 border-red-700 p-4 cursor-pointer hover:bg-zinc-900 transition"

    >
      <div className="flex-1 min-w-0">
        {/* Name and Type */}
        <div className="mb-2">
          <div className="relative flex items-center mb-1">
            <h3 className="absolute left-1/2 -translate-x-1/2 text-base font-semibold text-white leading-tight text-center whitespace-nowrap">
              {machine.name}
            </h3>

            <div className="ml-auto">
              <Edit2 className="w-3 h-4 text-white/70" />
            </div>
          </div>

          {machine.type && (
            <p className="text-sm text-white/70">{machine.type}</p>
          )}
        </div>

        {/* Status - Fixed position */}
        <div className="mb-3">
          <span className={`inline-block px-2 py-0.5 rounded text-sm ${isConnected()
            ? "bg-green-500/30 text-green-100"
            : "bg-white/20 text-white/80"
            }`}>
            {isConnected() ? "Connected" : "Last Connected"}
          </span>
        </div>

        {/* Timestamp and Duration - Centered */}
        {machine.lastConnectedTime && (
          <div className="mb-3 space-y-1 text-center">
            <div className="text-sm text-white/70">
              Last synced: {formatLastConnected()}
            </div>
            <div className="text-sm text-white/60">
              {formatTimestamp()}
            </div>
            {machine.duration && (
              <div className="text-sm text-white/80 font-medium">
                Duration: {machine.duration} min
              </div>
            )}
          </div>
        )}

        {/* Sets Display - Left aligned */}
        {machine.sets && machine.sets.length > 0 && (
          <div className="pt-3 border-t border-white/20 space-y-1.5">





            {machine.sets.map((set, index) => (
              <div key={index} className="text-sm text-white whitespace-nowrap tabular-nums text-left">
                Set #{index + 1}: {set.weight}{weightUnit} × {set.reps} reps
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
