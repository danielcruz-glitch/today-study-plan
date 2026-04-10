"use client";

import EmptyState from "@/components/EmptyState";
import Header from "@/components/Header";
import MetricCard from "@/components/MetricCard";
import PlanCard from "@/components/PlanCard";
import StudyDaysCard from "../components/StudyDaysCard";
import SummaryPanel from "@/components/SummaryPanel";
import TaskCard from "@/components/TaskCard";
import TopNav from "@/components/TopNav";
import { useEffect, useMemo, useState } from "react";

type PriorityLevel = "High" | "Medium" | "Low";
type TaskStatus = "Not Started" | "In Progress" | "Done";

type StudyTask = {
  id: number;
  title: string;
  priority: PriorityLevel;
  estimatedMinutes: number;
  status: TaskStatus;
};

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

type ScheduledTask = StudyTask & {
  scheduledDay: StudyDayName;
  scheduledWeek: number;
  scheduleLabel: string;
  planOrder: number;
};

type AiTask = {
  title: string;
  priority: PriorityLevel;
  estimatedMinutes: number;
};

const TASKS_STORAGE_KEY = "study-planner-tasks";
const STUDY_PLAN_STORAGE_KEY = "study-planner-study-plan";
const STUDY_DAYS_STORAGE_KEY = "study-planner-study-days";
const DAILY_MINUTES_STORAGE_KEY = "study-planner-daily-minutes";

const DEFAULT_STUDY_DAYS: StudyDaySelection[] = [
  { day: "Monday", selected: false },
  { day: "Tuesday", selected: false },
  { day: "Wednesday", selected: false },
  { day: "Thursday", selected: false },
  { day: "Friday", selected: false },
  { day: "Saturday", selected: false },
  { day: "Sunday", selected: false },
];

