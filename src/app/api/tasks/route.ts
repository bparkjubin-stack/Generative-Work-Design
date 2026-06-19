import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  generateTaskPool,
  selectTasksForParticipant,
  type Task,
} from "@/lib/taskGenerator";
import { scoreResponse, calculateScore } from "@/lib/scoring";

// Cache the task pool in memory (regenerated on server restart)
let taskPool: Task[] | null = null;

function getTaskPool(): Task[] {
  if (!taskPool) {
    taskPool = generateTaskPool();
  }
  return taskPool;
}

// We also cache each participant's assigned task sequence in memory
const participantTasks = new Map<string, Task[]>();

// GET /api/tasks?participantId=xxx&index=N
// Returns the task at the given index for this participant
export async function GET(req: NextRequest) {
  const participantId = req.nextUrl.searchParams.get("participantId");
  const indexStr = req.nextUrl.searchParams.get("index");

  if (!participantId) {
    return NextResponse.json({ error: "Missing participantId" }, { status: 400 });
  }

  const participant = await prisma.participant.findUnique({
    where: { id: participantId },
    include: { experienceConfig: true },
  });

  if (!participant) {
    return NextResponse.json({ error: "Participant not found" }, { status: 404 });
  }

  // Get or create task sequence for this participant
  if (!participantTasks.has(participantId)) {
    const pool = getTaskPool();

    let difficultyCurve: number[] | undefined;
    if (
      (participant.condition === "PERSONALIZED" ||
        participant.condition === "SMART_ORDER") &&
      participant.experienceConfig
    ) {
      difficultyCurve = participant.experienceConfig.difficultyCurve as number[];
    }

    const tasks = selectTasksForParticipant(pool, difficultyCurve);
    participantTasks.set(participantId, tasks);
  }

  const tasks = participantTasks.get(participantId)!;
  const index = indexStr ? parseInt(indexStr) : 0;

  if (index < 0 || index >= tasks.length) {
    return NextResponse.json({ error: "Invalid index", total: tasks.length }, { status: 400 });
  }

  const task = tasks[index];

  // Return task without the answer (differences)
  return NextResponse.json({
    taskIndex: index,
    totalTasks: tasks.length,
    taskId: task.id,
    difficulty: task.difficulty,
    recordA: task.recordA,
    recordB: task.recordB,
    // Do NOT send task.differences — that's the answer
  });
}

// POST /api/tasks — Submit a task response
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { participantId, taskIndex, taskId, markedDiffs, startedAt } = body;

    const tasks = participantTasks.get(participantId);
    if (!tasks || taskIndex < 0 || taskIndex >= tasks.length) {
      return NextResponse.json({ error: "Invalid task reference" }, { status: 400 });
    }

    const task = tasks[taskIndex];
    const correctDiffs = task.differences.map((d) => d.field);
    const now = new Date();
    const startTime = new Date(startedAt);
    const durationMs = now.getTime() - startTime.getTime();

    // Score the response
    const { precision, recall, isFullyCorrect } = scoreResponse(
      markedDiffs,
      correctDiffs
    );

    // Get previous streak and score
    const prevResponse = await prisma.taskResponse.findFirst({
      where: { participantId, taskIndex: taskIndex - 1 },
      select: { currentStreak: true, totalScore: true },
    });

    const prevStreak = prevResponse?.currentStreak ?? 0;
    const prevScore = prevResponse?.totalScore ?? 0;
    const { points, newStreak } = calculateScore(
      isFullyCorrect,
      durationMs,
      prevStreak
    );

    const response = await prisma.taskResponse.create({
      data: {
        participantId,
        taskIndex,
        taskId,
        difficulty: task.difficulty,
        startedAt: startTime,
        submittedAt: now,
        durationMs,
        markedDiffs,
        correctDiffs,
        precision,
        recall,
        isFullyCorrect,
        currentStreak: newStreak,
        totalScore: prevScore + points,
      },
    });

    return NextResponse.json({
      response: {
        id: response.id,
        precision,
        recall,
        isFullyCorrect,
        durationMs,
        points,
        streak: newStreak,
        totalScore: prevScore + points,
        correctDiffs,
      },
      nextIndex: taskIndex + 1 < 50 ? taskIndex + 1 : null,
    });
  } catch (error) {
    console.error("Error submitting task:", error);
    return NextResponse.json(
      { error: "Failed to submit task" },
      { status: 500 }
    );
  }
}
