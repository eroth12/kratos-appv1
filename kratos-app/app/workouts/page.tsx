"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Dumbbell, Activity, Hash } from "lucide-react";
import { format } from "date-fns";

import {
  fetchWorkouts,
  fetchMachines,
  createWorkout,
  updateWorkout,
  deleteWorkout,
  Workout,
} from "@/lib/workoutApi";
import WorkoutForm from "@/components/workouts/WorkoutForm";
import WorkoutCard from "@/components/workouts/WorkoutCard";
import MachineCard from "@/components/workouts/MachineCard";

export default function WorkoutsPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingWorkout, setEditingWorkout] = useState<Workout | null>(null);

  // Fetch workouts
  const { data: workouts = [], isLoading: workoutsLoading } = useQuery({
    queryKey: ["workouts"],
    queryFn: fetchWorkouts,
  });

  // Fetch machines
  const { data: machines = [], isLoading: machinesLoading } = useQuery({
    queryKey: ["machines"],
    queryFn: fetchMachines,
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: createWorkout,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workouts"] });
      setShowForm(false);
      setEditingWorkout(null);
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Workout> }) =>
      updateWorkout(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workouts"] });
      setShowForm(false);
      setEditingWorkout(null);
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: deleteWorkout,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workouts"] });
    },
  });

  // Calculate summary stats
  const totalWorkouts = workouts.length;
  const totalSets = workouts.reduce((sum, workout) => {
    return sum + workout.exercises.reduce((exerciseSum, exercise) => exerciseSum + exercise.sets, 0);
  }, 0);
  const totalExercises = workouts.reduce((sum, workout) => {
    return sum + workout.exercises.length;
  }, 0);

  // Last synced timestamp
  const lastSynced = new Date();

  const handleAddClick = () => {
    setEditingWorkout(null);
    setShowForm(true);
  };

  const handleEdit = (workout: Workout) => {
    setEditingWorkout(workout);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  const handleFormSubmit = (data: Omit<Workout, "id">) => {
    if (editingWorkout) {
      updateMutation.mutate({ id: editingWorkout.id, updates: data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingWorkout(null);
  };

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center space-y-8 text-center">
      <div className="h-full w-full overflow-auto">
        <div className="mx-auto w-full max-w-md px-4 py-6 space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-1 mt-6 text-left w-full">
                Workouts
              </h1>

              <p className="text-zinc-400">Track your training sessions</p>
            </div>
            <button
              onClick={handleAddClick}
              className="mt-6 h-12 w-12 rounded-xl bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-700 hover:to-red-800 transition flex items-center justify-center shadow-lg"
            >
              <Plus className="w-6 h-6" />
            </button>
          </div>

          {/* Last Synced */}
          <p className="text-xs text-zinc-500 text-right">
            Last synced: {format(lastSynced, "MMM d, yyyy 'at' h:mm a")}
          </p>

          {/* Summary Cards */}
          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-xl bg-red-600/80 border border-red-700 p-4 shadow-lg flex flex-col items-center">
              <Dumbbell className="w-6 h-6 mb-2 text-zinc-200" />
              <p className="text-2xl font-bold text-white">{totalWorkouts}</p>
              <p className="text-base text-zinc-200 mt-1 whitespace-nowrap">Total Workouts</p>
            </div>
            <div className="rounded-xl bg-red-600/80 border border-red-700 p-4 shadow-lg flex flex-col items-center">
              <Hash className="w-6 h-6 mb-2 text-zinc-200" />
              <p className="text-2xl font-bold text-white">{totalSets}</p>
              <p className="text-base text-zinc-200 mt-1 whitespace-nowrap">Total Sets</p>
            </div>
            <div className="rounded-xl bg-red-600/80 border border-red-700 p-4 shadow-lg flex flex-col items-center">
              <Activity className="w-6 h-6 mb-2 text-zinc-200" />
              <p className="text-2xl font-bold text-white">{totalExercises}</p>
              <p className="text-base text-zinc-200 mt-1 whitespace-nowrap">Total Exercises</p>
            </div>
          </div>

          {/* Workout Form */}
          {showForm && (
            <WorkoutForm
              workout={editingWorkout}
              onSubmit={handleFormSubmit}
              onCancel={handleFormCancel}
            />
          )}

          {/* Connected Machines Section */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Recent Workouts</h2>
            {machinesLoading ? (
              <div className="text-center py-4 text-zinc-400 text-sm">Loading machines...</div>
            ) : machines.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-sm text-zinc-400">No machines connected yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {machines.map((machine) => (
                  <MachineCard key={machine.id} machine={machine} />
                ))}
              </div>
            )}
          </div>

          {/* Recent Workouts Section */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Recent Workouts</h2>
            {workoutsLoading ? (
              <div className="text-center py-8 text-zinc-400">Loading...</div>
            ) : workouts.length === 0 ? (
              <div className="rounded-xl bg-zinc-900/80 border border-zinc-800 p-8 text-center">
                <Dumbbell className="w-12 h-12 mx-auto mb-4 text-zinc-600" />
                <h3 className="text-lg font-semibold mb-2">No workouts yet</h3>
                <p className="text-sm text-zinc-400">
                  Add your first workout to get started
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {workouts.map((workout) => (
                  <WorkoutCard
                    key={workout.id}
                    workout={workout}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
