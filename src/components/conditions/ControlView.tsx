"use client";

import TaskCard from "@/components/experiment/TaskCard";

interface TaskData {
  recordA: Record<string, string>;
  recordB: Record<string, string>;
}

interface ControlViewProps {
  taskIndex: number;
  totalTasks: number;
  task: TaskData;
  onSubmit: (markedDiffs: string[]) => void;
  submitting: boolean;
}

export default function ControlView({
  taskIndex,
  totalTasks,
  task,
  onSubmit,
  submitting,
}: ControlViewProps) {
  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-medium text-gray-900">
            Task {taskIndex + 1} of {totalTasks}
          </h2>
        </div>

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
