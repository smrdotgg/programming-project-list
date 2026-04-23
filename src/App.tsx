import { createMemo, createSignal } from "solid-js";
import type { Component } from "solid-js";
import type { Category, Difficulty, FilterState } from "./types";
import { filterAndSort, projects } from "./lib/filter";
import FilterSidebar from "./components/FilterSidebar";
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
        <div class="flex flex-col lg:flex-row lg:items-start gap-8">
          <FilterSidebar
            state={state()}
            onUpdate={updateState}
            resultCount={filteredProjects().length}
            totalCount={projects.length}
          />
          <ProjectList
            projects={filteredProjects()}
            state={state()}
            onUpdate={updateState}
          />
        </div>
      </div>
    </div>
  );
};

export default App;
