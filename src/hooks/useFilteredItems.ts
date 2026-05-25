import { useMemo } from "react";
import type { Item } from "../hooks/useMondayBoard";
import { useBoardFilters } from "../contexts/board/BoardFiltersContext";
import { getSprintNames, isCreatedWithin } from "../utils/tableHelpers";
import type { CreatedDateFilterValue } from "../components/Header";

export const useFilteredItems = (data: Item[]): Item[] => {
  const filtersContext = useBoardFilters();

  const filteredData = useMemo(() => {
    let result = data;

    // Apply sprint filter
    const sprintFilter = filtersContext.filters?.find(
      (filter) => filter.id === "sprint",
    );
    const target = sprintFilter?.value
      ? String(sprintFilter.value).toLowerCase()
      : undefined;

    if (target) {
      result = result.filter((item) =>
        getSprintNames(item).some((name) => name.toLowerCase() === target),
      );
    }

    // Apply creation date filter
    const createdDateFilter = filtersContext.filters?.find(
      (filter) => filter.id === "createdDate",
    );
    const createdDateValue = createdDateFilter?.value as
      | CreatedDateFilterValue
      | undefined;

    if (createdDateValue && createdDateValue !== "all") {
      result = result.filter((item) => isCreatedWithin(item, createdDateValue));
    }

    // Apply person filter
    const personFilter = filtersContext.filters?.find(
      (filter) => filter.id === "person",
    );
    const personId = personFilter?.value as string | undefined;

    if (personId) {
      result = result.filter((item) =>
        item.column_values.some((cv) => {
          if (cv.type === "people") {
            return cv.persons_and_teams?.some(
              (p: { id: number }) => String(p.id) === personId,
            );
          }
          return false;
        }),
      );
    }

    return result;
  }, [data, filtersContext.filters]);

  return filteredData;
};
