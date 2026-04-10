type PriorityLevel = "High" | "Medium" | "Low";
type TaskStatus = "Not Started" | "In Progress" | "Done";

type TaskCardProps = {
  id: number;
  title: string;
  priority: PriorityLevel;
  estimatedMinutes: number;
  status: TaskStatus;
  onDelete: (id: number) => void;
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

export default function TaskCard({
  id,
  title,
  priority,
  estimatedMinutes,
  status,
  onDelete,
  onStatusChange,
}: TaskCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-base font-semibold text-slate-900">{title}</p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getPriorityClasses(
                priority
              )}`}
            >
              {priority}
            </span>

            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600">
              {estimatedMinutes} min
            </span>
          </div>
        </div>

        <button
          onClick={() => onDelete(id)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Delete
        </button>
      </div>

      <div className="mt-4">
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Status
        </label>

        <select
          value={status}
          onChange={(e) => onStatusChange(id, e.target.value as TaskStatus)}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-slate-500"
        >
          <option value="Not Started">Not Started</option>
          <option value="In Progress">In Progress</option>
          <option value="Done">Done</option>
        </select>
      </div>
    </div>
  );
}