type PriorityLevel = "High" | "Medium" | "Low";
type TaskStatus = "Not Started" | "In Progress" | "Done";

type PlanCardProps = {
  id: number;
  planOrder: number;
  title: string;
  timeLabel?: string;
  priority: PriorityLevel;
  estimatedMinutes: number;
  status: TaskStatus;
  onStatusChange: (id: number, status: TaskStatus) => void;
};

function getPriorityClasses(priority: PriorityLevel) {
  switch (priority) {
    case "High":
      return "border-red-200 bg-red-50 text-red-700";
    case "Medium":
      return "border-amber-200 bg-amber-50 text-amber-700";
    case "Low":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    default:
      return "border-slate-200 bg-slate-50 text-slate-700";
  }
}

function getStatusClasses(status: TaskStatus) {
  switch (status) {
    case "Done":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "In Progress":
      return "border-blue-200 bg-blue-50 text-blue-700";
    case "Not Started":
    default:
      return "border-slate-200 bg-slate-50 text-slate-700";
  }
}

export default function PlanCard({
  id,
  planOrder,
  title,
  timeLabel = "Scheduled",
  priority,
  estimatedMinutes,
  status,
  onStatusChange,
}: PlanCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-slate-500">
            Step {planOrder}
          </p>

          <h4 className="mt-1 text-base font-semibold text-slate-900">
            {title}
          </h4>

          <p className="mt-2 text-sm text-slate-600">{timeLabel}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getPriorityClasses(
              priority
            )}`}
          >
            {priority}
          </span>

          <span
            className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusClasses(
              status
            )}`}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Estimated Time
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-900">
            {estimatedMinutes} minutes
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Current Status
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-900">{status}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={() => onStatusChange(id, "In Progress")}
          className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 transition hover:bg-blue-100"
        >
          Start
        </button>

        <button
          onClick={() => onStatusChange(id, "Done")}
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-100"
        >
          Mark Done
        </button>

        <button
          onClick={() => onStatusChange(id, "Not Started")}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Reset
        </button>
      </div>
    </div>
  );
}