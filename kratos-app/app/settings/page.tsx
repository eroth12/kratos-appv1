"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getUserData, saveUserData } from "@/lib/userStorage";
import type { UserData } from "@/lib/userStorage";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { LogOut, Save, User, Camera, Settings } from "lucide-react";
import ImageCropModal from "@/components/onboarding/ImageCropModal";

export default function SettingsPage() {
  const router = useRouter();

  // Use state to avoid hydration mismatch
  const [storedUserData, setStoredUserData] = useState<UserData>({});
  const [isClient, setIsClient] = useState(false);

  const [formData, setFormData] = useState({
    height_ft: "",
    height_in: "",
    weight: "",
    age: "",
    sex: "",
    body_type: "",
    body_fat: "",
    fitness_goal: "",
    activity_level: "",
    experience: "",
    target_weight: "",
    profile_picture: "",
    overview_stats: ["workouts", "calories", "active_time", "sleep"],
  });

  const [showBodyFatInfo, setShowBodyFatInfo] = useState(false);
  const [showBodyFatImages, setShowBodyFatImages] = useState(false);
  const [showCropModal, setShowCropModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load user data only on client side
  useEffect(() => {
    setIsClient(true);
    const userData = getUserData();
    setStoredUserData(userData);

    setFormData(prev => ({
      ...prev,
      age: userData.age || "",
      sex: userData.sex || "",
      height_ft: userData.height_ft || "",
      height_in: userData.height_in || "",
      weight: userData.weight || "",
      experience: userData.experience || "",
      activity_level: userData.activity_level || "",
      body_fat: userData.body_fat || "",
      profile_picture: userData.profilePicture || "",
    }));
  }, []);


  // Get user data from state
  const user = {
    username: storedUserData.username || storedUserData.email?.split("@")[0] || "",
    email: storedUserData.email || "",
  };

  const fullName = storedUserData.firstName && storedUserData.lastName
    ? `${storedUserData.firstName} ${storedUserData.lastName}`
    : storedUserData.firstName || storedUserData.username || storedUserData.email?.split("@")[0] || "";


  const getInitials = () => {
    const firstName = storedUserData.firstName || "";
    const lastName = storedUserData.lastName || "";
    if (firstName && lastName) {
      return `${firstName[0]}${lastName[0]}`.toUpperCase();
    }
    if (firstName) {
      return firstName[0].toUpperCase();
    }
    if (storedUserData.email) {
      return storedUserData.email[0].toUpperCase();
    }
    return "U";
  };


  function resizeImage(
    base64: string,
    maxSize = 512,
    quality = 0.7
  ): Promise<string> {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64;

      img.onload = () => {
        let { width, height } = img;

        if (width > height && width > maxSize) {
          height = (height * maxSize) / width;
          width = maxSize;
        } else if (height > maxSize) {
          width = (width * maxSize) / height;
          height = maxSize;
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0, width, height);

        resolve(canvas.toDataURL("image/jpeg", quality));
      };
    });
  }


  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      if (!base64) return;

      // open crop modal immediately
      setSelectedImage(base64);
      setShowCropModal(true);

      // store original for future recrop
      saveUserData({ originalProfilePicture: base64 });
      setStoredUserData(prev => ({
        ...prev,
        originalProfilePicture: base64,
      }));
    };

    reader.readAsDataURL(file);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };



  const handleCropSave = async (croppedImage: string) => {
    const resized = await resizeImage(croppedImage, 512, 0.7);

    saveUserData({ profilePicture: resized });

    setFormData(prev => ({ ...prev, profile_picture: resized }));
    setStoredUserData(prev => ({
      ...prev,
      profilePicture: resized,
    }));

    setShowCropModal(false);
    setSelectedImage("");
  };



  const handleCropCancel = () => {
    setShowCropModal(false);
    setSelectedImage("");
  };

  const handleRecropPicture = () => {
    // Use the original image if available, otherwise fall back to cropped image
    const originalImage = storedUserData.originalProfilePicture;
    if (originalImage) {
      setSelectedImage(originalImage);
      setShowCropModal(true);
    } else if (formData.profile_picture) {
      // Fallback to cropped image if original is not available (for backwards compatibility)
      setSelectedImage(formData.profile_picture);
      setShowCropModal(true);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-md px-6 py-8 space-y-6">
        <h1 className="text-3xl font-bold">Settings</h1>

        {/* Top Profile Header (moved here) */}
        <div className="flex flex-col items-center gap-1 pb-1">
          <div className="relative">
            <Avatar className="h-24 w-24 border-2 border-red-600">
              {formData.profile_picture && (
                <AvatarImage src={formData.profile_picture} />
              )}
              <AvatarFallback className="bg-red-600 text-white text-2xl font-bold">
                {getInitials()}
              </AvatarFallback>
            </Avatar>

            {/* small '+' button attached to avatar */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Change profile picture"
              className="absolute -right-2 -bottom-1 h-8 w-8 rounded-full bg-red-600 text-white flex items-center justify-center border-2 border-black shadow-md hover:bg-red-700"
            >
              <span className="text-lg font-bold leading-none">+</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
              id="profile-picture-input"
            />
          </div>

          {formData.profile_picture && (
            <button
              type="button"
              onClick={handleRecropPicture}
              className="mt-.5 text-sm text-zinc-400 hover:text-red-600 transition-colors"
            >
              Recrop Picture
            </button>
          )}

          <div className="mt-2 text-center">
            <h2 className="text-xl font-semibold">
              {fullName || user.username}
            </h2>
            <p className="text-zinc-400 text-sm">
              {user.email}
            </p>
          </div>


        </div>

        {/* Profile card starts below (avatar removed from original card) */}
        <Card className="bg-zinc-900/80 border-zinc-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white text-xl">
              <User className="text-red-500" />
              Profile Information
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">

            {/* HEIGHT */}
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <input
                  type="number"
                  min={1}
                  max={8}
                  step={1}
                  inputMode="numeric"
                  placeholder="Height"
                  value={formData.height_ft}
                  onChange={(e) => setFormData({ ...formData, height_ft: e.target.value })}
                  className="h-12 w-full rounded-xl border border-zinc-200 bg-white px-3 pr-10 text-black placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-red-600 appearance-none"
                />
                <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-md text-zinc-400">
                  (ft)
                </span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  min={0}
                  max={11}
                  step={1}
                  inputMode="numeric"
                  placeholder="Height"
                  value={formData.height_in}
                  onChange={(e) => setFormData({ ...formData, height_in: e.target.value })}
                  className="h-12 w-full rounded-xl border border-zinc-200 bg-white px-3 pr-10 text-black placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-red-600 appearance-none"
                />
                <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-md text-zinc-400">
                  (in)
                </span>
              </div>
            </div>

            {/* WEIGHT */}
            <div className="relative">
              <input
                type="number"
                min={1}
                placeholder="Weight"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                className="h-12 w-full rounded-xl border border-zinc-200 bg-white px-4 pr-16 text-black placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-red-600 appearance-none"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-md text-zinc-400">
                (lbs)
              </span>
            </div>

            {/* AGE - Grayed out */}
            <div className="relative">
              <input
                type="number"
                min={1}
                step={1}
                placeholder="Age"
                value={formData.age}
                disabled
                className="h-12 w-full rounded-xl border border-zinc-200 bg-zinc-100 px-4 pr-28 text-zinc-400 placeholder:text-zinc-400 cursor-not-allowed"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-md text-zinc-400">
                (years)
              </span>
            </div>

            {/* SEX */}
            <div className="relative">
              <select
                value={formData.sex}
                onChange={(e) => setFormData({ ...formData, sex: e.target.value })}
                className={`w-full h-12 rounded-xl border border-zinc-200 bg-white px-4 pr-10 appearance-none focus:outline-none focus:ring-2 focus:ring-red-600 ${formData.sex ? "text-black" : "text-zinc-400"}`}
              >
                <option value="" disabled hidden>
                  Sex
                </option>
                <option className="text-black">Male</option>
                <option className="text-black">Female</option>
                <option className="text-black">Other</option>
                <option className="text-black">Prefer not to say</option>
              </select>
              {formData.sex && (
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-md text-zinc-400">
                  (sex)
                </span>
              )}
            </div>

            {/* TRAINING EXPERIENCE */}
            <select
              value={formData.experience}
              onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
              className={`w-full h-12 rounded-xl border border-zinc-200 bg-white px-4 pr-16 appearance-none focus:outline-none focus:ring-2 focus:ring-red-600 ${formData.experience ? "text-black" : "text-zinc-400"}`}
            >
              <option value="" disabled hidden>
                Training experience
              </option>
              <option className="text-black">Beginner</option>
              <option className="text-black">Intermediate</option>
              <option className="text-black">Advanced</option>
            </select>

            {/* ACTIVITY LEVEL */}
            <select
              value={formData.activity_level}
              onChange={(e) => setFormData({ ...formData, activity_level: e.target.value })}
              className={`w-full h-12 rounded-xl border border-zinc-200 bg-white px-4 pr-16 appearance-none focus:outline-none focus:ring-2 focus:ring-red-600 ${formData.activity_level ? "text-black" : "text-zinc-400"}`}
            >
              <option value="" disabled hidden>
                Activity level
              </option>
              <option className="text-black">Sedentary (little to no exercise)</option>
              <option className="text-black">Lightly active (1–3x / week)</option>
              <option className="text-black">Moderately active (3–5x / week)</option>
              <option className="text-black">Very active (6–7x / week)</option>
              <option className="text-black">Athlete / intense daily training</option>
            </select>

            {/* BODY FAT */}
            <div className="relative">
              <input
                type="number"
                min={0}
                max={60}
                step={0.1}
                inputMode="decimal"
                value={formData.body_fat}
                onChange={(e) => setFormData({ ...formData, body_fat: e.target.value })}
                placeholder="Body fat % (optional)"
                onKeyDown={(e) => {
                  if (["-", "e", "E", "+"].includes(e.key)) {
                    e.preventDefault();
                  }
                }}
                onInput={(e) => {
                  const el = e.target as HTMLInputElement;
                  if (el.value === "") return;
                  const v = Number(el.value);
                  if (v < 0) el.value = "0";
                  if (v > 60) el.value = "60";
                }}
                className="w-full h-12 rounded-xl border border-zinc-200 bg-white px-4 pr-12 text-black placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-red-600 appearance-none"
              />

              {/* ? ICON — CLICK (text popup) */}
              <div
                onClick={() => {
                  setShowBodyFatInfo((v) => !v);
                  setShowBodyFatImages(false);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-zinc-400 text-xs font-semibold text-zinc-600">
                  ?
                </span>
              </div>

              {/* HELP ME — CLICK (image popup) */}
              <span
                onClick={() => {
                  setShowBodyFatImages((v) => !v);
                  setShowBodyFatInfo(false);
                }}
                className="absolute left-1 -bottom-5 cursor-pointer text-xs font-medium text-red-600 hover:underline"
              >
                help me
              </span>

              {/* TEXT POPUP */}
              {showBodyFatInfo && (
                <div className="pointer-events-auto absolute left-[50%] top-15 -translate-x-1/2 z-20 w-72 rounded-xl border border-zinc-200 bg-white p-3 text-sm text-zinc-700 shadow-lg">
                  {/* CLOSE */}
                  <span
                    onClick={() => setShowBodyFatInfo(false)}
                    className="absolute right-3 top-1.5 cursor-pointer text-lg font-semibold text-zinc-400 hover:text-zinc-600"
                  >
                    ×
                  </span>

                  <p className="mb-2 font-medium text-black">What is body fat %?</p>

                  <p className="mb-2">
                    Body fat percentage estimates how much of your total body weight comes
                    from fat versus lean mass (muscle, bone, organs).
                  </p>

                  <p className="mb-2">
                    It helps personalize training intensity, recovery needs, and realistic
                    body composition goals.
                  </p>

                  <p className="text-xs text-zinc-500">
                    Estimates don't need to be exact — trends over time matter more.
                  </p>
                </div>
              )}

              {/* IMAGE POPUP */}
              {showBodyFatImages && (
                <div className="pointer-events-auto absolute left-0 top-18 z-30 w-80 rounded-xl border border-zinc-200 bg-white p-3 shadow-lg">
                  <span
                    onClick={() => setShowBodyFatImages(false)}
                    className="absolute right-3 top-1.5 cursor-pointer text-lg font-semibold text-zinc-400 hover:text-zinc-600"
                  >
                    ×
                  </span>
                  <p className="mb-2 text-sm font-semibold text-black">
                    Average body fat reference
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-center text-xs">
                    <div>
                      <img
                        src="/bodyfat-male.png"
                        alt="Average male body fat"
                        className="rounded-md"
                      />
                      <p className="mt-1 text-zinc-600">Avg male</p>
                    </div>

                    <div>
                      <img
                        src="/bodyfat-female.png"
                        alt="Average female body fat"
                        className="rounded-md"
                      />
                      <p className="mt-1 text-zinc-600">Avg female</p>
                    </div>
                  </div>

                  <p className="mt-2 text-[11px] text-zinc-400">
                    Visual reference only — estimates are fine.
                  </p>
                </div>
              )}
              {formData.body_fat && (
                <span className="pointer-events-none absolute right-10 top-1/2 -translate-y-1/2 text-md text-zinc-400">
                  %
                </span>
              )}
            </div>

            <Button
              className="w-full bg-red-600 hover:bg-red-700 h-12 rounded-2xl mt-6 text-lg"
              onClick={() => saveUserData(formData)}
            >
              <Save className="w-6 h-6 mr-2" />
              Save Changes
            </Button>

          </CardContent>
        </Card>

        {/* Recovery Settings */}
        <Card className="bg-zinc-900/80 border-zinc-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white text-xl">
              <Settings className="text-red-500" />
              Recovery Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-white">Advanced Food Mode</p>
                <p className="text-xs text-zinc-400 mt-1">
                  Track specific food items with amounts, weights, and units
                </p>
              </div>
              <button
                onClick={() => {
                  const newValue = !storedUserData.advancedFoodMode;
                  saveUserData({ advancedFoodMode: newValue });
                  setStoredUserData({ ...storedUserData, advancedFoodMode: newValue });
                }}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${storedUserData.advancedFoodMode ? "bg-red-600" : "bg-zinc-700"
                  }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${storedUserData.advancedFoodMode ? "translate-x-6" : "translate-x-1"
                    }`}
                />
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Account */}
        <Card className="bg-zinc-900/80 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-white text-xl">Account</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div>
                <p className="text-sm text-zinc-400 mb-1">Username</p>
                <p className="text-white">{user.username}</p>
              </div>

              <div>
                <p className="text-sm text-zinc-400 mb-1">Email</p>
                <p className="text-white">{user.email}</p>
              </div>
            </div>

            <Button
              variant="outline"
              className="w-full border-red-600 text-red-600 hover:bg-red-600 hover:text-white h-12 rounded-2xl"
              onClick={() => {
                localStorage.clear();          // remove user session data
                router.push("/sign-in");       // or "/login" if that’s your route
              }}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Log Out
            </Button>

          </CardContent>
        </Card>
      </div>

      {showCropModal && selectedImage && (
        <ImageCropModal
          imageSrc={selectedImage}
          onCancel={handleCropCancel}
          onSave={handleCropSave}
        />
      )}
    </div>
  );
}

