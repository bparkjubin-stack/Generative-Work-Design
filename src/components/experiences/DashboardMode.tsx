"use client";

import { useState, useEffect } from "react";
import TaskCard from "@/components/experiment/TaskCard";

interface TaskData {
  recordA: Record<string, string>;
  recordB: Record<string, string>;
}

interface DashboardModeProps {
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
    precision: number;
    durationMs: number;
  } | null;
}

interface HistoryEntry {
  correct: boolean;
  duration: number;
  precision: number;
}

export default function DashboardMode({
  taskIndex,
  totalTasks,
  task,
  onSubmit,
  submitting,
  feedbackStyle,
  lastResult,
}: DashboardModeProps) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    if (lastResult) {
      setHistory((prev) => [
        ...prev,
        {
          correct: lastResult.isFullyCorrect,
          duration: lastResult.durationMs,
          precision: lastResult.precision,
        },
      ]);
    }
  }, [lastResult]);

  const avgPrecision =
    history.length > 0
      ? history.reduce((s, h) => s + h.precision, 0) / history.length
      : 0;
  const avgDuration =
    history.length > 0
      ? history.reduce((s, h) => s + h.duration, 0) / history.length
      : 0;
  const correctRate =
    history.length > 0
      ? history.filter((h) => h.correct).length / history.length
      : 0;
  const last5 = history.slice(-5);
  const last5Avg =
    last5.length > 0
      ? last5.reduce((s, h) => s + h.precision, 0) / last5.length
      : 0;
  const trend = last5Avg - avgPrecision;

  const progress = (taskIndex / totalTasks) * 100;

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      {/* Metrics dashboard */}
      <div className="grid grid-cols-4 gap-3 mb-4">
        <div className="bg-white rounded-lg border border-gray-200 p-3">
          <p className="text-[11px] text-gray-400 uppercase tracking-wide">
            Accuracy
          </p>
          <p className="text-xl font-semibold text-gray-900 mt-1">
            {Math.round(avgPrecision * 100)}%
          </p>
          {history.length > 5 && (
            <p
              className={`text-[11px] mt-0.5 ${
                trend >= 0 ? "text-green-600" : "text-red-500"
              }`}
            >
              {trend >= 0 ? "↑" : "↓"} {Math.abs(Math.round(trend * 100))}%
              trend
            </p>
          )}
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-3">
          <p className="text-[11px] text-gray-400 uppercase tracking-wide">
            Avg speed
          </p>
          <p className="text-xl font-semibold text-gray-900 mt-1">
            {avgDuration > 0 ? `${(avgDuration / 1000).toFixed(1)}s` : "—"}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-3">
          <p className="text-[11px] text-gray-400 uppercase tracking-wide">
            Correct rate
          </p>
          <p className="text-xl font-semibold text-gray-900 mt-1">
            {Math.round(correctRate * 100)}%
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-3">
          <p className="text-[11px] text-gray-400 uppercase tracking-wide">
            Progress
          </p>
          <p className="text-xl font-semibold text-gray-900 mt-1">
            {taskIndex}/{totalTasks}
          </p>
        </div>
      </div>

      {/* Mini accuracy chart (simple bar chart) */}
      {history.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
          <p className="text-xs text-gray-400 mb-2">
            Accuracy per task (last 20)
          </p>
          <div className="flex items-end gap-[2px] h-12">
            {history.slice(-20).map((h, i) => (
              <div
                key={i}
                className={`flex-1 rounded-t-sm transition-all ${
                  h.correct ? "bg-blue-400" : "bg-red-300"
                }`}
                style={{ height: `${Math.max(h.precision * 100, 4)}%` }}
                title={`Task ${history.length - 20 + i + 1}: ${Math.round(h.precision * 100)}%`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Progress bar */}
      <div className="bg-white rounded-lg border border-gray-200 p-3 mb-4">
        <div className="flex items-center justify-between mb-1">
          <p className="text-xs text-gray-400">Overall progress</p>
          <p className="text-xs text-gray-500">{Math.round(progress)}%</p>
        </div>
        <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-1.5 bg-blue-500 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Instant feedback */}
      {feedbackStyle === "instant" && lastResult && (
        <div
          className={`mb-4 p-3 rounded-lg border text-sm ${
            lastResult.isFullyCorrect
              ? "bg-blue-50 border-blue-200 text-blue-700"
              : "bg-gray-50 border-gray-200 text-gray-600"
          }`}
        >
          {lastResult.isFullyCorrect ? (
            <span>
              Precision: {Math.round(lastResult.precision * 100)}% ·{" "}
              {(lastResult.durationMs / 1000).toFixed(1)}s ·{" "}
              +{lastResult.points} pts
            </span>
          ) : (
            <span>
              Precision: {Math.round(lastResult.precision * 100)}% ·
              Incomplete detection
            </span>
          )}
        </div>
      )}

      {/* Batch feedback */}
      {feedbackStyle === "batch" &&
        taskIndex > 0 &&
        taskIndex % 5 === 0 &&
        lastResult && (
          <div className="mb-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
            <p className="text-sm font-medium text-gray-800 mb-2">
              Batch summary (last 5)
            </p>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <p className="text-gray-400">Avg precision</p>
                <p className="font-medium">
                  {Math.round(last5Avg * 100)}%
                </p>
              </div>
              <div>
                <p className="text-gray-400">Correct</p>
                <p className="font-medium">
                  {last5.filter((h) => h.correct).length}/5
                </p>
              </div>
              <div>
                <p className="text-gray-400">Total score</p>
                <p className="font-medium">{lastResult.totalScore}</p>
              </div>
            </div>
          </div>
        )}

      {/* Task card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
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
