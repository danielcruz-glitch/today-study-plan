type SummaryPanelProps = {
  totalTasks: number;
  totalMinutes: number;
  remainingMinutes: number;
  planStatus: string;
};

export default function SummaryPanel({
  totalTasks,
  totalMinutes,
  remainingMinutes,
  planStatus,
}: SummaryPanelProps) {
  function getRecommendation() {
    if (planStatus === "No Plan Yet") {
      return "Start by adding a few focused tasks to build your study plan.";
    }

    if (planStatus === "Overloaded") {
      return "Reduce your workload or increase available time to avoid burnout.";
    }

    if (planStatus === "Tight Schedule") {
      return "You’re cutting it close. Consider shortening or prioritizing tasks.";
    }

    return "Your plan looks balanced and achievable. Stay consistent and focused.";
  }

  function getStatusColor() {
    switch (planStatus) {
      case "Overloaded":
        return "text-red-600";
      case "Tight Schedule":
        return "text-amber-600";
      case "Best for Today":
        return "text-emerald-600";
      default:
        return "text-slate-600";
    }
  }

  return (
    <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">
        Plan Summary & Insights
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        A quick interpretation of your current study plan.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">
            Tasks
          </p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            {totalTasks}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">
            Total Time
          </p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            {totalMinutes} min
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">
            Remaining
          </p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            {remainingMinutes} min
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <p className="text-sm font-medium text-slate-700">Status</p>
        <p className={`mt-1 text-lg font-semibold ${getStatusColor()}`}>
          {planStatus}
        </p>
      </div>

      <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-sm font-medium text-slate-700">Recommendation</p>
        <p className="mt-1 text-sm text-slate-600">
          {getRecommendation()}
        </p>
      </div>
    </div>
  );
}