import { useBoard } from "../contexts/board/BoardContext";
import { useEffect, useMemo, useState } from "react";
import { useBoardFilters } from "../contexts/board/BoardFiltersContext";
import { useInputCtx } from "../contexts/input/InputContext";
import useMondayBoard from "../hooks/useMondayBoard";
import type { Item } from "../types/monday";
import { collectSprints, findActiveSprint } from "../utils/sprints";
import { useKeyboard } from "@opentui/react";
import OverlayDropdown from "./OverlayDropdown";
import { useQuery } from "@tanstack/react-query";
import graphQL from "../utils/graphQLFetch";
import { useOverlay } from "../contexts/overlay/OverlayContext";
import { BoardUsersQuery, MeQuery } from "../utils/queries";
import type { BoardUsersResponse, MeResponse } from "../types/api";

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
  const boardContext = useBoard();
  const { board } = boardContext;
  const boardquery = useMondayBoard();
  const { setOverlay } = useOverlay();

  const boardData = boardquery.data;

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
  const [sprintPickerActive, setSprintPickerActive] = useState<boolean>(false);
  const [personPickerActive, setPersonPickerActive] = useState<boolean>(false);

  // Fetch board subscribers for person filter
  const boardUsersQuery = useQuery<{ id: string; name: string }[]>({
    queryKey: ["board-users", board?.id],
    enabled: !!board?.id,
    queryFn: async () => {
      const res = await graphQL(BoardUsersQuery, { boardId: board!.id });
      if (!res.ok) return [];
      const json = (await res.json()) as BoardUsersResponse;
      return json.data.boards[0]?.subscribers ?? [];
    },
  });
  const boardUsers = boardUsersQuery.data ?? [];

  // Fetch current user for default person filter
  const meQuery = useQuery<{ id: string; name: string }>({
    queryKey: ["me"],
    queryFn: async () => {
      const res = await graphQL(MeQuery);
      if (!res.ok) throw new Error("Failed to fetch current user");
      const json = (await res.json()) as MeResponse;
      return json.data.me;
    },
  });

  // Default person filter to current user
  useEffect(() => {
    if (!meQuery.data) return;
    if (filterContext.filters?.find((f) => f.id === "person")) return;
    filterContext.addFilter?.("person", meQuery.data.id);
  }, [meQuery.data]);

  useKeyboard((key) => {
    // When an input is active, only allow escape to close the active overlay
    if (inputContext.lockKeybinds) {
      if (key.name === "escape") {
        if (nameFilterActive) {
          setNameFilterActive(false);
          inputContext.setLockKeybinds?.(false);
        }
        if (createdDateFilterActive) {
          setCreatedDateFilterActive(false);
          inputContext.setLockKeybinds?.(false);
        }
        if (sprintPickerActive) {
          setSprintPickerActive(false);
          inputContext.setLockKeybinds?.(false);
        }
        if (personPickerActive) {
          setPersonPickerActive(false);
          inputContext.setLockKeybinds?.(false);
        }
      }
      return;
    }

    // Don't activate filters when the detail panel is focused
    if (boardContext.formFocused) return;

    if (key.name === "n") {
      setNameFilterActive(true);
      inputContext.setLockKeybinds?.(true);
    } else if (key.name === "c") {
      setCreatedDateFilterActive(true);
      inputContext.setLockKeybinds?.(true);
    } else if (key.name === "s" && allSprints.length > 0) {
      setSprintPickerActive(true);
      inputContext.setLockKeybinds?.(true);
    } else if (key.name === "p" && boardUsers.length > 0) {
      setPersonPickerActive(true);
      inputContext.setLockKeybinds?.(true);
    }
  });

  useEffect(() => {
    if (filterContext.filters?.find((filter) => filter.id === "sprint")) return;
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
      (option) => option.value === createdDateFilterValue,
    );
    return option?.name ?? "All time";
  }, [createdDateFilterValue]);

  const personFilterValue = useMemo(() => {
    const value = filterContext.filters?.find(
      (filter) => filter.id === "person",
    )?.value as string | undefined;
    return value ?? null;
  }, [filterContext.filters]);

  const personLabel = useMemo(() => {
    if (!personFilterValue) return "All people";
    const user = boardUsers.find((u) => u.id === personFilterValue);
    return user?.name ?? "All people";
  }, [personFilterValue, boardUsers]);

  useEffect(() => {
    filterContext.addFilter?.("createdDate", createdDateFilterActive);
  }, []);

  // Push dropdown overlays to the top-level overlay context so they render above everything
  useEffect(() => {
    if (createdDateFilterActive) {
      setOverlay(
        <OverlayDropdown
          options={createdDateFilterOptions}
          selectedIndex={createdDateFilterOptions.findIndex(
            (option) => option.value === createdDateFilterValue,
          )}
          top={3}
          right={allSprints.length > 0 ? 20 : 0}
          width={20}
          height={createdDateFilterOptions.length + 2}
          onSelect={(value) => {
            if (value === "all") {
              filterContext.clearFilter?.("createdDate");
            } else {
              filterContext.addFilter?.("createdDate", value);
            }
            setCreatedDateFilterActive(false);
            inputContext.setLockKeybinds?.(false);
          }}
          onClose={() => {
            setCreatedDateFilterActive(false);
            inputContext.setLockKeybinds?.(false);
          }}
        />,
      );
    } else if (sprintPickerActive && allSprints.length > 0) {
      const sprintPickerOptions = [
        { name: "All sprints", value: "__all__" },
        ...allSprints
          .map((sprint) => sprint?.name)
          .filter((name): name is string => Boolean(name))
          .filter((name, index, allNames) => allNames.indexOf(name) === index)
          .map((name) => ({ name, value: name })),
      ];
      const currentSprintValue =
        sprintName === "All sprints" ? "__all__" : sprintName;
      const selectedSprintIndex = Math.max(
        0,
        sprintPickerOptions.findIndex(
          (option) => option.value === currentSprintValue,
        ),
      );
      setOverlay(
        <OverlayDropdown
          searchable
          searchPlaceholder="Search sprints…"
          options={sprintPickerOptions}
          selectedIndex={selectedSprintIndex}
          top={3}
          right={0}
          onSelect={(value) => {
            if (value === "__all__") {
              filterContext.clearFilter?.("sprint");
            } else {
              filterContext.addFilter?.("sprint", value);
            }
            setSprintPickerActive(false);
            inputContext.setLockKeybinds?.(false);
          }}
          onClose={() => {
            setSprintPickerActive(false);
            inputContext.setLockKeybinds?.(false);
          }}
        />,
      );
    } else if (personPickerActive && boardUsers.length > 0) {
      const personOptions = [
        { name: "All people", value: "__all__" },
        ...boardUsers.map((u) => ({ name: u.name, value: u.id })),
      ];
      const selectedPersonIndex = Math.max(
        0,
        personOptions.findIndex(
          (option) => option.value === (personFilterValue ?? "__all__"),
        ),
      );
      setOverlay(
        <OverlayDropdown
          searchable
          searchPlaceholder="Search people…"
          options={personOptions}
          selectedIndex={selectedPersonIndex}
          top={6}
          left={0}
          onSelect={(value) => {
            if (value === "__all__") {
              filterContext.clearFilter?.("person");
            } else {
              filterContext.addFilter?.("person", value);
            }
            setPersonPickerActive(false);
            inputContext.setLockKeybinds?.(false);
          }}
          onClose={() => {
            setPersonPickerActive(false);
            inputContext.setLockKeybinds?.(false);
          }}
        />,
      );
    } else {
      setOverlay(null);
    }
  }, [
    createdDateFilterActive,
    sprintPickerActive,
    personPickerActive,
    createdDateFilterValue,
    sprintName,
    personFilterValue,
    allSprints,
    boardUsers,
  ]);

  return (
    <box height={6} flexDirection="column" width={"100%"}>
      <box flexDirection="row" height={3}>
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
          title="name"
          titleAlignment="left"
          bottomTitle="(n)"
          bottomTitleAlignment="right"
        >
          <input
            focused={nameFilterActive}
            onInput={(inputValue) => {
              filterContext.addFilter?.("name", inputValue);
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
          title="created"
          titleAlignment="left"
          bottomTitle="(c)"
          bottomTitleAlignment="right"
        >
          <text overflow={"hidden"} wrapMode="none" fg="#000">
            {createdDateLabel}
          </text>
        </box>
        {allSprints.length > 0 ? (
          <box
            minWidth={20}
            height={3}
            justifyContent="center"
            borderStyle="rounded"
            borderColor={"#000"}
            title="sprint"
            titleAlignment="left"
            bottomTitle="(s)"
            bottomTitleAlignment="right"
          >
            <text overflow={"hidden"} wrapMode="none" fg="#000">
              {sprintName}
            </text>
          </box>
        ) : null}
      </box>
      <box flexDirection="row" height={3}>
        {boardUsers.length > 0 ? (
          <box
            minWidth={16}
            height={3}
            justifyContent="center"
            borderStyle="rounded"
            borderColor={"#000"}
            title="Person"
            titleAlignment="left"
            bottomTitle="(p)"
            bottomTitleAlignment="right"
          >
            <text overflow={"hidden"} wrapMode="none" fg="#000">
              {personLabel}
            </text>
          </box>
        ) : null}
      </box>
    </box>
  );
};

export default Header;
