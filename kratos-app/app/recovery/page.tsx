"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Utensils, Moon, TrendingUp, Activity, FileText } from "lucide-react";
import { format } from "date-fns";
import {
  fetchRecoveryLogs,
  createRecoveryLog,
  updateRecoveryLog,
  deleteRecoveryLog,
  RecoveryLog,
} from "@/lib/recoveryApi";
import RecoveryForm from "@/components/recovery/RecoveryForm";
import RecoveryCard from "@/components/recovery/RecoveryCard";


export default function RecoveryPage() {
  const queryClient = useQueryClient();
  const [showFoodForm, setShowFoodForm] = useState(false);
  const [showSleepForm, setShowSleepForm] = useState(false);
  const [editingLog, setEditingLog] = useState<RecoveryLog | null>(null);

  // Fetch recovery logs
  const { data: logs = [], isLoading } = useQuery({
    queryKey: ["recovery"],
    queryFn: fetchRecoveryLogs,
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: createRecoveryLog,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recovery"] });
      setShowFoodForm(false);
      setShowSleepForm(false);
      setEditingLog(null);
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<RecoveryLog> }) =>
      updateRecoveryLog(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recovery"] });
      setShowFoodForm(false);
      setShowSleepForm(false);
      setEditingLog(null);
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: deleteRecoveryLog,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recovery"] });
    },
  });

  // Calculate summary stats
  const sleepLogs = logs.filter((log) => log.sleep_hours !== undefined);
  const avgSleep = sleepLogs.length > 0
    ? (sleepLogs.reduce((sum, log) => sum + (log.sleep_hours || 0), 0) / sleepLogs.length).toFixed(1)
    : "0";

  const energyLogs = logs.filter((log) => log.energy_level !== undefined);
  const avgEnergy = energyLogs.length > 0
    ? (energyLogs.reduce((sum, log) => sum + (log.energy_level || 0), 0) / energyLogs.length).toFixed(1)
    : "0";

  const totalLogs = logs.length;

  // Get food logs and sleep logs for dropdowns
  const foodLogs = logs.filter((log) => log.breakfast || log.lunch || log.dinner || log.snacks);
  const sleepOnlyLogs = logs.filter((log) =>
    log.sleep_hours !== undefined || log.sleep_quality || log.energy_level !== undefined || log.soreness_level !== undefined
  );

  const handleLogFood = () => {
    setShowFoodForm(true);
    setShowSleepForm(false);
    setEditingLog(null);
  };

  const handleLogSleep = () => {
    setShowSleepForm(true);
    setShowFoodForm(false);
    setEditingLog(null);
  };

  const handleEditFood = (log: RecoveryLog) => {
    setEditingLog(log);
    setShowFoodForm(true);
    setShowSleepForm(false);
  };

  const handleEditSleep = (log: RecoveryLog) => {
    setEditingLog(log);
    setShowSleepForm(true);
    setShowFoodForm(false);
  };

  const handleFormSubmit = (data: Partial<RecoveryLog>) => {
    if (editingLog) {
      updateMutation.mutate({ id: editingLog.id, updates: data });
    } else {
      createMutation.mutate(data as Omit<RecoveryLog, "id">);
    }
  };

  const handleFormCancel = () => {
    setShowFoodForm(false);
    setShowSleepForm(false);
    setEditingLog(null);
  };

  const handleEdit = (log: RecoveryLog) => {
    const hasFood = log.breakfast || log.lunch || log.dinner || log.snacks;
    const hasSleep = log.sleep_hours !== undefined || log.sleep_quality || log.energy_level !== undefined || log.soreness_level !== undefined;

    if (hasFood && hasSleep) {
      // If log has both, prefer sleep form
      handleEditSleep(log);
    } else if (hasFood) {
      handleEditFood(log);
    } else if (hasSleep) {
      handleEditSleep(log);
    }
  };

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center space-y-8 text-center pt-12">

      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Recovery</h1>
        <p className="text-zinc-400">Monitor your rest and recovery</p>
      </div>

      {/* Primary Actions */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <button
            onClick={handleLogFood}
            className="w-full h-16 rounded-xl bg-gradient-to-r from-red-600 to-red-700 text-white font-semibold hover:from-red-700 hover:to-red-800 transition"
          >
            <div className="flex items-center justify-center gap-5 px-4">
              <Utensils className="w-5 h-5" />
              Log Food
            </div>
          </button>
          {foodLogs.length > 0 && (
            <select
              onChange={(e) => {
                if (e.target.value) {
                  const log = foodLogs.find((l) => l.id === e.target.value);
                  if (log) handleEditFood(log);
                  e.target.value = "";
                }
              }}
              className="w-full mt-2 h-10 rounded-lg border border-zinc-700 bg-zinc-900 px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-red-600"
            >
              <option value="">Edit existing food log...</option>
              {foodLogs.map((log) => (
                <option key={log.id} value={log.id}>
                  {format(new Date(log.date), "MMM d, yyyy")}
                </option>
              ))}
            </select>
          )}
        </div>

        <div>
          <button
            onClick={handleLogSleep}
            className="w-full h-16 rounded-xl bg-gradient-to-r from-red-600 to-red-700 text-white font-semibold hover:from-red-700 hover:to-red-800 transition"
          >
            <div className="flex items-center justify-center gap-2">
              <Moon className="w-5 h-5" />
              Log Sleep
            </div>
          </button>
          {sleepOnlyLogs.length > 0 && (
            <select
              onChange={(e) => {
                if (e.target.value) {
                  const log = sleepOnlyLogs.find((l) => l.id === e.target.value);
                  if (log) handleEditSleep(log);
                  e.target.value = "";
                }
              }}
              className="w-full mt-2 h-10 rounded-lg border border-zinc-700 bg-zinc-900 px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-red-600"
            >
              <option value="">Edit existing sleep log...</option>
              {sleepOnlyLogs.map((log) => (
                <option key={log.id} value={log.id}>
                  {format(new Date(log.date), "MMM d, yyyy")}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Forms */}
      {showFoodForm && (
        <RecoveryForm
          type="food"
          editingLog={editingLog}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
        />
      )}

      {showSleepForm && (
        <RecoveryForm
          type="sleep"
          editingLog={editingLog}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
        />
      )}

      {/* Summary Section */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="rounded-xl bg-zinc-900/80 border border-zinc-800 p-4 text-center shadow-lg">
          <Moon className="w-6 h-6 mx-auto mb-2 text-red-500" />
          <p className="text-2xl font-bold">{avgSleep}</p>
          <p className="text-xs text-zinc-400 mt-1">Avg Sleep</p>
        </div>
        <div className="rounded-xl bg-zinc-900/80 border border-zinc-800 p-4 text-center shadow-lg">
          <Activity className="w-6 h-6 mx-auto mb-2 text-red-500" />
          <p className="text-2xl font-bold">{avgEnergy}</p>
          <p className="text-xs text-zinc-400 mt-1">Avg Energy</p>
        </div>
        <div className="rounded-xl bg-zinc-900/80 border border-zinc-800 p-4 text-center shadow-lg">
          <FileText className="w-6 h-6 mx-auto mb-2 text-red-500" />
          <p className="text-2xl font-bold">{totalLogs}</p>
          <p className="text-xs text-zinc-400 mt-1">Total Logs</p>
        </div>
      </div>

      {/* Logs List */}
      {isLoading ? (
        <div className="text-center py-8 text-zinc-400">Loading...</div>
      ) : logs.length === 0 ? (
        <div className="rounded-xl bg-zinc-900/80 border border-zinc-800 p-8 text-center">
          <TrendingUp className="w-12 h-12 mx-auto mb-4 text-zinc-600" />
          <h3 className="text-lg font-semibold mb-2">No recovery logs yet</h3>
          <p className="text-sm text-zinc-400">
            Start tracking your recovery by logging your first entry above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Food Logs Column */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold mb-2">Food Logs</h2>
            {logs
              .filter((log) => log.breakfast || log.lunch || log.dinner || log.snacks)
              .map((log) => (
                <RecoveryCard
                  key={log.id}
                  log={log}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            {logs.filter((log) => log.breakfast || log.lunch || log.dinner || log.snacks).length === 0 && (
              <div className="rounded-xl bg-zinc-900/80 border border-zinc-800 p-4 text-center">
                <p className="text-sm text-zinc-400">No food logs yet</p>
              </div>
            )}
          </div>

          {/* Sleep Logs Column */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold mb-2">Sleep Logs</h2>
            {logs
              .filter((log) =>
                log.sleep_hours !== undefined ||
                log.sleep_quality ||
                log.energy_level !== undefined ||
                log.soreness_level !== undefined
              )
              .map((log) => (
                <RecoveryCard
                  key={log.id}
                  log={log}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            {logs.filter((log) =>
              log.sleep_hours !== undefined ||
              log.sleep_quality ||
              log.energy_level !== undefined ||
              log.soreness_level !== undefined
            ).length === 0 && (
                <div className="rounded-xl bg-zinc-900/80 border border-zinc-800 p-4 text-center">
                  <p className="text-sm text-zinc-400">No sleep logs yet</p>
                </div>
              )}
          </div>
        </div>
      )}
    </div>
  );
}
