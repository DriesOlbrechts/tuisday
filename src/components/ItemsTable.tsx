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
import { useInputCtx } from "../contexts/input/InputContext";
import { useKeyboard } from "@opentui/react";
import { getTheme } from "../utils/theme";
import {
  getStatusHex,
  getColumnText,
  getColumnFlex,
} from "../utils/tableHelpers";
import { useFilteredItems } from "../hooks/useFilteredItems";

const theme = getTheme();

const ItemsTable = ({
  measurements,
}: {
  measurements: { width: number; height: number };
}) => {
  const boardquery = useMondayBoard();
  const boardContext = useBoard();
  const filtersContext = useBoardFilters();
  const { lockKeybinds } = useInputCtx();

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 30,
  });

  const board = useMemo(() => {
    return boardquery.data;
  }, [boardquery]);

  const data: Item[] = useMemo(() => board?.items_page.items ?? [], [board]);

  const filteredData = useFilteredItems(data);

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
        ?.map((col) => col.title)
        .filter(Boolean)
        .filter((title, index, allTitles) => allTitles.indexOf(title) === index) // dedupe
        .filter((title) => !excludedTitles.has(title.toLowerCase()))
        .filter((title) => {
          const colType = typeByTitle.get(title);
          return colType ? !excluded.has(colType) : true;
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

  useEffect(() => {
    setPagination({
      pageIndex: boardContext?.currentPage || 0,
      // -1 for the header
      pageSize: measurements.height ? measurements.height - 1 : 30,
    });
  }, [measurements]);

  const filters = useMemo(() => {
    return filtersContext.filters?.filter((filter) => filter.id === "name");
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
    boardContext.setCurrentPage?.(pagination.pageIndex + 1);
  }, [pagination.pageIndex]);

  useEffect(() => {
    boardContext.setTotalPages?.(table.getPageCount());
  }, [filteredData]);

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
      setActiveIndex((currentIndex) =>
        Math.max(0, Math.min(currentIndex, rows.length - 1)),
      );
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

  // Arrow key navigation - disabled when modal is open, form is focused, or keybinds are locked
  useKeyboard((key) => {
    if (rows.length === 0) return;
    if (boardContext.formFocused) return; // form mode: hand off all keys to ItemDetails
    if (lockKeybinds) return; // another component has locked input (e.g. dropdown open)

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
    } else if (key.name === "return") {
      // Enter: activate form mode for the selected item
      if (boardContext.selectedItem) {
        boardContext.setFormFocused?.(true);
      }
    }
  });

  if (boardquery.status === "pending") {
    return (
      <box
        width={"100%"}
        height={"100%"}
        justifyContent="center"
        alignItems="center"
      >
        <text fg={theme.secondary}>Fetching board from monday…</text>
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
