"use client";

import { useState, useEffect } from "react";
import TaskCard from "@/components/experiment/TaskCard";

interface TaskData {
  recordA: Record<string, string>;
  recordB: Record<string, string>;
}

interface GardenModeProps {
  taskIndex: number;
  totalTasks: number;
  task: TaskData;
  onSubmit: (markedDiffs: string[]) => void;
  submitting: boolean;
  feedbackStyle: string;
  showLeaderboard: boolean;
  lastResult?: {
    isFullyCorrect: boolean;
    points: number;
    streak: number;
    totalScore: number;
  } | null;
}

const PLANT_STAGES = ["🌱", "🌿", "🌻", "🌳", "🌸"];
const GARDEN_ITEMS = [
  "🌷", "🌹", "🌺", "🌼", "🌻", "🌸", "💐", "🌿", "🍀", "🌵",
  "🌴", "🎋", "🎄", "🌲", "🍃", "🍂", "🌾", "🪻", "🪷", "🪴",
];

function getSeasonName(index: number): string {
  if (index < 13) return "Spring";
  if (index < 25) return "Summer";
  if (index < 38) return "Autumn";
  return "Winter";
}

export default function GardenMode({
  taskIndex,
  totalTasks,
  task,
  onSubmit,
  submitting,
  feedbackStyle,
  lastResult,
}: GardenModeProps) {
  const [garden, setGarden] = useState<string[]>([]);
  const [wilting, setWilting] = useState(false);

  useEffect(() => {
    if (lastResult) {
      if (lastResult.isFullyCorrect) {
        setGarden((prev) => [
          ...prev,
          GARDEN_ITEMS[prev.length % GARDEN_ITEMS.length],
        ]);
        setWilting(false);
      } else {
        setWilting(true);
        setTimeout(() => setWilting(false), 1500);
      }
    }
  }, [lastResult]);

  const currentPlant =
    PLANT_STAGES[Math.min(Math.floor(taskIndex / 10), PLANT_STAGES.length - 1)];
  const progress = (taskIndex / totalTasks) * 100;
  const season = getSeasonName(taskIndex);

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      {/* Garden overview */}
      <div className="bg-green-50 rounded-xl border border-green-200 p-4 mb-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-sm font-medium text-green-900">
              Your garden · {season}
            </p>
            <p className="text-xs text-green-600">
              {garden.length} plants growing · Task {taskIndex}/{totalTasks}
            </p>
          </div>
          <div className="text-2xl">{currentPlant}</div>
        </div>

        {/* Garden bed */}
        <div className="bg-green-100/50 rounded-lg p-3 min-h-[48px] flex flex-wrap gap-1">
          {garden.length === 0 ? (
            <p className="text-xs text-green-400 italic">
              Complete tasks to grow your garden...
            </p>
          ) : (
            garden.map((item, i) => (
              <span
                key={i}
                className={`text-lg transition-opacity duration-300 ${
                  wilting && i === garden.length - 1
                    ? "opacity-40 grayscale"
                    : ""
                }`}
              >
                {item}
              </span>
            ))
          )}
        </div>

        {/* Season progress */}
        <div className="mt-3">
          <div className="w-full h-1.5 bg-green-200 rounded-full overflow-hidden">
            <div
              className="h-1.5 bg-green-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Feedback */}
      {feedbackStyle === "instant" && lastResult && (
        <div
          className={`mb-4 p-3 rounded-lg text-center text-sm border ${
            lastResult.isFullyCorrect
              ? "bg-green-50 border-green-200 text-green-700"
              : "bg-amber-50 border-amber-200 text-amber-700"
          }`}
        >
          {lastResult.isFullyCorrect
            ? `A new plant blooms! +${lastResult.points} sunlight`
            : "Your garden needs a little more care..."}
        </div>
      )}

      {feedbackStyle === "batch" &&
        taskIndex > 0 &&
        taskIndex % 5 === 0 &&
        lastResult && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm font-medium text-green-800 mb-1">
              Garden report
            </p>
            <p className="text-xs text-green-600">
              {garden.length} plants · Total sunlight:{" "}
              {lastResult.totalScore} · Streak: {lastResult.streak}
            </p>
          </div>
        )}

      {/* Task */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <p className="text-xs text-green-600 mb-2">
          Tend to this record carefully to help your garden grow
        </p>
        <TaskCard
          recordA={task.recordA}
          recordB={task.recordB}
          onSubmit={onSubmit}
          disabled={submitting}
        />
      </div>
    </div>
  );
}
