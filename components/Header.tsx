type HeaderProps = {
  onGenerate?: () => void;
  isLoading?: boolean;
};

export default function Header({
  onGenerate,
  isLoading = false,
}: HeaderProps) {
  return (
    <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-500">
          Study Planning Dashboard
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          Today&apos;s Study Plan
        </h1>

        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Turn a messy study goal into a structured, prioritized plan with clear
          next steps and realistic time estimates.
        </p>
      </div>

      <button
        type="button"
        onClick={onGenerate}
        disabled={isLoading}
        className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? "Generating..." : "Generate Plan"}
      </button>
    </header>
  );
}