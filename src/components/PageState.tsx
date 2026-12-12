"use client";

export function PageLoading({ text = "Loading..." }: { text?: string }) {
  return (
    <div className="min-h-screen bg-[#EAF6FF] flex items-center justify-center p-4">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 rounded-full border-4 border-[#0755AD]/25 border-t-[#0755AD] animate-spin" />
        <div className="text-sm font-bold text-[#08245B]">{text}</div>
      </div>
    </div>
  );
}

export function PageError({
  error,
  onRetry,
  onBackToLogin,
}: {
  error: string;
  onRetry: () => void;
  onBackToLogin: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#EAF6FF] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-6 shadow-md max-w-sm w-full text-center space-y-3">
        <div className="text-rose-600 font-extrabold text-base">Unable to Load Page</div>
        <p className="text-xs text-slate-600">{error}</p>
        <div className="flex gap-2 justify-center">
          <button
            onClick={onRetry}
            className="px-4 py-2 rounded-full bg-[#0755AD] text-white text-xs font-bold cursor-pointer"
          >
            Retry
          </button>
          <button
            onClick={onBackToLogin}
            className="px-4 py-2 rounded-full bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
          >
            Back to Login
          </button>
        </div>
      </div>
    </div>
  );
}
