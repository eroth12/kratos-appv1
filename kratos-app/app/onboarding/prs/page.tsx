"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { saveUserData } from "@/lib/userStorage";

const prSchema = z.object({
  benchPR: z.string().optional(),
  benchGoal: z.string().optional(),
  squatPR: z.string().optional(),
  squatGoal: z.string().optional(),
  deadliftPR: z.string().optional(),
  deadliftGoal: z.string().optional(),
});

type PRFormData = z.infer<typeof prSchema>;

export default function PRsPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit } = useForm<PRFormData>({
    resolver: zodResolver(prSchema),
  });

  const onSubmit = async (data: PRFormData) => {
    setIsSubmitting(true);

    saveUserData({
      benchPR: data.benchPR || "",
      benchGoal: data.benchGoal || "",
      squatPR: data.squatPR || "",
      squatGoal: data.squatGoal || "",
      deadliftPR: data.deadliftPR || "",
      deadliftGoal: data.deadliftGoal || "",
    });

    router.push("/onboarding/avatar");
  };

  const handleSkip = () => {
    router.push("/onboarding/avatar");
  };

  return (
    <div className="min-h-screen bg-black text-white p-6 flex flex-col">
      <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">Personal Records</h1>
          <p className="text-zinc-400">
            Enter your current PRs and goals (optional)
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Bench */}
          <div className="space-y-2">
            <h2 className="text-xl font-semibold">Bench Press</h2>
            <div className="grid grid-cols-2 gap-4">
              <input
                {...register("benchPR")}
                type="number"
                min="0"
                step="1"
                placeholder="PR (lbs)"
                className="w-full h-14 rounded-xl border border-zinc-700 bg-zinc-800 px-4 text-white text-lg focus:outline-none focus:ring-2 focus:ring-red-600"
              />
              <input
                {...register("benchGoal")}
                type="number"
                min="0"
                step="1"
                placeholder="Goal (lbs)"
                className="w-full h-14 rounded-xl border border-zinc-700 bg-zinc-800 px-4 text-white text-lg focus:outline-none focus:ring-2 focus:ring-red-600"
              />
            </div>
          </div>

          {/* Squat */}
          <div className="space-y-2">
            <h2 className="text-xl font-semibold">Squat</h2>
            <div className="grid grid-cols-2 gap-4">
              <input
                {...register("squatPR")}
                type="number"
                min="0"
                step="1"
                placeholder="PR (lbs)"
                className="w-full h-14 rounded-xl border border-zinc-700 bg-zinc-800 px-4 text-white text-lg focus:outline-none focus:ring-2 focus:ring-red-600"
              />
              <input
                {...register("squatGoal")}
                type="number"
                min="0"
                step="1"
                placeholder="Goal (lbs)"
                className="w-full h-14 rounded-xl border border-zinc-700 bg-zinc-800 px-4 text-white text-lg focus:outline-none focus:ring-2 focus:ring-red-600"
              />
            </div>
          </div>

          {/* Deadlift */}
          <div className="space-y-2">
            <h2 className="text-xl font-semibold">Deadlift</h2>
            <div className="grid grid-cols-2 gap-4">
              <input
                {...register("deadliftPR")}
                type="number"
                min="0"
                step="1"
                placeholder="PR (lbs)"
                className="w-full h-14 rounded-xl border border-zinc-700 bg-zinc-800 px-4 text-white text-lg focus:outline-none focus:ring-2 focus:ring-red-600"
              />
              <input
                {...register("deadliftGoal")}
                type="number"
                min="0"
                step="1"
                placeholder="Goal (lbs)"
                className="w-full h-14 rounded-xl border border-zinc-700 bg-zinc-800 px-4 text-white text-lg focus:outline-none focus:ring-2 focus:ring-red-600"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-16 w-full rounded-full bg-red-600 text-2xl font-semibold hover:bg-red-700 active:bg-red-800 transition disabled:opacity-50"
            >
              Continue
            </button>

            <button
              type="button"
              onClick={handleSkip}
              className="h-12 w-full rounded-full border border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700 transition"
            >
              Skip for now
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
