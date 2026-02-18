import { type PropsWithChildren, useCallback, useMemo, useState } from "react";
import { BoardFiltersContext, type Filter } from "./BoardFiltersContext";

export const BoardFiltersProvider = ({ children }: PropsWithChildren) => {
  const [filters, setFilters] = useState<Filter[] | undefined>();

  const addFilter = useCallback((id: string, value: unknown) => {
    setFilters((prev) => {
      const current = prev ?? [];
      const idx = current.findIndex((f) => f.id === id);

      if (idx >= 0) {
        const existing = current[idx];
        // If the value didn't actually change, keep the same array reference
        if (Object.is(existing?.value, value)) {
          return prev;
        }
        // Otherwise, copy and replace only the changed item
        const next = current.slice();
        next[idx] = { id, value };
        return next;
      }

      // Add new filter
      return [...current, { id, value }];
    });
  }, []);

  const clearFilter = useCallback((id: string) => {
    setFilters((prev) => {
      const current = prev ?? [];
      const next = current.filter((c) => c.id !== id);

      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      filters,
      setFilters,
      addFilter,
      clearFilter,
    }),
    [filters],
  );

  return <BoardFiltersContext value={value}>{children}</BoardFiltersContext>;
};
