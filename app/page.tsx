"use client";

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

type PlannedTask = StudyTask & {
  planOrder: number;
  startTime: string;
  endTime: string;
};

type AiTask = {
  title: string;
  priority: PriorityLevel;
  estimatedMinutes: number;
};

const TASKS_STORAGE_KEY = "study-planner-tasks";
const AVAILABLE_MINUTES_STORAGE_KEY = "study-planner-available-minutes";
const STUDY_PLAN_STORAGE_KEY = "study-planner-study-plan";
const START_TIME_STORAGE_KEY = "study-planner-start-time";

export default function HomePage() {
  const [taskInput, setTaskInput] = useState("");
  const [availableMinutes, setAvailableMinutes] = useState("");
  const [priority, setPriority] = useState<PriorityLevel>("Medium");
  const [estimatedMinutes, setEstimatedMinutes] = useState("");
  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [studyPlan, setStudyPlan] = useState<PlannedTask[]>([]);
  const [error, setError] = useState("");
  const [hasLoaded, setHasLoaded] = useState(false);

  const [studyGoalInput, setStudyGoalInput] = useState("");
  const [isBreakingDown, setIsBreakingDown] = useState(false);
  const [aiMessage, setAiMessage] = useState("");
  const [studyStartTime, setStudyStartTime] = useState("18:00");

  useEffect(() => {
    const savedTasks = localStorage.getItem(TASKS_STORAGE_KEY);
    const savedAvailableMinutes = localStorage.getItem(
      AVAILABLE_MINUTES_STORAGE_KEY
    );
    const savedStudyPlan = localStorage.getItem(STUDY_PLAN_STORAGE_KEY);
    const savedStartTime = localStorage.getItem(START_TIME_STORAGE_KEY);

    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    }

    if (savedAvailableMinutes) {
      setAvailableMinutes(savedAvailableMinutes);
    }

    if (savedStudyPlan) {
      setStudyPlan(JSON.parse(savedStudyPlan));
    }

    if (savedStartTime) {
      setStudyStartTime(savedStartTime);
    }

    setHasLoaded(true);
  }, []);

  useEffect(() => {
    if (!hasLoaded) return;
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks, hasLoaded]);

  useEffect(() => {
    if (!hasLoaded) return;
    localStorage.setItem(AVAILABLE_MINUTES_STORAGE_KEY, availableMinutes);
  }, [availableMinutes, hasLoaded]);

  useEffect(() => {
    if (!hasLoaded) return;
    localStorage.setItem(STUDY_PLAN_STORAGE_KEY, JSON.stringify(studyPlan));
  }, [studyPlan, hasLoaded]);

  useEffect(() => {
    if (!hasLoaded) return;
    localStorage.setItem(START_TIME_STORAGE_KEY, studyStartTime);
  }, [studyStartTime, hasLoaded]);

  function formatTime(totalMinutes: number) {
    const hours = Math.floor(totalMinutes / 60) % 24;
    const minutes = totalMinutes % 60;
    const suffix = hours >= 12 ? "PM" : "AM";
    const twelveHour = hours % 12 === 0 ? 12 : hours % 12;

    return `${twelveHour}:${minutes.toString().padStart(2, "0")} ${suffix}`;
  }

  function convertTimeStringToMinutes(timeString: string) {
    const [hours, minutes] = timeString.split(":").map(Number);
    return hours * 60 + minutes;
  }

  function buildPlan(taskList: StudyTask[]) {
    const totalAvailableMinutes = Number(availableMinutes);

    if (
      !availableMinutes ||
      Number.isNaN(totalAvailableMinutes) ||
      totalAvailableMinutes <= 0
    ) {
      setStudyPlan([]);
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

    let currentTimeInMinutes = convertTimeStringToMinutes(studyStartTime);

    const plannedTasks: PlannedTask[] = sortedTasks.map((task, index) => {
      const startTime = formatTime(currentTimeInMinutes);
      const endTime = formatTime(currentTimeInMinutes + task.estimatedMinutes);

      const plannedTask: PlannedTask = {
        ...task,
        planOrder: index + 1,
        startTime,
        endTime,
      };

      currentTimeInMinutes += task.estimatedMinutes;
      return plannedTask;
    });

    setStudyPlan(plannedTasks);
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
    buildPlan(updatedTasks);

    setTaskInput("");
    setPriority("Medium");
    setEstimatedMinutes("");
  }

  function handleDeleteTask(id: number) {
    const updatedTasks = tasks.filter((task) => task.id !== id);
    setTasks(updatedTasks);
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
      buildPlan(updatedTasks);

      setAiMessage("AI tasks added and study plan updated.");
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

    const totalAvailableMinutes = Number(availableMinutes);

    if (
      !availableMinutes ||
      Number.isNaN(totalAvailableMinutes) ||
      totalAvailableMinutes <= 0
    ) {
      setError("Please enter a valid number of available study minutes.");
      return;
    }

    buildPlan(tasks);
  }

  function handleClearAll() {
    setTasks([]);
    setStudyPlan([]);
    setAvailableMinutes("");
    setTaskInput("");
    setEstimatedMinutes("");
    setPriority("Medium");
    setStudyGoalInput("");
    setError("");
    setAiMessage("");
    setStudyStartTime("18:00");

    localStorage.removeItem(TASKS_STORAGE_KEY);
    localStorage.removeItem(AVAILABLE_MINUTES_STORAGE_KEY);
    localStorage.removeItem(STUDY_PLAN_STORAGE_KEY);
    localStorage.removeItem(START_TIME_STORAGE_KEY);
  }

  const totalEstimatedMinutes = useMemo(() => {
    return tasks.reduce((sum, task) => sum + task.estimatedMinutes, 0);
  }, [tasks]);

  const remainingMinutes = useMemo(() => {
    const available = Number(availableMinutes);
    if (!availableMinutes || Number.isNaN(available)) return 0;
    return available - totalEstimatedMinutes;
  }, [availableMinutes, totalEstimatedMinutes]);

  const isOverbooked = remainingMinutes < 0;

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Today&apos;s Study Plan Builder
              </h1>
              <p className="mt-2 text-gray-600">
                Add your study tasks, estimate how long each will take, and build a
                realistic plan for today.
              </p>
            </div>

            <button
              onClick={handleClearAll}
              className="rounded-xl border border-red-300 px-4 py-3 text-sm font-medium text-red-700 hover:bg-red-50"
            >
              Clear All
            </button>
          </div>
        </div>

        <div className="mb-6 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900">
            AI Task Breakdown
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Type one messy study goal and let AI turn it into clear tasks.
          </p>

          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Study Goal
              </label>
              <textarea
                value={studyGoalInput}
                onChange={(e) => setStudyGoalInput(e.target.value)}
                placeholder="Example: Study JavaScript, review notes, and practice Git before class tomorrow"
                rows={4}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-black"
              />
            </div>

            <button
              onClick={handleAiBreakdown}
              disabled={isBreakingDown}
              className="w-full rounded-xl bg-purple-600 px-4 py-3 text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isBreakingDown ? "Breaking Down Goal..." : "Break Down with AI"}
            </button>

            {aiMessage && (
              <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                {aiMessage}
              </div>
            )}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900">
              1. Add Today&apos;s Study Tasks
            </h2>

            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Study Task
                </label>
                <input
                  type="text"
                  value={taskInput}
                  onChange={(e) => setTaskInput(e.target.value)}
                  placeholder="Example: Review JavaScript functions"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-black"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Estimated Minutes
                </label>
                <input
                  type="number"
                  min="1"
                  value={estimatedMinutes}
                  onChange={(e) => setEstimatedMinutes(e.target.value)}
                  placeholder="Example: 45"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-black"
                />
              </div>

              <button
                onClick={handleAddTask}
                className="w-full rounded-xl bg-black px-4 py-3 text-white transition hover:opacity-90"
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
              <h3 className="text-lg font-semibold text-gray-900">Task List</h3>

              {tasks.length === 0 ? (
                <p className="mt-3 text-sm text-gray-500">No tasks added yet.</p>
              ) : (
                <div className="mt-3 space-y-3">
                  {tasks.map((task) => (
                    <div
                      key={task.id}
                      className="rounded-xl border border-gray-200 p-4"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-medium text-gray-900">{task.title}</p>
                          <p className="mt-1 text-sm text-gray-500">
                            Priority: {task.priority}
                          </p>
                          <p className="mt-1 text-sm text-gray-500">
                            Estimated Time: {task.estimatedMinutes} minutes
                          </p>
                        </div>

                        <button
                          onClick={() => handleDeleteTask(task.id)}
                          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        >
                          Delete
                        </button>
                      </div>

                      <div className="mt-3">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                          Status
                        </label>
                        <select
                          value={task.status}
                          onChange={(e) =>
                            handleStatusChange(
                              task.id,
                              e.target.value as TaskStatus
                            )
                          }
                          className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-black"
                        >
                          <option value="Not Started">Not Started</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Done">Done</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900">
              2. Build Today&apos;s Plan
            </h2>

            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Available Study Time (minutes)
                </label>
                <input
                  type="number"
                  min="1"
                  value={availableMinutes}
                  onChange={(e) => setAvailableMinutes(e.target.value)}
                  placeholder="Example: 120"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Study Start Time
                </label>
                <input
                  type="time"
                  value={studyStartTime}
                  onChange={(e) => {
                    setStudyStartTime(e.target.value);
                    if (tasks.length > 0) {
                      buildPlan(tasks);
                    }
                  }}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-black"
                />
              </div>

              <button
                onClick={generatePlan}
                className="w-full rounded-xl bg-blue-600 px-4 py-3 text-white transition hover:opacity-90"
              >
                Generate Study Plan
              </button>
            </div>

            <div className="mt-6 space-y-3">
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                <p className="font-medium text-gray-900">
                  Total Estimated Task Time: {totalEstimatedMinutes} minutes
                </p>
                <p className="mt-1 text-sm text-gray-600">
                  Available Time: {availableMinutes || 0} minutes
                </p>
                <p className="mt-1 text-sm text-gray-600">
                  Study Start Time: {formatTime(convertTimeStringToMinutes(studyStartTime))}
                </p>
                <p
                  className={`mt-1 text-sm font-medium ${
                    isOverbooked ? "text-red-600" : "text-green-700"
                  }`}
                >
                  {availableMinutes
                    ? isOverbooked
                      ? `You are overbooked by ${Math.abs(remainingMinutes)} minutes.`
                      : `You have ${remainingMinutes} minutes remaining.`
                    : "Enter available time to compare your plan."}
                </p>
              </div>

              <h3 className="text-lg font-semibold text-gray-900">
                Today&apos;s Plan
              </h3>

              {studyPlan.length === 0 ? (
                <p className="text-sm text-gray-500">
                  Your generated plan will appear here.
                </p>
              ) : (
                <div className="space-y-3">
                  {studyPlan.map((task) => (
                    <div
                      key={task.id}
                      className="rounded-xl border border-blue-200 bg-blue-50 p-4"
                    >
                      <p className="font-semibold text-gray-900">
                        Step {task.planOrder}: {task.title}
                      </p>
                      <p className="mt-1 text-sm text-gray-700">
                        Time Block: {task.startTime} - {task.endTime}
                      </p>
                      <p className="mt-1 text-sm text-gray-700">
                        Priority: {task.priority}
                      </p>
                      <p className="mt-1 text-sm text-gray-700">
                        Estimated Time: {task.estimatedMinutes} minutes
                      </p>
                      <p className="mt-1 text-sm text-gray-700">
                        Status: {task.status}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}