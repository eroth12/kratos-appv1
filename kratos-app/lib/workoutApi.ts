// Mock API functions for Workouts and Machines
// In production, these would call your actual backend API

export interface Workout {
  id: string;
  date: string; // ISO date string
  duration: number; // minutes
  calories: number;
  name?: string;
  notes?: string;
  machineId?: string;
}

export interface Machine {
  id: string;
  name: string;
  status?: string;
  type?: string;
}

// Mock storage (in production, this would be a database)
let mockWorkouts: Workout[] = [];
let mockMachines: Machine[] = [
  { id: "1", name: "Bench Press", status: "connected", type: "Strength" },
  { id: "2", name: "Treadmill", status: "connected", type: "Cardio" },
];

// Fetch workouts, sorted by date descending
export async function fetchWorkouts(): Promise<Workout[]> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  
  return [...mockWorkouts]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

// Fetch machines
export async function fetchMachines(): Promise<Machine[]> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  return [...mockMachines];
}

// Create a new workout
export async function createWorkout(workout: Omit<Workout, "id">): Promise<Workout> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  
  const newWorkout: Workout = {
    ...workout,
    id: Date.now().toString(),
  };
  
  mockWorkouts.push(newWorkout);
  return newWorkout;
}

// Update an existing workout
export async function updateWorkout(id: string, updates: Partial<Workout>): Promise<Workout> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  
  const index = mockWorkouts.findIndex((workout) => workout.id === id);
  if (index === -1) {
    throw new Error("Workout not found");
  }
  
  mockWorkouts[index] = { ...mockWorkouts[index], ...updates };
  return mockWorkouts[index];
}

// Delete a workout
export async function deleteWorkout(id: string): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  
  const index = mockWorkouts.findIndex((workout) => workout.id === id);
  if (index === -1) {
    throw new Error("Workout not found");
  }
  
  mockWorkouts.splice(index, 1);
}