export default function HomePage() {
  const [taskInput, setTaskInput] = useState("");
  const [priority, setPriority] = useState<PriorityLevel>("Medium");
  const [estimatedMinutes, setEstimatedMinutes] = useState("");
  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [studyPlan, setStudyPlan] = useState<ScheduledTask[]>([]);
  const [error, setError] = useState("");
  const [hasLoaded, setHasLoaded] = useState(false);

  const [studyGoalInput, setStudyGoalInput] = useState("");
  const [isBreakingDown, setIsBreakingDown] = useState(false);
  const [aiMessage, setAiMessage] = useState("");

  const [studyDays, setStudyDays] =
    useState<StudyDaySelection[]>(DEFAULT_STUDY_DAYS);
  const [dailyStudyMinutes, setDailyStudyMinutes] = useState("");

  useEffect(() => {
    const savedTasks = localStorage.getItem(TASKS_STORAGE_KEY);
    const savedStudyPlan = localStorage.getItem(STUDY_PLAN_STORAGE_KEY);
    const savedStudyDays = localStorage.getItem(STUDY_DAYS_STORAGE_KEY);
    const savedDailyMinutes = localStorage.getItem(DAILY_MINUTES_STORAGE_KEY);

    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    }

    if (savedStudyPlan) {
      setStudyPlan(JSON.parse(savedStudyPlan));
    }

    if (savedStudyDays) {
      setStudyDays(JSON.parse(savedStudyDays));
    }

    if (savedDailyMinutes) {
      setDailyStudyMinutes(savedDailyMinutes);
    }

    setHasLoaded(true);
  }, []);

  useEffect(() => {
    if (!hasLoaded) return;
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks, hasLoaded]);

  useEffect(() => {
    if (!hasLoaded) return;
    localStorage.setItem(STUDY_PLAN_STORAGE_KEY, JSON.stringify(studyPlan));
  }, [studyPlan, hasLoaded]);

  useEffect(() => {
    if (!hasLoaded) return;
    localStorage.setItem(STUDY_DAYS_STORAGE_KEY, JSON.stringify(studyDays));
  }, [studyDays, hasLoaded]);

  useEffect(() => {
    if (!hasLoaded) return;
    localStorage.setItem(DAILY_MINUTES_STORAGE_KEY, dailyStudyMinutes);
  }, [dailyStudyMinutes, hasLoaded]);

  function buildPlan(taskList: StudyTask[]) {
    const selectedDays = studyDays.filter((day) => day.selected);
    const parsedDailyMinutes = Number(dailyStudyMinutes);

    if (selectedDays.length === 0) {
      setStudyPlan([]);
      setError("Please select at least one study day.");
      return;
    }

    if (
      !dailyStudyMinutes ||
      Number.isNaN(parsedDailyMinutes) ||
      parsedDailyMinutes <= 0
    ) {
      setStudyPlan([]);
      setError("Please enter a valid daily study minutes amount.");
      return;
    }

    const impossibleTask = taskList.find(
      (task) => task.estimatedMinutes > parsedDailyMinutes
    );

    if (impossibleTask) {
      setStudyPlan([]);
      setError(
        `The task "${impossibleTask.title}" is longer than your daily study limit of ${parsedDailyMinutes} minutes. Increase the daily minutes or shorten that task.`
      );
      return;
    }

    const priorityOrder: Record<PriorityLevel, number> = {
      High: 1,
      Medium: 2,
      Low: 3,
    };

    const sortedTasks = [...taskList].sort((a, b) => {
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }

      return a.estimatedMinutes - b.estimatedMinutes;
    });

    const scheduledTasks: ScheduledTask[] = [];
    let currentTaskIndex = 0;
    let globalPlanOrder = 1;
    let weekNumber = 1;

    while (currentTaskIndex < sortedTasks.length) {
      for (const day of selectedDays) {
        let remainingMinutesForDay = parsedDailyMinutes;

        while (currentTaskIndex < sortedTasks.length) {
          const task = sortedTasks[currentTaskIndex];

          if (task.estimatedMinutes <= remainingMinutesForDay) {
            scheduledTasks.push({
              ...task,
              scheduledDay: day.day,
              scheduledWeek: weekNumber,
              scheduleLabel: `Week ${weekNumber} - ${day.day}`,
              planOrder: globalPlanOrder,
            });

            remainingMinutesForDay -= task.estimatedMinutes;
            currentTaskIndex += 1;
            globalPlanOrder += 1;
          } else {
            break;
          }
        }

        if (currentTaskIndex >= sortedTasks.length) {
          break;
        }
      }

      weekNumber += 1;
    }

    setStudyPlan(scheduledTasks);
    setError("");
  }

  function handleAddTask() {
    setError("");
    setAiMessage("");

    const cleanedTask = taskInput.trim();
    const parsedEstimatedMinutes = Number(estimatedMinutes);

    if (!cleanedTask) {
      setError("Please enter a study task before adding it.");
      return;
    }

    if (
      !estimatedMinutes ||
      Number.isNaN(parsedEstimatedMinutes) ||
      parsedEstimatedMinutes <= 0
    ) {
      setError("Please enter a valid estimated number of minutes for the task.");
      return;
    }

    const newTask: StudyTask = {
      id: Date.now(),
      title: cleanedTask,
      priority,
      estimatedMinutes: parsedEstimatedMinutes,
      status: "Not Started",
    };

    const updatedTasks = [...tasks, newTask];
    setTasks(updatedTasks);

    setTaskInput("");
    setPriority("Medium");
    setEstimatedMinutes("");
  }

  function handleDeleteTask(id: number) {
    const updatedTasks = tasks.filter((task) => task.id !== id);
    setTasks(updatedTasks);

    if (updatedTasks.length === 0) {
      setStudyPlan([]);
      return;
    }

    buildPlan(updatedTasks);
  }

  function handleStatusChange(id: number, newStatus: TaskStatus) {
    const updatedTasks = tasks.map((task) =>
      task.id === id ? { ...task, status: newStatus } : task
    );

    setTasks(updatedTasks);

    const updatedStudyPlan = studyPlan.map((task) =>
      task.id === id ? { ...task, status: newStatus } : task
    );

    setStudyPlan(updatedStudyPlan);
  }

  function handleToggleStudyDay(dayName: StudyDayName) {
    setStudyDays((prev) =>
      prev.map((day) =>
        day.day === dayName ? { ...day, selected: !day.selected } : day
      )
    );
  }

  async function handleAiBreakdown() {
    setError("");
    setAiMessage("");

    const cleanedGoal = studyGoalInput.trim();

    if (!cleanedGoal) {
      setError("Please enter a study goal for the AI to break down.");
      return;
    }

    try {
      setIsBreakingDown(true);

      const response = await fetch("/api/breakdown", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          studyGoal: cleanedGoal,
        }),
      });

      const rawText = await response.text();
      let data: any = null;

      try {
        data = JSON.parse(rawText);
      } catch {
        console.error("Non-JSON server response:", rawText);
        setError(
          "The server returned HTML instead of JSON. Check the terminal for the real error."
        );
        return;
      }

      if (!response.ok) {
        console.error("AI ERROR:", data);
        setError(data.error || "AI breakdown failed.");
        return;
      }

      const aiTasks: AiTask[] = data.tasks;

      const newTasks: StudyTask[] = aiTasks.map((task, index) => ({
        id: Date.now() + index,
        title: task.title,
        priority: task.priority,
        estimatedMinutes: task.estimatedMinutes,
        status: "Not Started",
      }));

      const updatedTasks = [...tasks, ...newTasks];
      setTasks(updatedTasks);

      setAiMessage(
        "AI tasks added successfully. Now choose your study days and generate the schedule."
      );
      setStudyGoalInput("");
    } catch (err) {
      console.error(err);
      setError("Something went wrong while contacting the AI.");
    } finally {
      setIsBreakingDown(false);
    }
  }

  function generatePlan() {
    setError("");

    if (tasks.length === 0) {
      setError("Please add at least one study task first.");
      return;
    }

    buildPlan(tasks);
  }

  function handleClearAll() {
    setTasks([]);
    setStudyPlan([]);
    setTaskInput("");
    setEstimatedMinutes("");
    setPriority("Medium");
    setStudyGoalInput("");
    setError("");
    setAiMessage("");
    setStudyDays(DEFAULT_STUDY_DAYS);
    setDailyStudyMinutes("");

    localStorage.removeItem(TASKS_STORAGE_KEY);
    localStorage.removeItem(STUDY_PLAN_STORAGE_KEY);
    localStorage.removeItem(STUDY_DAYS_STORAGE_KEY);
    localStorage.removeItem(DAILY_MINUTES_STORAGE_KEY);
  }

  function handleExportPDF() {
    if (studyPlan.length === 0) {
      alert("No study schedule to export.");
      return;
    }

    const { jsPDF } = require("jspdf");
    const doc = new jsPDF();

    let y = 20;

    doc.setFontSize(16);
    doc.text("Study Schedule", 14, y);
    y += 10;

    Object.entries(groupedStudyPlan).forEach(([label, dayTasks]) => {
      doc.setFontSize(13);
      doc.text(label, 14, y);
      y += 8;

      doc.setFontSize(10);

      dayTasks.forEach((task) => {
        doc.text(
          `Step ${task.planOrder}: ${task.title} | ${task.estimatedMinutes} min | ${task.priority}`,
          14,
          y
        );
        y += 7;

        if (y > 270) {
          doc.addPage();
          y = 20;
        }
      });

      y += 4;
    });

    doc.save("study-schedule.pdf");
  }

  const totalEstimatedMinutes = useMemo(() => {
    return tasks.reduce((sum, task) => sum + task.estimatedMinutes, 0);
  }, [tasks]);

  const selectedDaysCount = useMemo(() => {
    return studyDays.filter((day) => day.selected).length;
  }, [studyDays]);

  const parsedDailyMinutes = Number(dailyStudyMinutes);

  const totalAvailableMinutes = useMemo(() => {
    if (
      !dailyStudyMinutes ||
      Number.isNaN(parsedDailyMinutes) ||
      parsedDailyMinutes <= 0
    ) {
      return 0;
    }

    return selectedDaysCount * parsedDailyMinutes;
  }, [dailyStudyMinutes, parsedDailyMinutes, selectedDaysCount]);

  const remainingMinutes = totalAvailableMinutes - totalEstimatedMinutes;
  const isOverbooked = remainingMinutes < 0;

  const planStatus =
    tasks.length === 0
      ? "No Plan Yet"
      : totalAvailableMinutes === 0
      ? "No Plan Yet"
      : parsedDailyMinutes > 0 &&
        tasks.some((task) => task.estimatedMinutes > parsedDailyMinutes)
      ? "Overloaded"
      : selectedDaysCount === 0
      ? "No Plan Yet"
      : selectedDaysCount === 1 && totalEstimatedMinutes > totalAvailableMinutes
      ? "Extends to More Weeks"
      : remainingMinutes < 0
      ? "Extends to More Weeks"
      : remainingMinutes <= 30
      ? "Tight Schedule"
      : "Best for Today";

  const groupedStudyPlan = useMemo(() => {
    return studyPlan.reduce<Record<string, ScheduledTask[]>>((acc, task) => {
      if (!acc[task.scheduleLabel]) {
        acc[task.scheduleLabel] = [];
      }

      acc[task.scheduleLabel].push(task);
      return acc;
    }, {});
  }, [studyPlan]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-7xl">
        <TopNav />

        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <Header onGenerate={handleAiBreakdown} isLoading={isBreakingDown} />

          <div className="mt-4 flex flex-wrap justify-end gap-3">
            <button
              onClick={handleExportPDF}
              className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Export PDF
            </button>

            <button
              onClick={handleClearAll}
              className="rounded-xl border border-red-200 px-4 py-3 text-sm font-medium text-red-700 transition hover:bg-red-50"
            >
              Clear All
            </button>
          </div>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <MetricCard
            label="Total Tasks"
            value={tasks.length.toString()}
            subtext="Tasks currently in your plan"
          />

          <MetricCard
            label="Total Study Time"
            value={`${totalEstimatedMinutes} min`}
            subtext="Combined estimated task duration"
          />

          <MetricCard
            label="Status"
            value={planStatus}
            subtext="Uses the same daily minutes across all selected days"
          />
        </div>

        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">
            AI Task Breakdown
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Type one messy study goal and let AI turn it into clear tasks.
          </p>

          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Study Goal
              </label>
              <textarea
                value={studyGoalInput}
                onChange={(e) => setStudyGoalInput(e.target.value)}
                placeholder="Example: Study JavaScript, review notes, and practice Git before class tomorrow"
                rows={4}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-slate-500"
              />
            </div>

            <button
              onClick={handleAiBreakdown}
              disabled={isBreakingDown}
              className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isBreakingDown ? "Breaking Down Goal..." : "Break Down with AI"}
            </button>

            {aiMessage && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                {aiMessage}
              </div>
            )}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">
              1. Add Study Tasks
            </h2>

            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Study Task
                </label>
                <input
                  type="text"
                  value={taskInput}
                  onChange={(e) => setTaskInput(e.target.value)}
                  placeholder="Example: Review JavaScript functions"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-slate-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-slate-500"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Estimated Minutes
                </label>
                <input
                  type="number"
                  min="1"
                  value={estimatedMinutes}
                  onChange={(e) => setEstimatedMinutes(e.target.value)}
                  placeholder="Example: 45"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-slate-500"
                />
              </div>

              <button
                onClick={handleAddTask}
                className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                Add Task
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="mt-6">
              <h3 className="text-lg font-semibold text-slate-900">Task List</h3>

              {tasks.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">No tasks added yet.</p>
              ) : (
                <div className="mt-3 space-y-4">
                  {tasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      id={task.id}
                      title={task.title}
                      priority={task.priority}
                      estimatedMinutes={task.estimatedMinutes}
                      status={task.status}
                      onDelete={handleDeleteTask}
                      onStatusChange={handleStatusChange}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">
              3. Build Study Schedule
            </h2>

            <div className="mt-4 space-y-4">
              <button
                onClick={generatePlan}
                className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                Generate Study Schedule
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="font-medium text-slate-900">
                  Total Estimated Task Time: {totalEstimatedMinutes} minutes
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Selected Study Days: {selectedDaysCount}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Daily Study Minutes: {dailyStudyMinutes || 0}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  One-Week Capacity: {totalAvailableMinutes} minutes
                </p>
                <p
                  className={`mt-1 text-sm font-medium ${
                    planStatus === "Overloaded"
                      ? "text-red-600"
                      : planStatus === "Tight Schedule"
                      ? "text-amber-700"
                      : planStatus === "Extends to More Weeks"
                      ? "text-blue-700"
                      : "text-emerald-700"
                  }`}
                >
                  {selectedDaysCount > 0 && parsedDailyMinutes > 0
                    ? tasks.some((task) => task.estimatedMinutes > parsedDailyMinutes)
                      ? "At least one task is longer than your daily study limit."
                      : remainingMinutes < 0
                      ? `This workload exceeds one week by ${Math.abs(
                          remainingMinutes
                        )} minutes, so the schedule continues into later weeks.`
                      : `You have ${remainingMinutes} minutes remaining within one week of selected study days.`
                    : "Select study days and enter one daily minutes amount to build your schedule."}
                </p>
              </div>

              <h3 className="text-lg font-semibold text-slate-900">
                Study Schedule
              </h3>

              {studyPlan.length === 0 ? (
                <EmptyState
                  title="No study schedule yet"
                  description="Add tasks, choose study days, enter one daily minutes amount, and generate a schedule to see your plan here."
                />
              ) : (
                <div className="space-y-6">
                  {Object.entries(groupedStudyPlan).map(([label, dayTasks]) => (
                    <div key={label}>
                      <h4 className="mb-3 text-lg font-semibold text-slate-900">
                        {label}
                      </h4>

                      <div className="space-y-4">
                        {dayTasks.map((task) => (
                          <PlanCard
  key={`${task.id}-${task.scheduleLabel}`}
  id={task.id}
  planOrder={task.planOrder}
  title={task.title}
  timeLabel={`${dailyStudyMinutes} minutes available this day`}
  priority={task.priority}
  estimatedMinutes={task.estimatedMinutes}
  status={task.status}
  onStatusChange={handleStatusChange}
/>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="mt-6">
          <StudyDaysCard
            studyDays={studyDays}
            dailyStudyMinutes={dailyStudyMinutes}
            onToggleDay={handleToggleStudyDay}
            onChangeDailyMinutes={setDailyStudyMinutes}
          />
        </div>

        <SummaryPanel
          totalTasks={tasks.length}
          totalMinutes={totalEstimatedMinutes}
          remainingMinutes={remainingMinutes}
          planStatus={planStatus}
        />
      </div>
    </main>
  );
}