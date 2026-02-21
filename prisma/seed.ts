import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const achievements = [
  {
    key: "first_project",
    title: "Quest Begun",
    description: "Create your first research project",
    icon: "🏁",
    xpReward: 50,
  },
  {
    key: "first_citation",
    title: "Source Seeker",
    description: "Add your first citation",
    icon: "📖",
    xpReward: 25,
  },
  {
    key: "five_citations",
    title: "Research Apprentice",
    description: "Add 5 citations to a single project",
    icon: "📚",
    xpReward: 75,
  },
  {
    key: "ten_citations",
    title: "Citation Master",
    description: "Add 10 citations to a single project",
    icon: "🎓",
    xpReward: 150,
  },
  {
    key: "first_notecard",
    title: "Note Taker",
    description: "Create your first notecard",
    icon: "📝",
    xpReward: 25,
  },
  {
    key: "ten_notecards",
    title: "Knowledge Collector",
    description: "Create 10 notecards",
    icon: "🗂️",
    xpReward: 100,
  },
  {
    key: "three_projects",
    title: "Multi-Tasker",
    description: "Have 3 active projects",
    icon: "🎯",
    xpReward: 100,
  },
  {
    key: "streak_3",
    title: "On a Roll",
    description: "Maintain a 3-day research streak",
    icon: "🔥",
    xpReward: 50,
  },
  {
    key: "streak_7",
    title: "Week Warrior",
    description: "Maintain a 7-day research streak",
    icon: "⚡",
    xpReward: 150,
  },
  {
    key: "level_5",
    title: "Research Hero",
    description: "Reach Level 5",
    icon: "🦸",
    xpReward: 200,
  },
];

async function main() {
  console.log("Seeding achievements...");

  for (const achievement of achievements) {
    await prisma.achievement.upsert({
      where: { key: achievement.key },
      update: achievement,
      create: achievement,
    });
  }

  console.log(`Seeded ${achievements.length} achievements`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
