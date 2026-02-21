import { BookMarked, FileText, List, PenTool } from "lucide-react";

const steps = [
  {
    icon: BookMarked,
    step: "1",
    title: "Cite",
    description: "Add sources and generate perfect MLA citations automatically.",
  },
  {
    icon: FileText,
    step: "2",
    title: "Note",
    description: "Create notecards, tag key ideas, and link them to your sources.",
  },
  {
    icon: List,
    step: "3",
    title: "Outline",
    description: "Organize your notes into a structured outline with drag-and-drop.",
  },
  {
    icon: PenTool,
    step: "4",
    title: "Write",
    description: "Turn your outline into a polished paper with in-text citations.",
  },
];

export function HowItWorks() {
  return (
    <section className="py-20 px-6 bg-gray-50">
      <div className="mx-auto max-w-5xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
            Four steps to research mastery
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            A simple workflow that guides you from sources to finished paper.
          </p>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <div key={step.title} className="text-center">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mb-4 shadow-lg shadow-indigo-200">
                <step.icon className="w-7 h-7" />
              </div>
              <div className="text-sm font-semibold text-indigo-600 mb-1">
                Step {step.step}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {step.title}
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
