export default function TopNav() {
  return (
    <nav className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-4 shadow-sm md:flex-row md:items-center md:justify-between">
      <div>
        <p className="text-sm font-semibold tracking-tight text-slate-900">
          StudyFlow AI
        </p>
        <p className="text-xs text-slate-500">Planning Workspace</p>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
        <span className="rounded-lg bg-slate-100 px-3 py-2 font-medium text-slate-900">
          Dashboard
        </span>
        <span className="rounded-lg px-3 py-2 hover:bg-slate-50">
          Tasks
        </span>
        <span className="rounded-lg px-3 py-2 hover:bg-slate-50">
          Schedule
        </span>
        <span className="rounded-lg px-3 py-2 hover:bg-slate-50">
          Settings
        </span>
      </div>
    </nav>
  );
}