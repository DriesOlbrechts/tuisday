import { getTheme } from "../utils/theme";
import type { Item, ColumnType } from "../hooks/useMondayBoard";
import type { CreatedDateFilterValue } from "../components/Header";

const theme = getTheme();

export const getColumnFlex = (id: string) => (id === "name" ? 3 : 1);

export const getStatusHex = (
  row: Item,
  columnTitle: string,
): string | undefined => {
  const columnValue = row.column_values.find(
    (cv) => cv.column?.title === columnTitle,
  );
  if (!columnValue || columnValue.type !== "status") return theme.fg;
  const label = columnValue.label ?? columnValue.text;
  return columnValue.column.settings?.labels.find(
    (labelOption) => labelOption.label === label,
  )?.hex;
};

export const ellipsize = (s: string, max = 80): string =>
  s.length > max ? s.slice(0, max - 1) + "…" : s;

export const getColumnText = (row: Item, columnTitle: string): string => {
  const columnValue = row.column_values.find(
    (cv) => cv.column?.title === columnTitle,
  );
  if (!columnValue) return "";

  if (columnValue.type === "file") return "";

  if (columnValue.text) return ellipsize(columnValue.text);
  if (columnValue.label) return ellipsize(columnValue.label);

  // Fallback: try to parse JSON in value, pick useful fields, or ellipsize
  if (columnValue.value) {
    try {
      const parsed = JSON.parse(columnValue.value);

      if (Array.isArray(parsed)) {
        // Try to join common display fields from array entries
        const parts = parsed
          .map(
            (entry) =>
              entry?.text ??
              entry?.label ??
              entry?.name ??
              entry?.title ??
              entry?.value,
          )
          .filter(Boolean);
        if (parts.length) return ellipsize(parts.join(", "));
        return `Items: ${parsed.length}`;
      }

      if (typeof parsed === "object" && parsed) {
        const fields = [
          "display_value",
          "text",
          "label",
          "title",
          "name",
          "value",
        ];
        for (const key of fields) {
          if (parsed[key] != null) return ellipsize(String(parsed[key]));
        }
        // As a last resort, show a compact string
        return ellipsize(JSON.stringify(parsed));
      }

      return ellipsize(String(parsed));
    } catch {
      return ellipsize(String(columnValue.value));
    }
  }

  return "";
};

export const getSprintNames = (row: Item): string[] => {
  const sprintRelation = row.column_values.find(
    (cv) =>
      cv.type === "board_relation" &&
      cv.column?.title?.toLowerCase() === "sprint",
  );
  if (sprintRelation?.type !== "board_relation") return [];
  const names =
    sprintRelation?.linked_items
      ?.map((linkedItem) => linkedItem?.name)
      .filter(Boolean) ?? [];
  return names;
};

// Helper to check if an item was created within a date range
export const isCreatedWithin = (
  item: Item,
  filter: CreatedDateFilterValue,
): boolean => {
  if (filter === "all" || !item.created_at) return true;

  const createdDate = new Date(item.created_at);
  const now = new Date();

  switch (filter) {
    case "today": {
      const startOfDay = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
      );
      return createdDate >= startOfDay;
    }
    case "week": {
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());
      startOfWeek.setHours(0, 0, 0, 0);
      return createdDate >= startOfWeek;
    }
    case "month": {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      return createdDate >= startOfMonth;
    }
    default:
      return true;
  }
};
