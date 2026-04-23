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

// Initialize Fuse for fuzzy search
const fuse = new Fuse(projects, {
  keys: ["title", "comments"],
  threshold: 0.4,
  includeScore: true,
  ignoreLocation: true,
  minMatchCharLength: 1,
});

export { projects };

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
        // When searching, maintain fuse relevance order (already sorted by fuse)
        // If not searching, fallback to index
        if (!state.query.trim()) {
          return (a.index - b.index) * order;
        }
        return 0; // keep fuse order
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

export function getCounts(query: string) {
  const allProjects = query.trim() ? fuse.search(query.trim()).map((r) => r.item) : [...projects];

  const difficultyCounts = new Map<Difficulty, number>();
  const categoryCounts = new Map<Category, number>();

  for (const p of allProjects) {
    difficultyCounts.set(p.difficulty, (difficultyCounts.get(p.difficulty) || 0) + 1);
    categoryCounts.set(p.category, (categoryCounts.get(p.category) || 0) + 1);
  }

  return { difficultyCounts, categoryCounts };
}
