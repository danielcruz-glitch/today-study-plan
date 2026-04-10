type StudyDayName =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

type StudyDaySelection = {
  day: StudyDayName;
  selected: boolean;
};

type StudyDaysCardProps = {
  studyDays: StudyDaySelection[];
  dailyStudyMinutes: string;
  onToggleDay: (day: StudyDayName) => void;
  onChangeDailyMinutes: (minutes: string) => void;
};

export default function StudyDaysCard({
  studyDays,
  dailyStudyMinutes,
  onToggleDay,
  onChangeDailyMinutes,
}: StudyDaysCardProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">
        2. Choose Study Days
      </h2>

      <p className="mt-2 text-sm text-slate-600">
        Select the days you want to study and enter one daily minutes amount.
        The same minutes value will be applied to every selected day.
      </p>

      <div className="mt-4">
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Daily Study Minutes
        </label>
        <input
          type="number"
          min="1"
          value={dailyStudyMinutes}
          onChange={(e) => onChangeDailyMinutes(e.target.value)}
          placeholder="Example: 60"
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-slate-500"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {studyDays.map((studyDay) => (
          <label
            key={studyDay.day}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
          >
            <input
              type="checkbox"
              checked={studyDay.selected}
              onChange={() => onToggleDay(studyDay.day)}
              className="h-4 w-4"
            />
            <span className="text-sm font-medium text-slate-900">
              {studyDay.day}
            </span>
          </label>
        ))}
      </div>
    </section>
  );
}