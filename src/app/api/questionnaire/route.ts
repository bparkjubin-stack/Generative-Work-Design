import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// POST /api/questionnaire — Save post-task questionnaire
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      participantId,
      imiInterest,
      imiChoice,
      flowScale,
      monotony,
      fatigue,
      perceivedPersonalization,
      perceivedEngagement,
      willingnessExtra,
      openFeedback,
    } = body;

    const questionnaire = await prisma.postQuestionnaire.create({
      data: {
        participantId,
        imiInterest,
        imiChoice,
        flowScale,
        monotony,
        fatigue,
        perceivedPersonalization,
        perceivedEngagement,
        willingnessExtra,
        openFeedback: openFeedback || null,
      },
    });

    // Update participant status
    await prisma.participant.update({
      where: { id: participantId },
      data: { status: "DEBRIEF" },
    });

    return NextResponse.json({ questionnaire });
  } catch (error) {
    console.error("Error saving questionnaire:", error);
    return NextResponse.json(
      { error: "Failed to save questionnaire" },
      { status: 500 }
    );
  }
}
