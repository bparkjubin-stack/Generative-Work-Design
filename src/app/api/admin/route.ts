import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

function checkAuth(req: NextRequest): boolean {
  const authHeader = req.headers.get("authorization");
  const password = process.env.ADMIN_PASSWORD || "admin123";
  return authHeader === `Bearer ${password}`;
}

// GET /api/admin?action=overview|export
export async function GET(req: NextRequest) {
  if (!checkAuth(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const action = req.nextUrl.searchParams.get("action") || "overview";

  if (action === "overview") {
    const totalParticipants = await prisma.participant.count();
    const completed = await prisma.participant.count({
      where: { status: "COMPLETED" },
    });

    const byCond = await prisma.participant.groupBy({
      by: ["condition"],
      _count: { id: true },
      where: { status: { not: "DROPPED" } },
    });

    const avgPerformance = await prisma.taskResponse.aggregate({
      _avg: { precision: true, recall: true, durationMs: true },
    });

    return NextResponse.json({
      totalParticipants,
      completed,
      byCondition: byCond,
      avgPerformance: {
        precision: Math.round((avgPerformance._avg.precision || 0) * 100) / 100,
        recall: Math.round((avgPerformance._avg.recall || 0) * 100) / 100,
        avgDurationMs: Math.round(avgPerformance._avg.durationMs || 0),
      },
    });
  }

  if (action === "export") {
    // Export all data as JSON (can be converted to CSV in analysis)
    const participants = await prisma.participant.findMany({
      include: {
        survey: true,
        experienceConfig: true,
        taskResponses: { orderBy: { taskIndex: "asc" } },
        questionnaire: true,
      },
    });

    return NextResponse.json({ data: participants });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
