import { createContext, use } from "react";
import type { Item } from "../../types/monday";

export type Board = {
  id?: string;
  name?: string;
};

type BoardValue = {
  board?: Board;
  setBoard?: React.Dispatch<React.SetStateAction<Board | undefined>>;
  totalPages?: number;
  currentPage?: number;
  setTotalPages?: React.Dispatch<React.SetStateAction<number | undefined>>;
  setCurrentPage?: React.Dispatch<React.SetStateAction<number | undefined>>;
  selectedItem?: Item;
  setSelectedItem?: React.Dispatch<React.SetStateAction<Item | undefined>>;
  formFocused?: boolean;
  setFormFocused?: React.Dispatch<React.SetStateAction<boolean>>;
};

export const BoardContext = createContext<BoardValue>({});

export const useBoard = () => {
  const ctx = use(BoardContext);
  if (!ctx) throw Error("useBoard must be used within a board provider");
  return ctx;
};
