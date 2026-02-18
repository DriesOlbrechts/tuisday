import { useEffect, useMemo, useState } from "react";
import useMondayBoard from "../hooks/useMondayBoard";
import {
  createColumnHelper,
  useReactTable,
  getCoreRowModel,
  flexRender,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  type PaginationState,
} from "@tanstack/react-table";
import type { Item, ColumnType } from "../hooks/useMondayBoard";
import { useBoard } from "../contexts/board/BoardContext";
import { useBoardFilters } from "../contexts/board/BoardFiltersContext";
import { useModal } from "../contexts/modal/ModalContext";
import { useKeyboard } from "@opentui/react";
import type { CreatedDateFilterValue } from "./Header";
import { getTheme } from "../utils/theme";

const theme = getTheme();

const getColumnFlex = (id: string) => (id === "name" ? 3 : 1);

const getStatusHex = (row: Item, columnTitle: string): string | undefined => {
  const cv = row.column_values.find((v) => v.column?.title === columnTitle);
  if (!cv || cv.type !== "status") return theme.fg;
  const label = cv.label ?? cv.text;
  return cv.column.settings?.labels.find((l) => l.label === label)?.hex;
};

// shorten long strings
const ellipsize = (s: string, max = 80): string =>
  s.length > max ? s.slice(0, max - 1) + "…" : s;

