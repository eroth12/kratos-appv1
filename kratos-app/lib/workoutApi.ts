// Mock API functions for Workouts and Machines
// In production, these would call your actual backend API

export interface Exercise {
  name: string;
  sets: number;
  reps: number;
  weight: number;
}

export interface Workout {
  id: string;
  date: string; // ISO date string
  exercises: Exercise[];
  name?: string;
  notes?: string;
  machineId?: string;
}

export interface MachineSet {
  weight: number;
  reps: number;
}

export interface Machine {
  id: string;
  name: string;
  status?: string;
  type?: string;
  lastConnectedTime?: string; // ISO date string
  duration?: number; // minutes
  sets?: MachineSet[]; // Array of sets with weight and reps
}

// Mock storage (in production, this would be a database)
let mockWorkouts: Workout[] = [];

// Generate realistic workout timestamps (simulating a workout session that just finished)
// Cable Machine was used 2 minutes ago (most recent), others progressively earlier
const now = new Date();
const twoMinutesAgo = new Date(now.getTime() - 2 * 60 * 1000); // 2 minutes ago (Cable Machine)
const eightMinutesAgo = new Date(now.getTime() - 8 * 60 * 1000); // 8 minutes ago (Tricep Extension)
const fifteenMinutesAgo = new Date(now.getTime() - 15 * 60 * 1000); // 15 minutes ago (Chest Fly)
const twentyFiveMinutesAgo = new Date(now.getTime() - 25 * 60 * 1000); // 25 minutes ago (Chest Press - earliest)

let mockMachines: Machine[] = [
  { 
    id: "1", 
    name: "Chest Press", 
    status: "connected", 
    type: "Strength",
    lastConnectedTime: twentyFiveMinutesAgo.toISOString(),
    duration: 15,
    sets: [
      { weight: 200, reps: 10 },
      { weight: 200, reps: 10 },
      { weight: 200, reps: 8 }
    ]
  },
  { 
    id: "2", 
    name: "Chest Fly", 
    status: "connected", 
    type: "Strength",
    lastConnectedTime: fifteenMinutesAgo.toISOString(),
    duration: 10,
    sets: [
      { weight: 150, reps: 12 },
      { weight: 150, reps: 12 }
    ]
  },
  { 
    id: "3", 
    name: "Tricep Extension", 
    status: "connected", 
    type: "Strength",
    lastConnectedTime: eightMinutesAgo.toISOString(),
    duration: 12,
    sets: [
      { weight: 80, reps: 15 },
      { weight: 80, reps: 15 },
      { weight: 80, reps: 12 }
    ]
  },
  { 
    id: "4", 
    name: "Cable Machine", 
    status: "connected", 
    type: "Strength",
    lastConnectedTime: twoMinutesAgo.toISOString(),
    duration: 8,
    sets: [
      { weight: 100, reps: 12 },
      { weight: 100, reps: 10 }
    ]
  },
];

// Fetch workouts, sorted by date descending
export async function fetchWorkouts(): Promise<Workout[]> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  
  return [...mockWorkouts]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

// Fetch machines, sorted by last connected time (most recent first)
export async function fetchMachines(): Promise<Machine[]> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  return [...mockMachines].sort((a, b) => {
    if (!a.lastConnectedTime && !b.lastConnectedTime) return 0;
    if (!a.lastConnectedTime) return 1;
    if (!b.lastConnectedTime) return -1;
    return new Date(b.lastConnectedTime).getTime() - new Date(a.lastConnectedTime).getTime();
  });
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

// Update a machine
export async function updateMachine(id: string, updates: Partial<Machine>): Promise<Machine> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  
  const index = mockMachines.findIndex((machine) => machine.id === id);
  if (index === -1) {
    throw new Error("Machine not found");
  }
  
  mockMachines[index] = { ...mockMachines[index], ...updates };
  return mockMachines[index];
}

