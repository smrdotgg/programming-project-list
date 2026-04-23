import FilterPanel from "./FilterPanel";
import type { FilterState } from "../types";

interface Props {
  state: FilterState;
  onUpdate: (state: Partial<FilterState>) => void;
  resultCount: number;
  totalCount: number;
}

export default function FilterSidebar(props: Props) {
  return (
    <aside class="w-full lg:w-72 flex-shrink-0 lg:sticky lg:top-8 lg:max-h-[calc(100vh-4rem)] lg:overflow-y-auto pr-2">
      <FilterPanel {...props} />
    </aside>
  );
}
