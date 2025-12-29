// Utility functions for storing and retrieving user data in localStorage

export type UserData = {
  email?: string;
  firstName?: string;
  lastName?: string;
  username?: string;

  age?: string;
  sex?: string;
  height_ft?: string;
  height_in?: string;
  weight?: string;
  experience?: string;
  activity_level?: string;
  body_fat?: string;
  units?: "us" | "metric";

  profilePicture?: string;
  originalProfilePicture?: string;

  advancedFoodMode?: boolean;

  // Personal Records
  benchPR?: string;
  squatPR?: string;
  deadliftPR?: string;

  // Goals
  benchGoal?: string;
  squatGoal?: string;
  deadliftGoal?: string;
};


const USER_DATA_KEY = "kratos_user_data";

export function saveUserData(data: Partial<UserData>) {
  const existing = getUserData();

  // 🚫 NEVER allow images into USER_DATA_KEY
  const {
    profilePicture,
    originalProfilePicture,
    ...safeData
  } = data as any;

  const updated = {
    ...existing,
    ...safeData,
  };

  localStorage.setItem(USER_DATA_KEY, JSON.stringify(updated));

  // Images stored separately (and ONLY once)
  if (profilePicture) {
    localStorage.setItem("kratos_profile_picture", profilePicture);
  }
}


export function getUserData(): UserData {
  if (typeof window === "undefined") return {};

  let data: UserData = {};

  try {
    const stored = localStorage.getItem(USER_DATA_KEY);
    if (stored) data = JSON.parse(stored);
  } catch {
    data = {};
  }

  return {
    ...data,
    profilePicture: localStorage.getItem("kratos_profile_picture") || undefined,
  };
}


export function clearUserData() {
  localStorage.removeItem(USER_DATA_KEY);
}

export function getUsernameFromEmail(email: string): string {
  return email.split("@")[0];
}
