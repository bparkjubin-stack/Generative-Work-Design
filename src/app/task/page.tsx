"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useExperiment } from "@/lib/ExperimentContext";
import ControlView from "@/components/conditions/ControlView";
import GenericGameView from "@/components/conditions/GenericGameView";
import PersonalizedView from "@/components/conditions/PersonalizedView";

interface TaskData {
  taskIndex: number;
  totalTasks: number;
  taskId: string;
  difficulty: number;
  recordA: Record<string, string>;
  recordB: Record<string, string>;
}

interface ExperienceConfig {
  narrativeType: string;
  feedbackStyle: string;
  feedbackFormat: string;
  showLeaderboard: boolean;
  colorTheme: string;
}

interface LastResult {
  isFullyCorrect: boolean;
  points: number;
  streak: number;
  totalScore: number;
  precision: number;
  durationMs: number;
}

export default function TaskPage() {
  const router = useRouter();
  const { participant } = useExperiment();
  const [task, setTask] = useState<TaskData | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState<LastResult | null>(null);
  const [config, setConfig] = useState<ExperienceConfig | null>(null);
  const taskStartTime = useRef<Date>(new Date());

  const fetchTask = useCallback(
    async (index: number) => {
      if (!participant) return;
      setLoading(true);
      try {
        const res = await fetch(
          `/api/tasks?participantId=${participant.id}&index=${index}`
        );
        if (res.ok) {
          const data = await res.json();
          setTask(data);
          taskStartTime.current = new Date();
        }
      } catch (err) {
        console.error("Failed to fetch task:", err);
      } finally {
        setLoading(false);
      }
    },
    [participant]
  );

  // Load experience config for C4
  useEffect(() => {
    async function loadConfig() {
      if (!participant) return;
      if (participant.condition === "PERSONALIZED") {
        const res = await fetch(`/api/participants?id=${participant.id}`);
        if (res.ok) {
          const data = await res.json();
          if (data.participant.experienceConfig) {
            setConfig(data.participant.experienceConfig);
          }
        }
      }
    }
    loadConfig();
  }, [participant]);

  // Load first task
  useEffect(() => {
    if (participant) {
      fetchTask(0);
    }
  }, [participant, fetchTask]);

  // Redirect if no participant
  if (!participant) {
    router.push("/");
    return null;
  }

  async function handleSubmit(markedDiffs: string[]) {
    if (!task || !participant) return;
    setSubmitting(true);

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          participantId: participant.id,
          taskIndex: currentIndex,
          taskId: task.taskId,
          markedDiffs,
          startedAt: taskStartTime.current.toISOString(),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setLastResult({
          isFullyCorrect: data.response.isFullyCorrect,
          points: data.response.points,
          streak: data.response.streak,
          totalScore: data.response.totalScore,
          precision: data.response.precision,
          durationMs: data.response.durationMs,
        });

        if (data.nextIndex !== null) {
          // Short delay so user can see feedback
          const delay =
            participant.condition === "CONTROL" ||
            participant.condition === "SMART_ORDER"
              ? 200
              : 800;

          setTimeout(() => {
            setCurrentIndex(data.nextIndex);
            fetchTask(data.nextIndex);
          }, delay);
        } else {
          // All tasks done
          router.push("/questionnaire");
        }
      }
    } catch (err) {
      console.error("Failed to submit:", err);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading && !task) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-500">Loading task...</p>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">No task available</p>
      </div>
    );
  }

  // Route to the correct condition view
  const condition = participant.condition;

  if (condition === "CONTROL" || condition === "SMART_ORDER") {
    return (
      <ControlView
        taskIndex={currentIndex}
        totalTasks={task.totalTasks}
        task={task}
        onSubmit={handleSubmit}
        submitting={submitting}
      />
    );
  }

  if (condition === "GENERIC_GAME") {
    return (
      <GenericGameView
        taskIndex={currentIndex}
        totalTasks={task.totalTasks}
        task={task}
        onSubmit={handleSubmit}
        submitting={submitting}
        lastResult={lastResult}
      />
    );
  }

  if (condition === "PERSONALIZED" && config) {
    return (
      <PersonalizedView
        taskIndex={currentIndex}
        totalTasks={task.totalTasks}
        task={task}
        onSubmit={handleSubmit}
        submitting={submitting}
        config={config}
        lastResult={lastResult}
      />
    );
  }

  // Fallback while config is loading for C4
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-gray-500">
          Preparing your personalised experience...
        </p>
      </div>
    </div>
  );
}
