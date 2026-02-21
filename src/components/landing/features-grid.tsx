import { BookOpen, StickyNote, Trophy, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: BookOpen,
    title: "AI Citations",
    description:
      "Generate perfect MLA citations in seconds. Just paste a URL or fill in the details — we handle the formatting.",
    color: "text-indigo-600",
    bg: "bg-indigo-50",
  },
  {
    icon: StickyNote,
    title: "Visual Notecards",
    description:
      "Drag-and-drop notecards on a kanban board. Organize by topic, link to sources, and build your argument visually.",
    color: "text-amber-600",
    bg: "bg-amber-50",
  },
  {
    icon: Trophy,
    title: "Gamified Progress",
    description:
      "Earn XP for every citation, notecard, and milestone. Level up from Research Rookie to Research Legend.",
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    icon: Users,
    title: "Collaboration",
    description:
      "Work with classmates in real-time. Share projects, see live cursors, and build bibliographies together.",
    color: "text-violet-600",
    bg: "bg-violet-50",
  },
];

export function FeaturesGrid() {
  return (
    <section className="py-20 px-6 bg-white">
      <div className="mx-auto max-w-5xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
            Everything you need to ace your research
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            Tools that make research feel less like homework and more like a game.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          {features.map((feature) => (
            <Card key={feature.title} className="border-0 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className={`w-12 h-12 rounded-xl ${feature.bg} flex items-center justify-center mb-4`}>
                  <feature.icon className={`w-6 h-6 ${feature.color}`} />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
