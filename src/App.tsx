import { createMemo, createSignal, Show } from "solid-js";
import type { Component } from "solid-js";
import { Search, X } from "lucide-solid";
import type { Category, Difficulty, FilterState } from "./types";
import { filterAndSort, projects } from "./lib/filter";
import FilterSidebar from "./components/FilterSidebar";
import FilterPanel from "./components/FilterPanel";
import FilterSheet from "./components/FilterSheet";
import ProjectList from "./components/ProjectList";
import "./index.css";

const App: Component = () => {
  const [state, setState] = createSignal<FilterState>({
    query: "",
    selectedDifficulties: new Set<Difficulty>(),
    selectedCategories: new Set<Category>(),
    sortBy: "index",
    sortOrder: "asc",
  });

  const [isFilterOpen, setIsFilterOpen] = createSignal(false);

  const updateState = (partial: Partial<FilterState>) => {
    setState((prev) => ({
      ...prev,
      ...partial,
      // When query changes, switch to relevance sort if there was no explicit sort change
      ...(partial.query !== undefined && partial.query.trim() && prev.sortBy !== "relevance" && partial.sortBy === undefined
        ? { sortBy: "relevance", sortOrder: "desc" }
        : {}),
      // When query is cleared and sort is relevance, switch back to index
      ...(partial.query !== undefined && !partial.query.trim() && prev.sortBy === "relevance" && partial.sortBy === undefined
        ? { sortBy: "index", sortOrder: "asc" }
        : {}),
    }));
  };

  const filteredProjects = createMemo(() => filterAndSort(state()));

  return (
    <div class="min-h-screen bg-slate-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Mobile Search */}
        <div class="lg:hidden mb-6">
          <div class="relative w-full">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={state().query}
              onInput={(e) => updateState({ query: e.currentTarget.value })}
              placeholder="Search projects..."
              class="w-full pl-9 pr-8 py-2.5 rounded-lg border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow shadow-sm"
            />
            <Show when={state().query}>
              <button
                onClick={() => updateState({ query: "" })}
                class="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X class="w-3.5 h-3.5" />
              </button>
            </Show>
          </div>
        </div>

        <div class="flex flex-col lg:flex-row lg:items-start gap-8 lg:h-[calc(100vh-4rem)]">
          {/* Desktop sidebar */}
          <div class="hidden lg:block lg:max-h-full lg:overflow-y-auto">
            <FilterSidebar
              state={state()}
              onUpdate={updateState}
              resultCount={filteredProjects().length}
              totalCount={projects.length}
            />
          </div>

          <div class="flex-1 lg:max-h-full lg:overflow-y-auto">
            <ProjectList
              projects={filteredProjects()}
              state={state()}
              onUpdate={updateState}
              onOpenFilters={() => setIsFilterOpen(true)}
            />
          </div>

          {/* Mobile filter sheet */}
          <FilterSheet
            isOpen={isFilterOpen()}
            onClose={() => setIsFilterOpen(false)}
            resultCount={filteredProjects().length}
          >
            <FilterPanel
              state={state()}
              onUpdate={updateState}
              resultCount={filteredProjects().length}
              totalCount={projects.length}
            />
          </FilterSheet>
        </div>
      </div>
    </div>
  );
};

export default App;
