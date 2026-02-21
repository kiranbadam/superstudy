import { db } from "@/lib/db";

const LEVEL_THRESHOLDS = [0, 100, 250, 500, 800, 1200, 1700, 2300, 3000, 4000, 5000];

export const XP_REWARDS = {
  CREATE_PROJECT: 25,
  ADD_CITATION: 15,
  ADD_NOTECARD: 10,
  COMPLETE_OUTLINE: 50,
  DAILY_LOGIN: 5,
} as const;

export function calculateLevel(xp: number): number {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i]) {
      return i + 1;
    }
  }
  return 1;
}

export async function grantXp(
  userId: string,
  amount: number,
  reason: string
): Promise<{ newXp: number; newLevel: number; leveledUp: boolean }> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { xp: true, level: true },
  });

  if (!user) throw new Error("User not found");

  const newXp = user.xp + amount;
  const newLevel = calculateLevel(newXp);
  const leveledUp = newLevel > user.level;

  await db.$transaction([
    db.user.update({
      where: { id: userId },
      data: { xp: newXp, level: newLevel },
    }),
    db.xpEvent.create({
      data: { userId, amount, reason },
    }),
  ]);

  return { newXp, newLevel, leveledUp };
}
