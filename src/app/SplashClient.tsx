"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function SplashClient() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace("/login");
    }, 1100);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-b from-[#7CC4FA] via-[#CBE9FF] to-[#EAF6FF] relative overflow-hidden">
      <div className="flex-1 flex flex-col items-center justify-center px-4 text-center animate-splash z-10">
        <div className="max-w-md w-full rounded-3xl overflow-hidden shadow-2xl border-2 border-white/80 bg-white">
          <img
            src="/images/hero-banner.png"
            alt="Rajavatar Constructions Business 360"
            className="w-full h-auto object-cover block"
          />
        </div>
        <div className="mt-8 flex items-center gap-2 text-[#08245B] text-xs font-semibold tracking-wider uppercase">
          <span className="w-2 h-2 rounded-full bg-[#FF8500] animate-ping" />
          <span>Loading Enterprise Workspace...</span>
        </div>
      </div>

      {/* Construction skyline & curved bottom */}
      <div className="relative w-full h-36 sm:h-48 shrink-0">
        <svg viewBox="0 0 1440 220" preserveAspectRatio="none" className="w-full h-full">
          <path d="M0,120 C420,20 1020,210 1440,80 L1440,220 L0,220 Z" fill="#08245B" />
          <path d="M0,160 C480,70 980,230 1440,120 L1440,220 L0,220 Z" fill="#FF8500" opacity="0.92" />
        </svg>
      </div>
    </div>
  );
}
