"use client";

import AdventureMode from "@/components/experiences/AdventureMode";
import GardenMode from "@/components/experiences/GardenMode";
import DashboardMode from "@/components/experiences/DashboardMode";

interface TaskData {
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

interface PersonalizedViewProps {
  taskIndex: number;
  totalTasks: number;
  task: TaskData;
  onSubmit: (markedDiffs: string[]) => void;
  submitting: boolean;
  config: ExperienceConfig;
  lastResult?: {
    isFullyCorrect: boolean;
    points: number;
    streak: number;
    totalScore: number;
    precision: number;
    durationMs: number;
  } | null;
}

export default function PersonalizedView({
  taskIndex,
  totalTasks,
  task,
  onSubmit,
  submitting,
  config,
  lastResult,
}: PersonalizedViewProps) {
  const commonProps = {
    taskIndex,
    totalTasks,
    task,
    onSubmit,
    submitting,
    feedbackStyle: config.feedbackStyle,
    showLeaderboard: config.showLeaderboard,
    lastResult,
  };

  switch (config.narrativeType) {
    case "adventure":
      return <AdventureMode {...commonProps} />;
    case "garden":
      return <GardenMode {...commonProps} />;
    case "dashboard":
      return <DashboardMode {...commonProps} />;
    default:
      return <AdventureMode {...commonProps} />;
  }
}
