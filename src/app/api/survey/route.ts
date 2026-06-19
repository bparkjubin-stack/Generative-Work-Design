import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateExperienceConfig } from "@/lib/ai";
import { DIFFICULTY_CURVES } from "@/lib/taskGenerator";

// POST /api/survey — Save preference survey responses
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      participantId,
      motivationType,
      goalOrientation,
      feedbackTiming,
      feedbackFormat,
      experienceRanking,
      rhythmPreference,
    } = body;

    // Save survey
    const survey = await prisma.preferenceSurvey.create({
      data: {
        participantId,
        motivationType,
        goalOrientation,
        feedbackTiming,
        feedbackFormat,
        experienceRanking,
        rhythmPreference,
      },
    });

    // Get participant's condition
    const participant = await prisma.participant.findUnique({
      where: { id: participantId },
    });

    if (!participant) {
      return NextResponse.json({ error: "Participant not found" }, { status: 404 });
    }

    // For C4 (PERSONALIZED): generate AI experience config
    if (participant.condition === "PERSONALIZED") {
      await prisma.participant.update({
        where: { id: participantId },
        data: { status: "GENERATING" },
      });

      const config = await generateExperienceConfig({
        motivationType,
        goalOrientation,
        feedbackTiming,
        feedbackFormat,
        experienceRanking,
        rhythmPreference,
      });

      await prisma.experienceConfig.create({
        data: {
          participantId,
          narrativeType: config.narrativeType,
          feedbackStyle: config.feedbackStyle,
          feedbackFormat: config.feedbackFormat,
          difficultyCurve: config.difficultyCurve,
          showLeaderboard: config.showLeaderboard,
          colorTheme: config.colorTheme,
          rawConfig: JSON.parse(JSON.stringify(config)),
        },
      });
    }

    // For C2 (SMART_ORDER): store difficulty curve based on rhythm preference
    if (participant.condition === "SMART_ORDER") {
      const curve =
        rhythmPreference === "wave"
          ? DIFFICULTY_CURVES.wave
          : DIFFICULTY_CURVES.steady;

      await prisma.experienceConfig.create({
        data: {
          participantId,
          narrativeType: "none",
          feedbackStyle: "none",
          feedbackFormat: "none",
          difficultyCurve: Array.from(curve),
          showLeaderboard: false,
          colorTheme: "neutral",
        },
      });
    }

    // Advance status
    await prisma.participant.update({
      where: { id: participantId },
      data: { status: "TASK" },
    });

    return NextResponse.json({ survey, status: "ready" });
  } catch (error) {
    console.error("Error saving survey:", error);
    return NextResponse.json(
      { error: "Failed to save survey" },
      { status: 500 }
    );
  }
}
