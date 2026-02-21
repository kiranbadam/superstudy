import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, FolderOpen, BookOpen, Trophy, Flame } from "lucide-react";
import { getLevelTitle } from "@/lib/levels";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      xp: true,
      level: true,
      streakDays: true,
      _count: {
        select: {
          projects: true,
          achievements: true,
        },
      },
    },
  });

  if (!user) redirect("/login");

  const projects = await db.project.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    take: 6,
    include: {
      _count: { select: { citations: true, notecards: true } },
    },
  });

  const stats = [
    {
      label: "Projects",
      value: user._count.projects,
      icon: FolderOpen,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
    },
    {
      label: "Level",
      value: user.level,
      icon: Trophy,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      label: "Total XP",
      value: user.xp,
      icon: BookOpen,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Streak",
      value: `${user.streakDays}d`,
      icon: Flame,
      color: "text-red-500",
      bg: "bg-red-50",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user.name?.split(" ")[0]}!
          </h1>
          <p className="text-gray-600 mt-1">
            {getLevelTitle(user.level)} — keep researching to level up!
          </p>
        </div>
        <Link href="/dashboard/projects/new">
          <Button className="bg-indigo-600 hover:bg-indigo-700">
            <Plus className="w-4 h-4 mr-2" />
            New Project
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-0 shadow-sm">
            <CardContent className="p-4 flex items-center gap-4">
              <div
                className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center`}
              >
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-500">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Recent Projects
          </h2>
          <Link
            href="/dashboard/projects"
            className="text-sm text-indigo-600 hover:underline"
          >
            View all
          </Link>
        </div>
        {projects.length === 0 ? (
          <Card className="border-dashed border-2">
            <CardContent className="py-12 text-center">
              <FolderOpen className="mx-auto h-10 w-10 text-gray-400 mb-3" />
              <h3 className="font-semibold text-gray-900 mb-1">
                No projects yet
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                Create your first project to start your research quest!
              </p>
              <Link href="/dashboard/projects/new">
                <Button className="bg-indigo-600 hover:bg-indigo-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Project
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <Link
                key={project.id}
                href={`/dashboard/projects/${project.id}`}
              >
                <Card className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: project.color }}
                      />
                      <CardTitle className="text-base">{project.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-3">
                      {project.subject && (
                        <Badge variant="secondary" className="text-xs">
                          {project.subject}
                        </Badge>
                      )}
                      <Badge variant="outline" className="text-xs">
                        {project.format}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                      <span>{project._count.citations} citations</span>
                      <span>{project._count.notecards} notecards</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
