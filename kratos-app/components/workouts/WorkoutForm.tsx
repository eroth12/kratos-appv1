"use client";

import { useState, useEffect } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import { Workout, Exercise } from "@/lib/workoutApi";
import { getUserData } from "@/lib/userStorage";

interface WorkoutFormProps {
  workout?: Workout | null;
  onSubmit: (data: Omit<Workout, "id">) => void;
  onCancel: () => void;
}

export default function WorkoutForm({ workout, onSubmit, onCancel }: WorkoutFormProps) {
  const userData = getUserData();
  const weightUnit = userData.units === "metric" ? "kg" : "lbs";

  const [formData, setFormData] = useState({
    date: workout?.date || new Date().toISOString().split("T")[0],
    name: workout?.name || "",
    notes: workout?.notes || "",
    machineId: workout?.machineId || "",
  });

  const [exercises, setExercises] = useState<Exercise[]>(
    workout?.exercises || [{ name: "", sets: 0, reps: 0, weight: 0 }]
  );

  useEffect(() => {
    if (workout) {
      setFormData({
        date: workout.date,
        name: workout.name || "",
        notes: workout.notes || "",
        machineId: workout.machineId || "",
      });
      setExercises(workout.exercises.length > 0 ? workout.exercises : [{ name: "", sets: 0, reps: 0, weight: 0 }]);
    }
  }, [workout]);

  const handleExerciseChange = (index: number, field: keyof Exercise, value: string | number) => {
    const updatedExercises = [...exercises];
    updatedExercises[index] = {
      ...updatedExercises[index],
      [field]: value,
    };
    setExercises(updatedExercises);
  };

  const addExercise = () => {
    setExercises([...exercises, { name: "", sets: 0, reps: 0, weight: 0 }]);
  };

  const removeExercise = (index: number) => {
    if (exercises.length > 1) {
      setExercises(exercises.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Filter out empty exercises
    const validExercises = exercises.filter(
      (ex) => ex.name.trim() !== "" && ex.sets > 0 && ex.reps > 0 && ex.weight > 0
    );

    if (validExercises.length === 0) {
      alert("Please add at least one exercise with name, sets, reps, and weight.");
      return;
    }
    
    onSubmit({
      date: formData.date,
      exercises: validExercises,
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
            placeholder="e.g., Upper Body, Push Day"
          />
        </div>

        {/* Exercises Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium">Exercises</label>
            <button
              type="button"
              onClick={addExercise}
              className="flex items-center gap-1 text-sm text-red-600 hover:text-red-700"
            >
              <Plus className="w-4 h-4" />
              Add Exercise
            </button>
          </div>

          {exercises.map((exercise, index) => (
            <div key={index} className="rounded-lg border border-zinc-700 bg-zinc-800/50 p-3 space-y-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-zinc-400 font-medium">Exercise {index + 1}</span>
                {exercises.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeExercise(index)}
                    className="text-zinc-400 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Exercise Name</label>
                <input
                  type="text"
                  value={exercise.name}
                  onChange={(e) => handleExerciseChange(index, "name", e.target.value)}
                  className="w-full h-10 rounded-lg border border-zinc-700 bg-zinc-800 px-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
                  placeholder="e.g., Bench Press, Squat"
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Sets</label>
                  <input
                    type="number"
                    min="1"
                    value={exercise.sets || ""}
                    onChange={(e) => handleExerciseChange(index, "sets", parseInt(e.target.value) || 0)}
                    className="w-full h-10 rounded-lg border border-zinc-700 bg-zinc-800 px-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
                    placeholder="3"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Reps</label>
                  <input
                    type="number"
                    min="1"
                    value={exercise.reps || ""}
                    onChange={(e) => handleExerciseChange(index, "reps", parseInt(e.target.value) || 0)}
                    className="w-full h-10 rounded-lg border border-zinc-700 bg-zinc-800 px-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
                    placeholder="10"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Weight ({weightUnit})</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={exercise.weight || ""}
                    onChange={(e) => handleExerciseChange(index, "weight", parseFloat(e.target.value) || 0)}
                    className="w-full h-10 rounded-lg border border-zinc-700 bg-zinc-800 px-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
                    placeholder="0"
                    required
                  />
                </div>
              </div>
            </div>
          ))}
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
