import Fuse from "fuse.js";
import useMondayBoards from "../hooks/useMondayBoards";
import { useMemo, useRef, useState } from "react";
import { useBoard } from "../contexts/board/BoardContext";
import { usePages } from "../contexts/pages/PagesContext";
import type { Board } from "../types/monday";
import { useInputCtx } from "../contexts/input/InputContext";
import { useKeyboard } from "@opentui/react";
import { getTheme } from "../utils/theme";
import type { SelectRenderable } from "@opentui/core";

const theme = getTheme();

const fuzeOptions = {
  includeScore: true,
  keys: ["name"],
};

type BoardSelectorProps = {
  closeModal?: () => void;
};

const BoardsSelector = ({ closeModal }: BoardSelectorProps) => {
  const [filter, setFilter] = useState("");
  const [inputEnabled, setInputEnabled] = useState(false);
  const selectRef = useRef<SelectRenderable>(null);

  const boards = useMondayBoards();

  const inputContext = useInputCtx();
  const boardContext = useBoard();
  const pagesContext = usePages();

  const options = useMemo(() => {
    if (!boards.data) return [];
    const fuse = new Fuse(boards.data, fuzeOptions);
    const fuzzyResults = fuse.search(filter);

    if (fuzzyResults.length === 0) {
      return boards.data.map((board) => ({
        name: board.name,
        description: "",
        value: JSON.stringify({
          id: board.id,
          name: board.name,
        }),
      }));
    }
    return fuzzyResults.map((board) => ({
      name: board.item.name,
      description: "",
      value: JSON.stringify({
        id: board.item.id,
        name: board.item.name,
      }),
    }));
  }, [boards.data, filter]);

  useKeyboard((key) => {
    switch (key.name) {
      case "/":
        setInputEnabled(true);
        inputContext.setLockKeybinds?.(true);
        break;
      case "escape":
        setInputEnabled(false);
        inputContext.setLockKeybinds?.(false);
        break;
      case "up":
        selectRef.current?.moveUp();
        break;
      case "down":
        selectRef.current?.moveDown();
        break;
      case "return":
        selectRef.current?.selectCurrent();
        break;
    }
  });

  if (boards.status !== "success") {
    return (
      <box
        flexDirection="column"
        flexGrow={1}
        alignItems="center"
        justifyContent="center"
      >
        {boards.status === "pending" ? (
          <text fg={theme.secondary}>fetching monday...</text>
        ) : (
          <text fg={theme.error}>Failed to fetch monday data</text>
        )}
      </box>
    );
  }

  return (
    <box flexDirection="column" flexGrow={1}>
      <box flexDirection="column" flexGrow={1}>
        <select
          ref={selectRef}
          backgroundColor={"transparent"}
          textColor={theme.fg}
          focusedBackgroundColor={"transparent"}
          focusedTextColor={theme.fg}
          selectedBackgroundColor={theme.primary}
          selectedTextColor={"#fff"}
          showDescription={false}
          flexGrow={1}
          options={options}
          focused={!inputEnabled}
          onSelect={(_, option) => {
            boardContext.setBoard?.(JSON.parse(option?.value) as Board);
            pagesContext.setCurrentpage?.("board");
            inputContext.setLockKeybinds?.(false);
            closeModal?.();
          }}
        />
      </box>
      <box flexDirection="row" borderStyle="rounded" borderColor={theme.fg}>
        <input
          placeholder={inputEnabled ? "[ESC] to exit" : "[/] to enter"}
          width={"100%"}
          cursorColor={theme.fg}
          placeholderColor={theme.dimmed}
          textColor={theme.fg}
          onInput={(e) => {
            setFilter(e);
          }}
          focused={inputEnabled}
        />
      </box>
    </box>
  );
};

export default BoardsSelector;