// get display text for a column value on an item
const getColumnText = (row: Item, columnTitle: string): string => {
  const cv = row.column_values.find((v) => v.column?.title === columnTitle);
  if (!cv) return "";

  if (cv.type === "file") return "";

  if (cv.text) return ellipsize(cv.text);
  if (cv.label) return ellipsize(cv.label);

  // Fallback: try to parse JSON in value, pick useful fields, or ellipsize
  if (cv.value) {
    try {
      const parsed = JSON.parse(cv.value);

      if (Array.isArray(parsed)) {
        // Try to join common display fields from array entries
        const parts = parsed
          .map((e) => e?.text ?? e?.label ?? e?.name ?? e?.title ?? e?.value)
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
      return ellipsize(String(cv.value));
    }
  }

  return "";
};

const getSprintNames = (row: Item): string[] => {
  const rel = row.column_values.find(
    (v) =>
      v.type === "board_relation" &&
      v.column?.title?.toLowerCase() === "sprint",
  );
  if (rel?.type !== "board_relation") return [];
  const names = rel?.linked_items?.map((li) => li?.name).filter(Boolean) ?? [];
  return names;
};

// Helper to check if an item was created within a date range
const isCreatedWithin = (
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

const ItemsTable = ({
  measurements,
}: {
  measurements: { width: number; height: number };
}) => {
  const boardquery = useMondayBoard();
  const boardContext = useBoard();
  const filtersContext = useBoardFilters();
  const { isModalOpen } = useModal();

  const board = boardquery.data?.data.boards[0];
  const data: Item[] = board?.items_page.items ?? [];

  const filteredData = useMemo(() => {
    let result = data;

    // Apply sprint filter
    const sprintFilter = filtersContext.filters?.find((f) => f.id === "sprint");
    const target = sprintFilter?.value
      ? String(sprintFilter.value).toLowerCase()
      : undefined;

    if (target) {
      result = result.filter((item) =>
        getSprintNames(item).some((n) => n.toLowerCase() === target),
      );
    }

    // Apply creation date filter
    const createdDateFilter = filtersContext.filters?.find(
      (f) => f.id === "createdDate",
    );
    const createdDateValue = createdDateFilter?.value as
      | CreatedDateFilterValue
      | undefined;

    if (createdDateValue && createdDateValue !== "all") {
      result = result.filter((item) => isCreatedWithin(item, createdDateValue));
    }

    return result;
  }, [data, filtersContext.filters]);

  // Build a title->type map from the data to filter excluded types
  const typeByTitle = useMemo(() => {
    const map = new Map<string, ColumnType | undefined>();
    for (const item of data) {
      for (const cv of item.column_values) {
        const title = cv.column?.title;
        if (!title) continue;
        if (!map.has(title)) map.set(title, cv.type);
      }
    }
    return map;
  }, [data]);

  const columnHelper = createColumnHelper<Item>();

  const columns = useMemo(() => {
    const base = [
      columnHelper.accessor("name", {
        id: "name",
        header: "Name",
        cell: (info) => info.getValue() ?? "",
      }),
    ];

    const excluded = new Set<ColumnType>(["file"]);
    const excludedTitles = new Set(["name", "sub tasks"]); // exclude by title
    const titles =
      board?.columns
        ?.map((c) => c.title)
        .filter(Boolean)
        .filter((title, idx, arr) => arr.indexOf(title) === idx) // dedupe
        .filter((title) => !excludedTitles.has(title.toLowerCase()))
        .filter((title) => {
          const t = typeByTitle.get(title);
          return t ? !excluded.has(t) : true;
        }) ?? [];

    const maxDynamic = Math.max(0, 5 - base.length); // total max 5
    const limitedTitles = titles.slice(0, maxDynamic);

    const dynamic = limitedTitles.map((title) =>
      columnHelper.accessor((row) => getColumnText(row, title), {
        id: title,
        header: title,
        cell: (info) => info.getValue() ?? "",
      }),
    );

    return [...base, ...dynamic];
  }, [board?.columns, typeByTitle]);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 30,
  });

  useEffect(() => {
    setPagination({
      pageIndex: boardContext?.currentPage || 0,
      // -1 for the header
      pageSize: measurements.height ? measurements.height - 1 : 30,
    });
  }, [measurements]);

  const filters = useMemo(() => {
    return filtersContext.filters?.filter(
      (f) => f.id !== "sprint" && f.id !== "createdDate",
    );
  }, [filtersContext.filters]);

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: (updater) => {
      setPagination((old) => {
        const newPaginationValue =
          updater instanceof Function ? updater(old) : updater;

        return newPaginationValue;
      });
    },
    state: {
      pagination,
      columnFilters: filters,
    },
  });

  useEffect(() => {
    boardContext.setCurrentPage?.(pagination.pageIndex);
  }, [pagination.pageIndex]);

  useEffect(
    () => {
      boardContext.setTotalPages?.(table.getPageCount());
    },
    [
      /*filteredData*/
    ],
  );

  const colCount = Math.max(1, table.getVisibleLeafColumns().length);
  const colWidth = Math.max(
    1,
    Math.floor((measurements.width || 60) / colCount),
  );

  const [activeIndex, setActiveIndex] = useState(0);

  // Keep activeIndex within bounds when rows change (pagination or data)
  const rows = table.getRowModel().rows;
  useEffect(() => {
    if (rows.length === 0) {
      setActiveIndex(0);
    } else {
      setActiveIndex((idx) => Math.max(0, Math.min(idx, rows.length - 1)));
    }
  }, [rows.length]);

  // Keep selected item in sync with active row
  useEffect(() => {
    const row = rows[activeIndex];
    if (!row) {
      boardContext.setSelectedItem?.(undefined);
      return;
    }
    boardContext.setSelectedItem?.(row.original);
  }, [activeIndex, rows, boardContext]);

  // Arrow key navigation - disabled when modal is open
  useKeyboard((key) => {
    if (rows.length === 0) return;
    if (key.name === "up") {
      setActiveIndex((prev) => (prev - 1 + rows.length) % rows.length);
    } else if (key.name === "down") {
      setActiveIndex((prev) => (prev + 1) % rows.length);
    } else if (key.name === "right") {
      if (table.getCanNextPage()) {
        table.nextPage();
        setActiveIndex(0);
      }
    } else if (key.name === "left") {
      if (table.getCanPreviousPage()) {
        setActiveIndex(0);
        table.previousPage();
      }
    }
  });

  if (boardquery.status === "pending") {
    return (
      <box>
        <text fg={"#00FF44"}>Loading board…</text>
      </box>
    );
  }
  if (boardquery.error) {
    return (
      <box>
        <text fg="red">Error: {boardquery.error.message}</text>
      </box>
    );
  }
  if (!board) {
    return (
      <box>
        <text fg={theme.fg}>No board data.</text>
      </box>
    );
  }

  return (
    <box flexDirection="column" overflow="hidden" flexGrow={1}>
      {table.getHeaderGroups().map((headerGroup) => (
        <box
          key={headerGroup.id}
          flexDirection="row"
          gap={1}
          backgroundColor={"#5E69FE"}
        >
          {headerGroup.headers.map((header) => (
            <box
              flexGrow={getColumnFlex(header.column.id)}
              flexShrink={1}
              flexBasis={0}
              key={header.id}
              width={colWidth}
              paddingLeft={1}
              paddingRight={1}
              overflow="hidden"
            >
              <text wrapMode="none" overflow="hidden" fg={theme.fg}>
                {flexRender(
                  header.column.columnDef.header,
                  header.getContext(),
                )}
              </text>
            </box>
          ))}
        </box>
      ))}

      {rows.map((row, index) => {
        const isActive = index === activeIndex;
        return (
          <box
            key={row.id}
            flexDirection="row"
            alignItems="center"
            marginBottom={0}
            gap={1}
            backgroundColor={isActive ? "#9DA4FF" : undefined}
          >
            {row.getVisibleCells().map((cell) => {
              return (
                <box
                  flexGrow={getColumnFlex(cell.column.id)}
                  flexShrink={1}
                  flexBasis={0}
                  key={cell.id}
                  width={colWidth}
                  paddingLeft={1}
                  paddingRight={1}
                  overflow="hidden"
                >
                  <text
                    overflow="hidden"
                    wrapMode="none"
                    fg={
                      isActive
                        ? theme.fg
                        : getStatusHex(row.original, cell.column.id)
                    }
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </text>
                </box>
              );
            })}
          </box>
        );
      })}
    </box>
  );
};

export default ItemsTable;
