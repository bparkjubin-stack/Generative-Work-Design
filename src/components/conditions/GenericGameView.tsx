"use client";

import { useState, useEffect } from "react";
import TaskCard from "@/components/experiment/TaskCard";

interface TaskData {
  recordA: Record<string, string>;
  recordB: Record<string, string>;
}

interface GameState {
  score: number;
  streak: number;
  bestStreak: number;
  achievements: string[];
}

interface GenericGameViewProps {
  taskIndex: number;
  totalTasks: number;
  task: TaskData;
  onSubmit: (markedDiffs: string[]) => void;
  submitting: boolean;
  lastResult?: {
    isFullyCorrect: boolean;
    points: number;
    streak: number;
    totalScore: number;
  } | null;
}

const ACHIEVEMENTS = [
  { at: 5, id: "first5", label: "Getting started", desc: "Complete 5 tasks" },
  { at: 10, id: "first10", label: "Warmed up", desc: "Complete 10 tasks" },
  { at: 25, id: "halfway", label: "Halfway there", desc: "Complete 25 tasks" },
  { at: 40, id: "almost", label: "Final stretch", desc: "Complete 40 tasks" },
];

const STREAK_ACHIEVEMENTS = [
  { at: 3, id: "streak3", label: "On a roll", desc: "3 correct in a row" },
  { at: 5, id: "streak5", label: "Sharp eyes", desc: "5 correct in a row" },
  { at: 10, id: "streak10", label: "Eagle eye", desc: "10 correct in a row" },
];

export default function GenericGameView({
  taskIndex,
  totalTasks,
  task,
  onSubmit,
  submitting,
  lastResult,
}: GenericGameViewProps) {
  const [game, setGame] = useState<GameState>({
    score: 0,
    streak: 0,
    bestStreak: 0,
    achievements: [],
  });
  const [showFeedback, setShowFeedback] = useState(false);
  const [newAchievement, setNewAchievement] = useState<string | null>(null);

  useEffect(() => {
    if (lastResult) {
      setGame((prev) => {
        const next = {
          ...prev,
          score: lastResult.totalScore,
          streak: lastResult.streak,
          bestStreak: Math.max(prev.bestStreak, lastResult.streak),
          achievements: [...prev.achievements],
        };

        // Check task count achievements
        const completed = taskIndex;
        for (const a of ACHIEVEMENTS) {
          if (completed >= a.at && !next.achievements.includes(a.id)) {
            next.achievements.push(a.id);
            setNewAchievement(a.label);
            setTimeout(() => setNewAchievement(null), 2000);
          }
        }

        // Check streak achievements
        for (const a of STREAK_ACHIEVEMENTS) {
          if (lastResult.streak >= a.at && !next.achievements.includes(a.id)) {
            next.achievements.push(a.id);
            setNewAchievement(a.label);
            setTimeout(() => setNewAchievement(null), 2000);
          }
        }

        return next;
      });

      setShowFeedback(true);
      setTimeout(() => setShowFeedback(false), 1500);
    }
  }, [lastResult, taskIndex]);

  const progress = (taskIndex / totalTasks) * 100;

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      {/* Stats bar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-4">
            <div>
              <p className="text-xs text-gray-400">Score</p>
              <p className="text-lg font-semibold text-gray-900">
                {game.score}
              </p>
            </div>
            <div className="w-px h-8 bg-gray-200" />
            <div>
              <p className="text-xs text-gray-400">Streak</p>
              <p className="text-lg font-semibold text-amber-600">
                {game.streak > 0 ? `${game.streak}×` : "—"}
              </p>
            </div>
            <div className="w-px h-8 bg-gray-200" />
            <div>
              <p className="text-xs text-gray-400">Badges</p>
              <p className="text-lg font-semibold text-gray-900">
                {game.achievements.length}
              </p>
            </div>
          </div>
          <span className="text-sm text-gray-500">
            {taskIndex} / {totalTasks}
          </span>
        </div>

        {/* Progress bar */}
        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-2 bg-green-500 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Achievement popup */}
      {newAchievement && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-center animate-pulse">
          <p className="text-sm font-medium text-amber-800">
            🏆 Achievement unlocked: {newAchievement}
          </p>
        </div>
      )}

      {/* Feedback flash */}
      {showFeedback && lastResult && (
        <div
          className={`mb-4 p-3 rounded-lg text-center text-sm font-medium ${
            lastResult.isFullyCorrect
              ? "bg-green-50 text-green-700 border border-green-200"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {lastResult.isFullyCorrect
            ? `Correct! +${lastResult.points} points`
            : "Not quite — keep going!"}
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
