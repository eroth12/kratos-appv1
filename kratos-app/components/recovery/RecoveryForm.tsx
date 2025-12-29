"use client";

import { useState, useEffect } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import { RecoveryLog, FoodItem } from "@/lib/recoveryApi";
import { getUserData } from "@/lib/userStorage";

interface RecoveryFormProps {
  type: "food" | "sleep";
  editingLog?: RecoveryLog | null;
  onSubmit: (data: Partial<RecoveryLog>) => void;
  onCancel: () => void;
}

type FormDataState = {
  date: string;
  breakfast?: string | FoodItem[];
  lunch?: string | FoodItem[];
  dinner?: string | FoodItem[];
  snacks?: string | FoodItem[];
  sleep_hours?: string | number;
  sleep_quality?: string;
  energy_level?: string | number;
  soreness_level?: string | number;
};

export default function RecoveryForm({ type, editingLog, onSubmit, onCancel }: RecoveryFormProps) {
  const userData = getUserData();
  const [advancedMode, setAdvancedMode] = useState(userData.advancedFoodMode || false);

  const convertToArray = (value: string | FoodItem[] | undefined): FoodItem[] => {
    if (Array.isArray(value)) return value;
    if (typeof value === "string" && value.trim()) {
      return [{ name: value, amount: 0, unit: "serving" }];
    }
    return [];
  };

  const convertToString = (value: string | FoodItem[] | undefined): string => {
    if (typeof value === "string") return value;
    if (Array.isArray(value)) {
      return value.map(item => `${item.name} (${item.amount} ${item.unit})`).join(", ");
    }
    return "";
  };

  const getInitialFormData = (): FormDataState => {
    if (type === "food") {
      if (editingLog) {
        // If editing, use the existing data format based on advanced mode
        if (advancedMode) {
          return {
            date: editingLog.date,
            breakfast: convertToArray(editingLog.breakfast),
            lunch: convertToArray(editingLog.lunch),
            dinner: convertToArray(editingLog.dinner),
            snacks: convertToArray(editingLog.snacks),
          };
        } else {
          return {
            date: editingLog.date,
            breakfast: convertToString(editingLog.breakfast),
            lunch: convertToString(editingLog.lunch),
            dinner: convertToString(editingLog.dinner),
            snacks: convertToString(editingLog.snacks),
          };
        }
      } else {
        // New log
        return {
          date: new Date().toISOString().split("T")[0],
          breakfast: advancedMode ? [] : "",
          lunch: advancedMode ? [] : "",
          dinner: advancedMode ? [] : "",
          snacks: advancedMode ? [] : "",
        };
      }
    } else {
      return {
        date: editingLog?.date || new Date().toISOString().split("T")[0],
        sleep_hours: editingLog?.sleep_hours?.toString() || "",
        sleep_quality: editingLog?.sleep_quality || "",
        energy_level: editingLog?.energy_level?.toString() || "",
        soreness_level: editingLog?.soreness_level?.toString() || "",
      };
    }
  };

  const [formData, setFormData] = useState<FormDataState>(getInitialFormData());

  // Update form data when editingLog or advancedMode changes
  useEffect(() => {
    setFormData(getInitialFormData());
  }, [editingLog, advancedMode, type]);

  const addFoodItem = (meal: "breakfast" | "lunch" | "dinner" | "snacks") => {
    setFormData(prev => ({
      ...prev,
      [meal]: [...(Array.isArray(prev[meal]) ? prev[meal] : []), { name: "", amount: 0, unit: "g" }],
    }));
  };

  const removeFoodItem = (meal: "breakfast" | "lunch" | "dinner" | "snacks", index: number) => {
    setFormData(prev => ({
      ...prev,
      [meal]: Array.isArray(prev[meal]) ? (prev[meal] as FoodItem[]).filter((_, i) => i !== index) : [],
    }));
  };

  const updateFoodItem = (meal: "breakfast" | "lunch" | "dinner" | "snacks", index: number, field: keyof FoodItem, value: string | number) => {
    setFormData(prev => {
      const items = Array.isArray(prev[meal]) ? [...(prev[meal] as FoodItem[])] : [];
      items[index] = { ...items[index], [field]: value };
      return { ...prev, [meal]: items };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const submitData: Partial<RecoveryLog> = {
      date: formData.date,
    };

    if (type === "food") {
      if (advancedMode) {
        submitData.breakfast = (formData.breakfast as FoodItem[]).filter(item => item.name.trim());
        submitData.lunch = (formData.lunch as FoodItem[]).filter(item => item.name.trim());
        submitData.dinner = (formData.dinner as FoodItem[]).filter(item => item.name.trim());
        submitData.snacks = (formData.snacks as FoodItem[]).filter(item => item.name.trim());
      } else {
        submitData.breakfast = formData.breakfast as string;
        submitData.lunch = formData.lunch as string;
        submitData.dinner = formData.dinner as string;
        submitData.snacks = formData.snacks as string;
      }
    } else {
      submitData.sleep_hours = formData.sleep_hours ? Number(formData.sleep_hours) : undefined;
      submitData.sleep_quality = formData.sleep_quality;
      submitData.energy_level = formData.energy_level ? Number(formData.energy_level) : undefined;
      submitData.soreness_level = formData.soreness_level ? Number(formData.soreness_level) : undefined;
    }

    onSubmit(submitData);
  };

  return (
    <div className="mt-4 rounded-xl bg-zinc-900/80 border border-zinc-800 p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">
          {editingLog ? "Edit" : "Log"} {type === "food" ? "Food" : "Sleep"}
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
            type="text"
            inputMode="numeric"
            value={formData.date}
            onFocus={(e) => (e.target.type = "date")}
            onBlur={(e) => (e.target.type = "text")}
            onChange={(e) => setFormData((prev) => ({ ...prev, date: e.target.value }))}
            className="w-full h-12 rounded-xl border border-zinc-700 bg-zinc-800 px-4 text-white text-[16px] focus:outline-none focus:ring-2 focus:ring-red-600"
            required
          />

        </div>

        {type === "food" ? (
          <>
            {advancedMode ? (
              <>
                {(["breakfast", "lunch", "dinner", "snacks"] as const).map((meal) => (
                  <div key={meal}>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium capitalize">{meal}</label>
                      <button
                        type="button"
                        onClick={() => addFoodItem(meal)}
                        className="flex items-center gap-1 text-xs text-red-500 hover:text-red-400"
                      >
                        <Plus className="w-3 h-3" />
                        Add Item
                      </button>
                    </div>
                    <div className="space-y-2">
                      {Array.isArray(formData[meal]) && (formData[meal] as FoodItem[]).map((item, index) => (
                        <div key={index} className="flex gap-2 items-center">
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) => updateFoodItem(meal, index, "name", e.target.value)}
                            className="flex-1 h-10 rounded-lg border border-zinc-700 bg-zinc-800 px-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
                            placeholder="Food name"
                          />
                          <input
                            type="number"
                            min="0"
                            step="0.1"
                            value={item.amount}
                            onChange={(e) => updateFoodItem(meal, index, "amount", Number(e.target.value))}
                            className="w-20 h-10 rounded-lg border border-zinc-700 bg-zinc-800 px-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
                            placeholder="Amount"
                          />
                          <select
                            value={item.unit}
                            onChange={(e) => updateFoodItem(meal, index, "unit", e.target.value)}
                            className="w-16 h-10 rounded-lg border border-zinc-700 bg-zinc-800 px-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
                          >
                            <option value="g">g</option>
                            <option value="oz">oz</option>
                            <option value="cups">cups</option>
                            <option value="pieces">pieces</option>
                            <option value="serving">serving</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => removeFoodItem(meal, index)}
                            className="text-zinc-400 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      {(!Array.isArray(formData[meal]) || (formData[meal] as FoodItem[]).length === 0) && (
                        <p className="text-xs text-zinc-500 text-center py-2">No items added</p>
                      )}
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-medium mb-1">Breakfast</label>
                  <textarea
                    value={typeof formData.breakfast === "string" ? formData.breakfast : ""}
                    onChange={(e) => setFormData((prev) => ({ ...prev, breakfast: e.target.value }))}
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-red-600"
                    rows={2}
                    placeholder="What did you eat for breakfast?"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Lunch</label>
                  <textarea
                    value={typeof formData.lunch === "string" ? formData.lunch : ""}
                    onChange={(e) => setFormData((prev) => ({ ...prev, lunch: e.target.value }))}
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-red-600"
                    rows={2}
                    placeholder="What did you eat for lunch?"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Dinner</label>
                  <textarea
                    value={typeof formData.dinner === "string" ? formData.dinner : ""}
                    onChange={(e) => setFormData((prev) => ({ ...prev, dinner: e.target.value }))}
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-red-600"
                    rows={2}
                    placeholder="What did you eat for dinner?"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Snacks</label>
                  <textarea
                    value={typeof formData.snacks === "string" ? formData.snacks : ""}
                    onChange={(e) => setFormData((prev) => ({ ...prev, snacks: e.target.value }))}
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-red-600"
                    rows={2}
                    placeholder="Any snacks?"
                  />
                </div>
              </>
            )}
          </>
        ) : (
          <>
            <div>
              <label className="block text-sm font-medium mb-1">Sleep Hours</label>
              <input
                type="number"
                min="0"
                max="24"
                step="0.5"
                value={formData.sleep_hours || ""}
                onChange={(e) => setFormData((prev) => ({ ...prev, sleep_hours: e.target.value }))}
                className="w-full h-12 rounded-xl border border-zinc-700 bg-zinc-800 px-4 text-white focus:outline-none focus:ring-2 focus:ring-red-600"
                placeholder="Hours of sleep"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Sleep Quality</label>
              <select
                value={formData.sleep_quality || ""}
                onChange={(e) => setFormData((prev) => ({ ...prev, sleep_quality: e.target.value }))}
                className="w-full h-12 rounded-xl border border-zinc-700 bg-zinc-800 px-4 text-white focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                <option value="">Select quality</option>
                <option value="excellent">Excellent</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
                <option value="poor">Poor</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Energy Level (1-10)</label>
              <input
                type="number"
                min="1"
                max="10"
                value={formData.energy_level || ""}
                onChange={(e) => setFormData((prev) => ({ ...prev, energy_level: e.target.value }))}
                className="w-full h-12 rounded-xl border border-zinc-700 bg-zinc-800 px-4 text-white focus:outline-none focus:ring-2 focus:ring-red-600"
                placeholder="1-10"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Soreness Level (1-10)</label>
              <input
                type="number"
                min="1"
                max="10"
                value={formData.soreness_level || ""}
                onChange={(e) => setFormData((prev) => ({ ...prev, soreness_level: e.target.value }))}
                className="w-full h-12 rounded-xl border border-zinc-700 bg-zinc-800 px-4 text-white focus:outline-none focus:ring-2 focus:ring-red-600"
                placeholder="1-10"
              />
            </div>
          </>
        )}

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
            {editingLog ? "Update" : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}

