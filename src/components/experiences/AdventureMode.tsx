"use client";

import TaskCard from "@/components/experiment/TaskCard";

interface TaskData {
  recordA: Record<string, string>;
  recordB: Record<string, string>;
}

interface AdventureModeProps {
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
  } | null;
}

function getRating(precision: number): { label: string; color: string } {
  if (precision >= 1) return { label: "S", color: "text-amber-500" };
  if (precision >= 0.8) return { label: "A", color: "text-green-600" };
  if (precision >= 0.5) return { label: "B", color: "text-blue-600" };
  return { label: "C", color: "text-gray-500" };
}

function getClearanceLevel(index: number): {
  level: string;
  name: string;
} {
  if (index < 10) return { level: "I", name: "Trainee" };
  if (index < 20) return { level: "II", name: "Field Agent" };
  if (index < 30) return { level: "III", name: "Senior Analyst" };
  if (index < 40) return { level: "IV", name: "Chief Investigator" };
  return { level: "V", name: "Director" };
}

// Simulated leaderboard data
const FAKE_AGENTS = [
  { name: "Agent Fox", score: 0 },
  { name: "Agent Raven", score: 0 },
  { name: "Agent Wolf", score: 0 },
];

export default function AdventureMode({
  taskIndex,
  totalTasks,
  task,
  onSubmit,
  submitting,
  feedbackStyle,
  showLeaderboard,
  lastResult,
}: AdventureModeProps) {
  const clearance = getClearanceLevel(taskIndex);
  const missionNum = Math.floor(taskIndex / 5) + 1;
  const taskInMission = (taskIndex % 5) + 1;

  // Simulated competitor scores
  const agentScores = FAKE_AGENTS.map((a, i) => ({
    ...a,
    score: Math.floor((lastResult?.totalScore || 0) * (0.7 + i * 0.15)),
  }));

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      {/* Mission HUD */}
      <div className="bg-slate-900 rounded-xl p-4 mb-4 text-slate-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-amber-500/20 flex items-center justify-center">
              <span className="text-amber-400 text-xs font-bold">
                {clearance.level}
              </span>
            </div>
            <div>
              <p className="text-xs text-slate-400">Clearance level</p>
              <p className="text-sm font-medium">{clearance.name}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-400">
              Mission {missionNum} · Document {taskInMission}/5
            </p>
            <p className="text-xs text-slate-500">
              {taskIndex}/{totalTasks} total files processed
            </p>
          </div>
        </div>

        {/* Progress */}
        <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-1.5 bg-amber-500 rounded-full transition-all duration-500"
            style={{ width: `${(taskIndex / totalTasks) * 100}%` }}
          />
        </div>
      </div>

      {/* Feedback (instant mode) */}
      {feedbackStyle === "instant" && lastResult && (
        <div
          className={`mb-4 p-3 rounded-lg border text-center ${
            lastResult.isFullyCorrect
              ? "bg-emerald-950 border-emerald-700 text-emerald-300"
              : "bg-red-950 border-red-700 text-red-300"
          }`}
        >
          {lastResult.isFullyCorrect ? (
            <p className="text-sm">
              Document verified ·{" "}
              <span className={`font-bold ${getRating(lastResult.precision).color}`}>
                Rating: {getRating(lastResult.precision).label}
              </span>{" "}
              · +{lastResult.points} intel points
            </p>
          ) : (
            <p className="text-sm">
              Discrepancies missed · Review more carefully, agent.
            </p>
          )}
        </div>
      )}

      {/* Batch feedback: every 5 tasks */}
      {feedbackStyle === "batch" &&
        taskIndex > 0 &&
        taskIndex % 5 === 0 &&
        lastResult && (
          <div className="mb-4 p-4 bg-slate-800 border border-slate-600 rounded-lg">
            <p className="text-sm font-medium text-slate-200 mb-2">
              Mission {missionNum - 1} debrief
            </p>
            <p className="text-xs text-slate-400">
              Total intel points: {lastResult.totalScore} · Current streak:{" "}
              {lastResult.streak}
            </p>
          </div>
        )}

      {/* Leaderboard */}
      {showLeaderboard && (
        <div className="bg-slate-900 rounded-xl p-4 mb-4">
          <p className="text-xs text-slate-400 mb-2">Field rankings</p>
          <div className="space-y-1">
            {[
              { name: "You", score: lastResult?.totalScore || 0, isYou: true },
              ...agentScores.map((a) => ({ ...a, isYou: false })),
            ]
              .sort((a, b) => b.score - a.score)
              .map((entry, i) => (
                <div
                  key={entry.name}
                  className={`flex items-center justify-between px-2 py-1 rounded text-xs ${
                    entry.isYou
                      ? "bg-amber-500/10 text-amber-400"
                      : "text-slate-400"
                  }`}
                >
                  <span>
                    {i + 1}. {entry.name}
                  </span>
                  <span>{entry.score} pts</span>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Task */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <p className="text-xs text-slate-500 mb-2 font-mono">
          CLASSIFIED · VERIFY DOCUMENT INTEGRITY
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
