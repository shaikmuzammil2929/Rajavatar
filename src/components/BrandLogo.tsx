"use client";

export function BrandLogo({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  return (
    <div
      className={`inline-flex items-center select-none ${
        light ? "bg-white/95 px-2.5 py-1 rounded-xl shadow-sm" : ""
      }`}
    >
      <img
        src="/images/rajavatar-logo.png"
        alt="Rajavatar Constructions"
        className={compact ? "h-8 w-auto object-contain" : "h-12 w-auto object-contain"}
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
