import { useBoard } from "../contexts/board/BoardContext";
import { useEffect, useMemo, useState } from "react";
import { useBoardFilters } from "../contexts/board/BoardFiltersContext";
import { useInputCtx } from "../contexts/input/inputContext";
import useMondayBoard, { type Item } from "../hooks/useMondayBoard";
import { collectSprints, findActiveSprint } from "../utils/sprints";
import { useKeyboard } from "@opentui/react";

export type CreatedDateFilterValue = "all" | "today" | "week" | "month";

const createdDateFilterOptions: {
  name: string;
  description: string;
  value: CreatedDateFilterValue;
}[] = [
  { name: "All time", description: "", value: "all" },
  { name: "Today", description: "", value: "today" },
  { name: "This week", description: "", value: "week" },
  { name: "This month", description: "", value: "month" },
];

const Header = () => {
  const { board } = useBoard();
  const boardquery = useMondayBoard();

  const boardData = boardquery.data?.data.boards[0];

  const items: Item[] = boardData?.items_page?.items ?? [];
  const allSprints = useMemo(() => collectSprints(items), [items]);
  const activeSprint = useMemo(
    () => findActiveSprint(allSprints),
    [allSprints],
  );

  const filterContext = useBoardFilters();
  const inputContext = useInputCtx();

  const [nameFilterActive, setNameFilterActive] = useState<boolean>(false);
  const [createdDateFilterActive, setCreatedDateFilterActive] =
    useState<boolean>(false);

  useKeyboard((key) => {
    if (key.name === "n") {
      setNameFilterActive(true);
      inputContext.setLockKeybinds?.(true);
    } else if (key.name === "c") {
      setCreatedDateFilterActive(true);
      inputContext.setLockKeybinds?.(true);
    } else if (key.name === "escape") {
      if (nameFilterActive) {
        setNameFilterActive(false);
        inputContext.setLockKeybinds?.(false);
      }
      if (createdDateFilterActive) {
        setCreatedDateFilterActive(false);
        inputContext.setLockKeybinds?.(false);
      }
    }
  });

  useEffect(() => {
    if (filterContext.filters?.find((f) => f.id === "sprint")) return;
    if (!activeSprint?.name) return;
    filterContext.addFilter?.("sprint", activeSprint?.name);
  }, [activeSprint]);

  const sprintName = useMemo(() => {
    if (!(allSprints.length > 0)) return null;
    const value = filterContext.filters?.find(
      (filter) => filter.id === "sprint",
    )?.value;
    if (!value) return "All sprints";
    return value as string;
  }, [filterContext.filters, allSprints]);

  const createdDateFilterValue = useMemo(() => {
    const value = filterContext.filters?.find(
      (filter) => filter.id === "createdDate",
    )?.value as CreatedDateFilterValue | undefined;
    return value ?? "all";
  }, [filterContext.filters]);

  const createdDateLabel = useMemo(() => {
    const option = createdDateFilterOptions.find(
      (o) => o.value === createdDateFilterValue,
    );
    return option?.name ?? "All time";
  }, [createdDateFilterValue]);

  useEffect(() => {
    filterContext.addFilter?.("createdDate", createdDateFilterActive);
  }, []);

  return (
    <>
      <box height={6} flexDirection="row" width={"100%"}>
        <box height={3} borderStyle="rounded" borderColor={"#000"}>
          <text overflow={"hidden"} wrapMode="none" fg={"#000"}>
            {board?.name || "Choose board"}
          </text>
        </box>
        <box
          height={3}
          flexGrow={1}
          borderStyle="rounded"
          borderColor={"#000"}
          title="(n)"
          titleAlignment="bottomleft"
        >
          <input
            focused={nameFilterActive}
            onInput={(v) => {
              filterContext.addFilter?.("name", v);
            }}
            textColor={"#000"}
            cursorColor={"#000"}
            placeholderColor={"#000"}
            placeholder="..."
            onSubmit={() => {
              setNameFilterActive(false);
              inputContext.setLockKeybinds?.(false);
            }}
          />
        </box>
        <box
          minWidth={14}
          height={3}
          justifyContent="center"
          borderStyle="rounded"
          borderColor={"#000"}
        >
          {createdDateFilterActive ? (
            <select
              options={createdDateFilterOptions}
              backgroundColor={"transparent"}
              textColor={"#000"}
              focusedBackgroundColor={"transparent"}
              focusedTextColor={"#000"}
              onSelect={(_, option) => {
                if (option?.value === "all") {
                  filterContext.clearFilter?.("createdDate");
                } else {
                  filterContext.addFilter?.("createdDate", option?.value);
                }
                setCreatedDateFilterActive(false);
                inputContext.setLockKeybinds?.(false);
              }}
            />
          ) : (
            <text overflow={"hidden"} wrapMode="none" fg="#000">
              {createdDateLabel}
            </text>
          )}
        </box>
        {allSprints.length > 0 ? (
          <box
            minWidth={20}
            height={3}
            justifyContent="center"
            borderStyle="rounded"
            borderColor={"#000"}
          >
            <text overflow={"hidden"} wrapMode="none" fg="#000">
              {sprintName}
            </text>
          </box>
        ) : null}
      </box>
    </>
  );
};

export default Header;
