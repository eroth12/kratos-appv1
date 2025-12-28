// Utility functions for storing and retrieving user data in localStorage

export interface UserData {
  email: string;
  firstName?: string;
  lastName?: string;
  username?: string;

  // Cropped image (used everywhere in UI)
  profilePicture?: string;

  // Original image (used ONLY for recropping)
  originalProfilePicture?: string;

  advancedFoodMode?: boolean;
}

const USER_DATA_KEY = "kratos_user_data";

export function saveUserData(data: Partial<UserData>) {
  const existing = getUserData();
  const updated = { ...existing, ...data };
  localStorage.setItem(USER_DATA_KEY, JSON.stringify(updated));
}

export function getUserData(): UserData {
  if (typeof window === "undefined") {
    return { email: "", username: "" };
  }

  const stored = localStorage.getItem(USER_DATA_KEY);
  if (!stored) {
    return { email: "", username: "" };
  }

  try {
    return JSON.parse(stored);
  } catch {
    return { email: "", username: "" };
  }
}

export function clearUserData() {
  localStorage.removeItem(USER_DATA_KEY);
}

export function getUsernameFromEmail(email: string): string {
  return email.split("@")[0];
}
