import type { Project } from "../types";

const DIFFICULTY_LABELS = {
  easy: "Easy",
  medium: "Medium",
  difficult: "Difficult",
  f_you: "F You",
} as const;

const DIFFICULTY_COLORS = {
  easy: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  medium: "bg-amber-50 text-amber-700 ring-amber-600/20",
  difficult: "bg-rose-50 text-rose-700 ring-rose-600/20",
  f_you: "bg-purple-50 text-purple-700 ring-purple-600/20",
} as const;

const CATEGORY_COLORS: Record<string, string> = {
  algorithmic: "bg-blue-50 text-blue-700 ring-blue-600/20",
  "artificial intelligence": "bg-violet-50 text-violet-700 ring-violet-600/20",
  "compiler/interpreter/debugger": "bg-orange-50 text-orange-700 ring-orange-600/20",
  "emulation/modeling": "bg-cyan-50 text-cyan-700 ring-cyan-600/20",
  games: "bg-pink-50 text-pink-700 ring-pink-600/20",
  practical: "bg-teal-50 text-teal-700 ring-teal-600/20",
  unknown: "bg-gray-50 text-gray-700 ring-gray-600/20",
};

interface Props {
  project: Project;
}

export default function ProjectCard(props: Props) {
  return (
    <div class="group relative flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200">
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-center gap-2">
          <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600">
            {props.project.index}
          </span>
          <h3 class="text-base font-semibold text-slate-900 leading-snug">
            {props.project.title}
          </h3>
        </div>
      </div>

      <div class="flex flex-wrap gap-2">
        <span
          class={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${DIFFICULTY_COLORS[props.project.difficulty]}`}
        >
          {DIFFICULTY_LABELS[props.project.difficulty]}
        </span>
        <span
          class={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset capitalize ${CATEGORY_COLORS[props.project.category] || "bg-gray-50 text-gray-700 ring-gray-600/20"}`}
        >
          {props.project.category}
        </span>
      </div>

      {props.project.comments && (
        <p class="text-sm text-slate-500 leading-relaxed">
          {props.project.comments}
        </p>
      )}
    </div>
  );
}
