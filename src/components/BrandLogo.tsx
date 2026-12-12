"use client";

export function BrandLogo({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  if (light) {
    return (
      <div className={`inline-flex items-center gap-2.5 select-none ${compact ? "" : "py-0.5"}`}>
        {/* Sharp Gold & White Architectural Building Icon */}
        <svg
          viewBox="0 0 40 40"
          className={compact ? "w-8 h-8 shrink-0" : "w-10 h-10 shrink-0"}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="2" y="2" width="36" height="36" rx="10" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
          <path d="M12 31V16L19 10L26 16V31H12Z" fill="#FFFFFF" fillOpacity="0.95" />
          <path d="M23 31V19L29 15V31H23Z" fill="#FFB000" />
          <rect x="16" y="18" width="2.5" height="3" rx="0.5" fill="#08245B" />
          <rect x="20" y="18" width="2.5" height="3" rx="0.5" fill="#08245B" />
          <rect x="16" y="23" width="2.5" height="3" rx="0.5" fill="#08245B" />
          <rect x="20" y="23" width="2.5" height="3" rx="0.5" fill="#08245B" />
          <circle cx="11.5" cy="11.5" r="2.5" fill="#FF8500" />
        </svg>

        <div className="leading-none">
          <div className="font-extrabold tracking-wider text-sm sm:text-base text-white">
            RAJAVATAR
          </div>
          <div className="font-bold tracking-[0.16em] text-[9px] sm:text-[10px] text-amber-300 mt-0.5">
            CONSTRUCTIONS
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center select-none">
      <img
        src="/images/rajavatar-logo.png"
        alt="Rajavatar Constructions"
        className={compact ? "h-9 w-auto object-contain" : "h-12 w-auto object-contain"}
      />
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
