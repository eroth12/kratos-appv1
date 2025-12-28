// Mock API functions for Recovery logs
// In production, these would call your actual backend API

export interface FoodItem {
  name: string;
  amount: number;
  unit: string; // e.g., "g", "oz", "cups", "pieces"
}

export interface RecoveryLog {
  id: string;
  date: string; // ISO date string
  breakfast?: string | FoodItem[];
  lunch?: string | FoodItem[];
  dinner?: string | FoodItem[];
  snacks?: string | FoodItem[];
  sleep_hours?: number;
  sleep_quality?: string;
  energy_level?: number; // 1-10 scale
  soreness_level?: number; // 1-10 scale
}

// Mock storage (in production, this would be a database)
let mockLogs: RecoveryLog[] = [];

// Fetch the 14 most recent logs, sorted by date descending
export async function fetchRecoveryLogs(): Promise<RecoveryLog[]> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 300));

  return [...mockLogs]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 14);
}

// Create a new recovery log
export async function createRecoveryLog(log: Omit<RecoveryLog, "id">): Promise<RecoveryLog> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  const newLog: RecoveryLog = {
    ...log,
    id: Date.now().toString(),
  };

  mockLogs.push(newLog);
  return newLog;
}

// Update an existing recovery log
export async function updateRecoveryLog(id: string, updates: Partial<RecoveryLog>): Promise<RecoveryLog> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  const index = mockLogs.findIndex((log) => log.id === id);
  if (index === -1) {
    throw new Error("Log not found");
  }

  mockLogs[index] = { ...mockLogs[index], ...updates };
  return mockLogs[index];
}

// Delete a recovery log
export async function deleteRecoveryLog(id: string): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  const index = mockLogs.findIndex((log) => log.id === id);
  if (index === -1) {
    throw new Error("Log not found");
  }

  mockLogs.splice(index, 1);
}

