import { type PropsWithChildren, useMemo, useState } from "react";
import { type Board, BoardContext } from "./BoardContext";
import type { Item } from "../../types/monday";

export const BoardProvider = ({ children }: PropsWithChildren) => {
  const [board, setBoard] = useState<Board>();
  const [totalPages, setTotalPages] = useState<number>();
  const [currentPage, setCurrentPage] = useState<number>();
  const [selectedItem, setSelectedItem] = useState<Item>();
  const [formFocused, setFormFocused] = useState<boolean>(false);
  const value = useMemo(
    () => ({
      board,
      setBoard,
      totalPages,
      currentPage,
      setTotalPages,
      setCurrentPage,
      selectedItem,
      setSelectedItem,
      formFocused,
      setFormFocused,
    }),
    [
      board,
      totalPages,
      currentPage,
      setTotalPages,
      setCurrentPage,
      setBoard,
      selectedItem,
      setSelectedItem,
      formFocused,
      setFormFocused,
    ],
  );
  return <BoardContext value={value}>{children}</BoardContext>;
};
