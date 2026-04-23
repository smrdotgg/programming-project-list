export type Difficulty = "easy" | "medium" | "difficult" | "f_you";

export type Category =
  | "algorithmic"
  | "artificial intelligence"
  | "compiler/interpreter/debugger"
  | "emulation/modeling"
  | "games"
  | "practical"
  | "unknown";

export interface Project {
  id: string;
  index: number;
  title: string;
  difficulty: Difficulty;
  category: Category;
  comments?: string;
}

export type SortField = "relevance" | "index" | "title" | "difficulty";
export type SortOrder = "asc" | "desc";

export interface FilterState {
  query: string;
  selectedDifficulties: Set<Difficulty>;
  selectedCategories: Set<Category>;
  sortBy: SortField;
  sortOrder: SortOrder;
}
