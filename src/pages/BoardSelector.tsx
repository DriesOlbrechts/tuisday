import useMondayBoards from "../hooks/useMondayBoards";
import { useMemo, useState } from "react";
import Fuse from "fuse.js";
import { useBoard } from "../contexts/board/BoardContext";
import { usePages } from "../contexts/pages/PagesContext";
import { type Board } from "../hooks/useMondayBoard";
import { useInputCtx } from "../contexts/input/inputContext";
import { useKeyboard } from "@opentui/react";
import { RGBA } from "@opentui/core";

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
    if (key.name === "/") {
      setInputEnabled(true);
      inputContext.setLockKeybinds?.(true);
    } else if (key.name === "escape") {
      setInputEnabled(false);
      inputContext.setLockKeybinds?.(false);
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
          <text fg={"#00FF00"}>fetching monday...</text>
        ) : (
          <text fg={"#FF0000"}>Failed to fetch monday data</text>
        )}
      </box>
    );
  }

  return (
    <box flexDirection="column" gap={4} flexGrow={1}>
      <box flexDirection="column" flexGrow={1}>
        <select
          backgroundColor={"transparent"}
          textColor={"#000"}
          focusedBackgroundColor={"transparent"}
          focusedTextColor={"#000"}
          height={"100%"}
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
      <box flexDirection="row" height={1}>
        <input
          width={"100%"}
          cursorColor={"#000"}
          placeholderColor={"#000"}
          textColor={"#000"}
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
