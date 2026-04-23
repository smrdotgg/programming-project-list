import { createMemo, For, Show } from "solid-js";
import {
  ArrowDownAZ,
  ArrowUpAZ,
  ArrowDown01,
  ArrowUp01,
  X,
  Search,
  ArrowDownWideNarrow,
  ArrowUpWideNarrow,
  SlidersHorizontal,
} from "lucide-solid";
import type { Category, Difficulty, FilterState, Project, SortField, SortOrder } from "../types";
import ProjectCard from "./ProjectCard";

const SORT_OPTIONS: { value: SortField; label: string }[] = [
  { value: "relevance", label: "Relevance" },
  { value: "index", label: "Index" },
  { value: "title", label: "Title" },
  { value: "difficulty", label: "Difficulty" },
];

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  difficult: "Difficult",
  f_you: "F You",
};

interface Props {
  projects: Project[];
  state: FilterState;
  onUpdate: (state: Partial<FilterState>) => void;
  onOpenFilters: () => void;
}

export default function ProjectList(props: Props) {
  const sortIcon = createMemo(() => {
    if (props.state.sortBy === "title") {
      return props.state.sortOrder === "asc" ? <ArrowDownAZ class="w-4 h-4" /> : <ArrowUpAZ class="w-4 h-4" />;
    }
    if (props.state.sortBy === "index") {
      return props.state.sortOrder === "asc" ? <ArrowDown01 class="w-4 h-4" /> : <ArrowUp01 class="w-4 h-4" />;
    }
    return props.state.sortOrder === "asc" ? <ArrowDownWideNarrow class="w-4 h-4" /> : <ArrowUpWideNarrow class="w-4 h-4" />;
  });

  const toggleSortOrder = () => {
    props.onUpdate({ sortOrder: props.state.sortOrder === "asc" ? "desc" : "asc" });
  };

  const setSortBy = (field: SortField) => {
    if (props.state.sortBy === field) {
      toggleSortOrder();
    } else {
      props.onUpdate({ sortBy: field, sortOrder: field === "relevance" ? "desc" : "asc" });
    }
  };

  const removeDifficulty = (d: Difficulty) => {
    const next = new Set(props.state.selectedDifficulties);
    next.delete(d);
    props.onUpdate({ selectedDifficulties: next });
  };

  const removeCategory = (c: Category) => {
    const next = new Set(props.state.selectedCategories);
    next.delete(c);
    props.onUpdate({ selectedCategories: next });
  };

  const activeFilters = createMemo(() => {
    const filters: { type: "difficulty" | "category"; value: string; raw: Difficulty | Category }[] = [];
    props.state.selectedDifficulties.forEach((d) => filters.push({ type: "difficulty", value: DIFFICULTY_LABELS[d], raw: d }));
    props.state.selectedCategories.forEach((c) => filters.push({ type: "category", value: c, raw: c }));
    return filters;
  });

  return (
    <div class="flex-1 min-w-0">
      {/* Header */}
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 class="text-2xl font-bold text-slate-900">Programming Projects</h1>
          <p class="text-sm text-slate-500 mt-1">
            {props.projects.length} project{props.projects.length !== 1 ? "s" : ""} found
          </p>
        </div>

        <div class="flex items-center gap-2">
          <span class="text-sm text-slate-500 hidden sm:inline">Sort by:</span>
          <div class="flex items-center bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
            <For each={SORT_OPTIONS}>
              {(option) => (
                <button
                  onClick={() => setSortBy(option.value)}
                  class={`px-3 py-2 text-sm font-medium transition-colors ${
                    props.state.sortBy === option.value
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {option.label}
                </button>
              )}
            </For>
            <button
              onClick={toggleSortOrder}
              class="px-2 py-2 text-slate-600 hover:bg-slate-50 border-l border-slate-200 transition-colors"
              title={`Sort ${props.state.sortOrder === "asc" ? "descending" : "ascending"}`}
            >
              {sortIcon()}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile filter button */}
      <div class="lg:hidden mb-4">
        <button
          onClick={props.onOpenFilters}
          class="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <SlidersHorizontal class="w-4 h-4" />
          Filters
          <Show when={activeFilters().length > 0}>
            <span class="ml-1 inline-flex items-center justify-center w-5 h-5 rounded-full bg-slate-900 text-white text-xs font-bold">
              {activeFilters().length}
            </span>
          </Show>
        </button>
      </div>

      {/* Active Filters */}
      <Show when={activeFilters().length > 0 || props.state.query}>
        <div class="flex flex-wrap items-center gap-2 mb-6">
          <Show when={props.state.query}>
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium ring-1 ring-blue-600/20">
              <Search class="w-3 h-3" />
              "{props.state.query}"
              <button
                onClick={() => props.onUpdate({ query: "" })}
                class="ml-0.5 p-0.5 rounded-full hover:bg-blue-100 transition-colors"
              >
                <X class="w-3 h-3" />
              </button>
            </span>
          </Show>
          <For each={activeFilters()}>
            {(filter: { type: "difficulty" | "category"; value: string; raw: Difficulty | Category }) => (
              <span
                class={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ring-1 ring-inset ${
                  filter.type === "difficulty"
                    ? "bg-slate-50 text-slate-700 ring-slate-600/20"
                    : "bg-slate-50 text-slate-700 ring-slate-600/20"
                }`}
              >
                {filter.value}
                <button
                  onClick={() =>
                    filter.type === "difficulty"
                      ? removeDifficulty(filter.raw as Difficulty)
                      : removeCategory(filter.raw as Category)
                  }
                  class="ml-0.5 p-0.5 rounded-full hover:bg-slate-200 transition-colors"
                >
                  <X class="w-3 h-3" />
                </button>
              </span>
            )}
          </For>
        </div>
      </Show>

      {/* Projects Grid */}
      <Show
        when={props.projects.length > 0}
        fallback={
          <div class="flex flex-col items-center justify-center py-20 text-center">
            <div class="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
              <Search class="w-8 h-8 text-slate-400" />
            </div>
            <h3 class="text-lg font-semibold text-slate-900">No projects found</h3>
            <p class="text-sm text-slate-500 mt-1 max-w-sm">
              Try adjusting your search or filters to find what you're looking for.
            </p>
          </div>
        }
      >
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <For each={props.projects}>
            {(project) => <ProjectCard project={project} />}
          </For>
        </div>
      </Show>
    </div>
  );
}
