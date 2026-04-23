import { createMemo, For, Show } from "solid-js";
import {
  Check,
  Search,
  X,
} from "lucide-solid";
import type { Category, Difficulty, FilterState } from "../types";
import { getReactiveCounts, DIFFICULTIES, CATEGORIES } from "../lib/filter";

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  difficult: "Difficult",
  f_you: "F You",
};

interface Props {
  state: FilterState;
  onUpdate: (state: Partial<FilterState>) => void;
  resultCount: number;
  totalCount: number;
}

export default function FilterSidebar(props: Props) {
  const difficultyCounts = createMemo(() =>
    getReactiveCounts(props.state, "difficulty"),
  );

  const categoryCounts = createMemo(() =>
    getReactiveCounts(props.state, "category"),
  );

  const activeFilterCount = createMemo(() => {
    return props.state.selectedDifficulties.size + props.state.selectedCategories.size;
  });

  const toggleDifficulty = (d: Difficulty) => {
    const next = new Set(props.state.selectedDifficulties);
    if (next.has(d)) next.delete(d);
    else next.add(d);
    props.onUpdate({ selectedDifficulties: next });
  };

  const toggleCategory = (c: Category) => {
    const next = new Set(props.state.selectedCategories);
    if (next.has(c)) next.delete(c);
    else next.add(c);
    props.onUpdate({ selectedCategories: next });
  };

  const clearAll = () => {
    props.onUpdate({
      query: "",
      selectedDifficulties: new Set<Difficulty>(),
      selectedCategories: new Set<Category>(),
    });
  };

  return (
    <aside class="w-full lg:w-72 flex-shrink-0 lg:sticky lg:top-8 lg:max-h-[calc(100vh-4rem)] lg:overflow-y-auto space-y-6 pr-2">
      {/* Search */}
      <div class="space-y-2">
        <label class="text-sm font-semibold text-slate-700">Search</label>
        <div class="relative">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={props.state.query}
            onInput={(e) => props.onUpdate({ query: e.currentTarget.value })}
            placeholder="Search projects..."
            class="w-full pl-9 pr-8 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
          />
          <Show when={props.state.query}>
            <button
              onClick={() => props.onUpdate({ query: "" })}
              class="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X class="w-3.5 h-3.5" />
            </button>
          </Show>
        </div>
      </div>

      {/* Results summary */}
      <div class="flex items-center justify-between">
        <span class="text-sm text-slate-600">
          <span class="font-semibold text-slate-900">{props.resultCount}</span>
          {" / "}
          <span class="text-slate-500">{props.totalCount}</span> results
        </span>
        <Show when={activeFilterCount() > 0}>
          <button
            onClick={clearAll}
            class="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline transition-colors"
          >
            Clear all
          </button>
        </Show>
      </div>

      {/* Difficulty Filters */}
      <div class="space-y-3">
        <h3 class="text-sm font-semibold text-slate-700 uppercase tracking-wide">
          Difficulty
        </h3>
        <div class="space-y-1">
          <For each={DIFFICULTIES}>
            {(difficulty) => {
              const isChecked = () => props.state.selectedDifficulties.has(difficulty);
              const count = () => difficultyCounts().counts.get(difficulty) || 0;
              const unionCount = () => difficultyCounts().unionCounts.get(difficulty) || 0;
              const showUnion = () => !isChecked() && props.state.selectedDifficulties.size > 0;
              return (
                <button
                  onClick={() => toggleDifficulty(difficulty)}
                  class={`w-full flex items-center gap-3 px-2 py-1.5 rounded-md text-sm transition-colors ${
                    isChecked()
                      ? "bg-slate-100 text-slate-900"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <div
                    class={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                      isChecked()
                        ? "bg-blue-500 border-blue-500"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    <Show when={isChecked()}>
                      <Check class="w-3 h-3 text-white" />
                    </Show>
                  </div>
                  <span class="flex-1 text-left">{DIFFICULTY_LABELS[difficulty]}</span>
                  <span class="text-xs">
                    <span class={isChecked() ? "text-slate-500" : "text-slate-400"}>
                      {count()}
                    </span>
                    <Show when={showUnion()}>
                      <span class="text-slate-300 mx-0.5">→</span>
                      <span class={isChecked() ? "text-slate-500" : "text-slate-400"}>{unionCount()}</span>
                    </Show>
                  </span>
                </button>
              );
            }}
          </For>
        </div>
      </div>

      {/* Category Filters */}
      <div class="space-y-3">
        <h3 class="text-sm font-semibold text-slate-700 uppercase tracking-wide">
          Category
        </h3>
        <div class="space-y-1">
          <For each={CATEGORIES}>
            {(category) => {
              const isChecked = () => props.state.selectedCategories.has(category);
              const count = () => categoryCounts().counts.get(category) || 0;
              const unionCount = () => categoryCounts().unionCounts.get(category) || 0;
              const showUnion = () => !isChecked() && props.state.selectedCategories.size > 0;
              return (
                <button
                  onClick={() => toggleCategory(category)}
                  class={`w-full flex items-center gap-3 px-2 py-1.5 rounded-md text-sm transition-colors ${
                    isChecked()
                      ? "bg-slate-100 text-slate-900"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <div
                    class={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                      isChecked()
                        ? "bg-blue-500 border-blue-500"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    <Show when={isChecked()}>
                      <Check class="w-3 h-3 text-white" />
                    </Show>
                  </div>
                  <span class="flex-1 text-left capitalize">{category}</span>
                  <span class="text-xs">
                    <span class={isChecked() ? "text-slate-500" : "text-slate-400"}>
                      {count()}
                    </span>
                    <Show when={showUnion()}>
                      <span class="text-slate-300 mx-0.5">→</span>
                      <span class={isChecked() ? "text-slate-500" : "text-slate-400"}>{unionCount()}</span>
                    </Show>
                  </span>
                </button>
              );
            }}
          </For>
        </div>
      </div>
    </aside>
  );
}
