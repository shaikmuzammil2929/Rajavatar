import Link from "next/link";
import { SCREENS_MANIFEST } from "@/data/screensManifest";

export default function ScreensIndexPage() {
  const categories = Array.from(new Set(SCREENS_MANIFEST.map((s) => s.category)));

  return (
    <main className="min-h-[100dvh] bg-[#EAF6FF] text-slate-900">
      <header className="sticky top-0 z-20 bg-gradient-to-r from-[#08245B] to-[#0755AD] text-white px-4 sm:px-6 py-3.5 shadow-md flex items-center justify-between">
        <div>
          <p className="text-[11px] text-sky-200 font-semibold">Rajavatar Business 360</p>
          <h1 className="text-base sm:text-lg font-extrabold">
            Screen Directory ({SCREENS_MANIFEST.length} Pages)
          </h1>
        </div>
        <Link
          href="/login"
          className="px-3.5 py-1.5 rounded-full bg-[#FF8500] text-white text-xs font-bold"
        >
          Back to App
        </Link>
      </header>

      <div className="mx-auto max-w-7xl p-4 sm:p-6 space-y-6">
        {categories.map((cat) => {
          const items = SCREENS_MANIFEST.filter((s) => s.category === cat);
          return (
            <section key={cat}>
              <h2 className="text-sm sm:text-base font-extrabold text-[#08245B] mb-2.5">
                {cat} ({items.length})
              </h2>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-6">
                {items.map((screen) => (
                  <Link
                    key={screen.id}
                    href={screen.route}
                    className="rounded-2xl border border-slate-200 bg-white p-3 text-sm shadow-xs transition hover:border-[#0755AD]"
                  >
                    <div className="font-mono text-[11px] font-bold text-[#0755AD]">
                      #{screen.pageNumber}
                    </div>
                    <div className="truncate font-bold text-[#08245B] text-xs mt-0.5">
                      {screen.title}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
