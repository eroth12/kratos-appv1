"use client";

import { Edit2, Trash2 } from "lucide-react";
import { Workout } from "@/lib/workoutApi";
import { format } from "date-fns";
import { getUserData } from "@/lib/userStorage";

interface WorkoutCardProps {
  workout: Workout;
  onEdit: (workout: Workout) => void;
  onDelete: (id: string) => void;
}

export default function WorkoutCard({ workout, onEdit, onDelete }: WorkoutCardProps) {
  const userData = getUserData();
  const weightUnit = userData.units === "metric" ? "kg" : "lbs";

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this workout?")) {
      onDelete(workout.id);
    }
  };

  return (
    <div className="rounded-xl bg-zinc-900/80 border border-zinc-800 p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-lg font-semibold">
            {workout.name || format(new Date(workout.date), "MMM d, yyyy")}
          </h3>
          {workout.name && (
            <p className="text-sm text-zinc-400">
              {format(new Date(workout.date), "MMM d, yyyy")}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(workout)}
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

      {/* Exercises List */}
      <div className="space-y-2">
        {workout.exercises && workout.exercises.length > 0 ? (
          workout.exercises.map((exercise, index) => (
            <div key={index} className="flex items-center justify-between py-2 border-b border-zinc-800 last:border-0">
              <div className="flex-1">
                <p className="text-sm font-medium text-white">{exercise.name}</p>
              </div>
              <div className="text-sm text-zinc-400">
                {exercise.sets} × {exercise.reps} @ {exercise.weight}{weightUnit}
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-zinc-400">No exercises recorded</p>
        )}
      </div>

      {workout.notes && (
        <div className="mt-3 pt-3 border-t border-zinc-800">
          <p className="text-sm text-zinc-300">{workout.notes}</p>
        </div>
      )}
    </div>
  );
}
