"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Workout } from "@/lib/workoutApi";

interface WorkoutFormProps {
  workout?: Workout | null;
  onSubmit: (data: Omit<Workout, "id">) => void;
  onCancel: () => void;
}

export default function WorkoutForm({ workout, onSubmit, onCancel }: WorkoutFormProps) {
  const [formData, setFormData] = useState({
    date: workout?.date || new Date().toISOString().split("T")[0],
    duration: workout?.duration || "",
    calories: workout?.calories || "",
    name: workout?.name || "",
    notes: workout?.notes || "",
    machineId: workout?.machineId || "",
  });

  useEffect(() => {
    if (workout) {
      setFormData({
        date: workout.date,
        duration: workout.duration.toString(),
        calories: workout.calories.toString(),
        name: workout.name || "",
        notes: workout.notes || "",
        machineId: workout.machineId || "",
      });
    }
  }, [workout]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    onSubmit({
      date: formData.date,
      duration: Number(formData.duration),
      calories: Number(formData.calories),
      name: formData.name || undefined,
      notes: formData.notes || undefined,
      machineId: formData.machineId || undefined,
    });
  };

  return (
    <div className="mt-4 rounded-xl bg-zinc-900/80 border border-zinc-800 p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">
          {workout ? "Edit Workout" : "Add Workout"}
        </h3>
        <button
          onClick={onCancel}
          className="text-zinc-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Date</label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            className="w-full h-12 rounded-xl border border-zinc-700 bg-zinc-800 px-4 text-white focus:outline-none focus:ring-2 focus:ring-red-600"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Workout Name (optional)</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full h-12 rounded-xl border border-zinc-700 bg-zinc-800 px-4 text-white focus:outline-none focus:ring-2 focus:ring-red-600"
            placeholder="e.g., Upper Body, Cardio Session"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Duration (min)</label>
            <input
              type="number"
              min="0"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
              className="w-full h-12 rounded-xl border border-zinc-700 bg-zinc-800 px-4 text-white focus:outline-none focus:ring-2 focus:ring-red-600"
              placeholder="30"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Calories</label>
            <input
              type="number"
              min="0"
              value={formData.calories}
              onChange={(e) => setFormData({ ...formData, calories: e.target.value })}
              className="w-full h-12 rounded-xl border border-zinc-700 bg-zinc-800 px-4 text-white focus:outline-none focus:ring-2 focus:ring-red-600"
              placeholder="250"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Notes (optional)</label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-red-600"
            rows={3}
            placeholder="Add any notes about your workout..."
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 h-12 rounded-xl border border-zinc-700 bg-zinc-800 text-white hover:bg-zinc-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 h-12 rounded-xl bg-red-600 text-white hover:bg-red-700"
          >
            {workout ? "Update" : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}

