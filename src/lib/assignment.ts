import { Condition } from "@prisma/client";
import { prisma } from "./db";

const CONDITIONS: Condition[] = [
  "CONTROL",
  "SMART_ORDER",
  "GENERIC_GAME",
  "PERSONALIZED",
];

/**
 * Stratified random assignment.
 * Picks the condition(s) with fewest participants, then randomly selects one.
 * This ensures balanced group sizes throughout the experiment.
 */
export async function assignCondition(): Promise<Condition> {
  const counts = await prisma.participant.groupBy({
    by: ["condition"],
    _count: { id: true },
    where: { status: { not: "DROPPED" } },
  });

  const countMap = new Map<Condition, number>();
  for (const c of CONDITIONS) {
    countMap.set(c, 0);
  }
  for (const row of counts) {
    countMap.set(row.condition, row._count.id);
  }

  const minCount = Math.min(...countMap.values());
  const candidates = CONDITIONS.filter((c) => countMap.get(c) === minCount);

  return candidates[Math.floor(Math.random() * candidates.length)];
}
