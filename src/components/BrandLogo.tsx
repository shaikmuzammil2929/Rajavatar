"use client";

export function BrandLogo({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${compact ? "scale-95" : ""}`}>
      {/* Stylized Orange/Black R Building Icon */}
      <svg
        viewBox="0 0 64 64"
        className={compact ? "w-9 h-9 shrink-0" : "w-12 h-12 shrink-0"}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="rGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFB000" />
            <stop offset="100%" stopColor="#FF6B00" />
          </linearGradient>
        </defs>
        <path
          d="M6 6H36C47 6 54 13 54 23C54 31 49 36 42 38L55 58H40L29 39H19V58H6V6Z"
          fill="url(#rGrad)"
        />
        <circle cx="20" cy="18" r="5" fill="#FFF7ED" />
        {/* Building silhouette inside R */}
        <rect x="14" y="34" width="7" height="24" fill="#0F172A" />
        <rect x="23" y="25" width="9" height="33" fill="#0F172A" />
        <polygon points="27.5,14 23,25 32,25" fill="#0F172A" />
        <rect x="34" y="31" width="7" height="27" fill="#0F172A" />
        <rect x="25" y="29" width="2" height="22" fill="#FFFFFF" opacity="0.7" />
        <rect x="29" y="29" width="2" height="22" fill="#FFFFFF" opacity="0.7" />
      </svg>

      <div className="leading-tight">
        <div
          className={`font-extrabold tracking-wide ${
            compact ? "text-sm" : "text-lg sm:text-xl"
          } ${light ? "text-white" : "text-[#DC2626]"}`}
        >
          RAJAVATAR
        </div>
        <div
          className={`font-bold tracking-wider ${
            compact ? "text-[10px]" : "text-xs sm:text-sm"
          } ${light ? "text-amber-300" : "text-[#0755AD]"} border-t ${
            light ? "border-white/30" : "border-[#0755AD]/30"
          } pt-0.5`}
        >
          CONSTRUCTIONS
        </div>
      </div>
    </div>
  );
}

export function Business360Badge() {
  return (
    <div className="flex flex-col items-center mt-1.5">
      <div className="relative inline-flex items-center gap-1.5 px-3">
        <span className="text-2xl sm:text-3xl font-black italic tracking-tight text-[#08245B]">
          Business
        </span>
        <span className="text-2xl sm:text-3xl font-black italic tracking-tight text-[#FF8500]">
          360
        </span>
        <svg className="w-6 h-6 -ml-1 -mt-1 text-[#0755AD]" viewBox="0 0 24 24" fill="none">
          <path
            d="M4 4C14 2 22 8 18 18C16 21 12 22 9 22"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <p className="text-[11px] sm:text-xs font-medium text-slate-700 tracking-wide mt-0.5">
        Project • People • Purchase • Finance • Operations
      </p>
    </div>
  );
}
