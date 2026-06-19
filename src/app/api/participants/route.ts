import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { assignCondition } from "@/lib/assignment";

// POST /api/participants — Create a new participant and assign condition
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prolificId } = body;

    // Check if this prolific ID already exists
    if (prolificId) {
      const existing = await prisma.participant.findUnique({
        where: { prolificId },
      });
      if (existing) {
        return NextResponse.json(
          { participant: existing, resumed: true },
          { status: 200 }
        );
      }
    }

    const condition = await assignCondition();

    const participant = await prisma.participant.create({
      data: {
        prolificId: prolificId || null,
        condition,
        status: "CONSENT",
      },
    });

    return NextResponse.json({ participant, resumed: false }, { status: 201 });
  } catch (error) {
    console.error("Error creating participant:", error);
    return NextResponse.json(
      { error: "Failed to create participant" },
      { status: 500 }
    );
  }
}

// GET /api/participants?id=xxx — Get participant info
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const participant = await prisma.participant.findUnique({
    where: { id },
    include: {
      survey: true,
      experienceConfig: true,
    },
  });

  if (!participant) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ participant });
}

// PATCH /api/participants — Update participant status
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status } = body;

    const participant = await prisma.participant.update({
      where: { id },
      data: {
        status,
        ...(status === "COMPLETED" ? { completedAt: new Date() } : {}),
      },
    });

    return NextResponse.json({ participant });
  } catch (error) {
    console.error("Error updating participant:", error);
    return NextResponse.json(
      { error: "Failed to update participant" },
      { status: 500 }
    );
  }
}
