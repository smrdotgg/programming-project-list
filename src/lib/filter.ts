import Fuse from "fuse.js";
import rawData from "../assets/programming-problems.json";
import type { Category, Difficulty, FilterState, Project } from "../types";

interface RawProject {
  title: string;
  difficulty: string;
  index: number;
  category: string;
  comments?: string;
}

// Normalize raw JSON into typed Project array
const projects: Project[] = Object.entries(rawData as Record<string, RawProject>).map(([id, data]) => ({
  id,
  index: data.index,
  title: data.title,
  difficulty: data.difficulty as Difficulty,
  category: data.category as Category,
  comments: data.comments,
}));

const DIFFICULTIES: Difficulty[] = ["easy", "medium", "difficult", "f_you"];
const CATEGORIES: Category[] = [
  "algorithmic",
  "artificial intelligence",
  "compiler/interpreter/debugger",
  "emulation/modeling",
  "games",
  "practical",
  "unknown",
];

// Initialize Fuse for fuzzy search
const fuse = new Fuse(projects, {
  keys: ["title", "comments"],
  threshold: 0.4,
  includeScore: true,
  ignoreLocation: true,
  minMatchCharLength: 1,
});

export { projects, DIFFICULTIES, CATEGORIES };

const DIFFICULTY_ORDER: Record<Difficulty, number> = {
  easy: 0,
  medium: 1,
  difficult: 2,
  f_you: 3,
};

export function filterAndSort(state: FilterState): Project[] {
  let result: Project[] = [];

  // Step 1: Search
  if (state.query.trim()) {
    const fuseResults = fuse.search(state.query.trim());
    result = fuseResults.map((r) => r.item);
  } else {
    result = [...projects];
  }

  // Step 2: Filter by Difficulty (OR within group)
  if (state.selectedDifficulties.size > 0) {
    result = result.filter((p) => state.selectedDifficulties.has(p.difficulty));
  }

  // Step 3: Filter by Category (OR within group)
  if (state.selectedCategories.size > 0) {
    result = result.filter((p) => state.selectedCategories.has(p.category));
  }

  // Step 4: Sort
  const order = state.sortOrder === "asc" ? 1 : -1;

  result.sort((a, b) => {
    switch (state.sortBy) {
      case "relevance": {
        if (!state.query.trim()) {
          return (a.index - b.index) * order;
        }
        return 0;
      }
      case "index":
        return (a.index - b.index) * order;
      case "title":
        return a.title.localeCompare(b.title) * order;
      case "difficulty":
        return (DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty]) * order;
      default:
        return 0;
    }
  });

  return result;
}

export interface ReactiveCounts {
  counts: Map<Difficulty | Category, number>;
  unionCounts: Map<Difficulty | Category, number>;
}

export function getReactiveCounts(state: FilterState, targetGroup: "difficulty" | "category"): ReactiveCounts {
  const searchResults = state.query.trim()
    ? fuse.search(state.query.trim()).map((r) => r.item)
    : [...projects];

  if (targetGroup === "difficulty") {
    // Apply category filters (cross-group)
    const base = state.selectedCategories.size > 0
      ? searchResults.filter((p) => state.selectedCategories.has(p.category))
      : searchResults;

    const counts = new Map<Difficulty, number>();
    for (const p of base) {
      counts.set(p.difficulty, (counts.get(p.difficulty) || 0) + 1);
    }

    const unionCounts = new Map<Difficulty, number>();
    for (const difficulty of DIFFICULTIES) {
      const toggledSet = new Set(state.selectedDifficulties);
      if (toggledSet.has(difficulty)) {
        toggledSet.delete(difficulty);
      } else {
        toggledSet.add(difficulty);
      }

      let unionBase = [...searchResults];
      if (state.selectedCategories.size > 0) {
        unionBase = unionBase.filter((p) => state.selectedCategories.has(p.category));
      }
      if (toggledSet.size > 0) {
        unionBase = unionBase.filter((p) => toggledSet.has(p.difficulty));
      }
      unionCounts.set(difficulty, unionBase.length);
    }

    return { counts, unionCounts };
  } else {
    // Apply difficulty filters (cross-group)
    const base = state.selectedDifficulties.size > 0
      ? searchResults.filter((p) => state.selectedDifficulties.has(p.difficulty))
      : searchResults;

    const counts = new Map<Category, number>();
    for (const p of base) {
      counts.set(p.category, (counts.get(p.category) || 0) + 1);
    }

    const unionCounts = new Map<Category, number>();
    for (const category of CATEGORIES) {
      const toggledSet = new Set(state.selectedCategories);
      if (toggledSet.has(category)) {
        toggledSet.delete(category);
      } else {
        toggledSet.add(category);
      }

      let unionBase = [...searchResults];
      if (state.selectedDifficulties.size > 0) {
        unionBase = unionBase.filter((p) => state.selectedDifficulties.has(p.difficulty));
      }
      if (toggledSet.size > 0) {
        unionBase = unionBase.filter((p) => toggledSet.has(p.category));
      }
      unionCounts.set(category, unionBase.length);
    }

    return { counts, unionCounts };
  }
}
