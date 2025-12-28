"use client";

import { useRouter } from "next/navigation";

export default function GlobalHeader() {
  const router = useRouter();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-20 bg-black border-b border-zinc-900">
      <div className="h-full flex items-center justify-center">
        <button
          onClick={() => router.push("/profile")}
          className="flex items-center gap-4 hover:opacity-90 transition"
        >
          {/* Logo */}
          <img
            src="/logo/kratos-logo.png"
            alt="Kratos logo"
            className="h-12 w-12 rounded-full object-cover border-2 border-red-600"
          />


          {/* Text */}
          <span className="text-3xl font-extrabold tracking-wide text-red-600">
            KRATOS
          </span>
        </button>
      </div>
    </header>
  );
}
