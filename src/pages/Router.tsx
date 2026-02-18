import { useKeyboard } from "@opentui/react";
import { type Pages, usePages } from "../contexts/pages/PagesContext";
import Start from "./Start";
import BoardsSelector from "./BoardSelector";
import Board from "./Board";

const selectPage = (page?: Pages) => {
  switch (page) {
    case "boardselector":
      return <BoardsSelector />;
    case "board":
      return <Board />;
    case "root":
    default:
      return <Start />;
  }
};

const Router = () => {
  const pageContext = usePages();

  useKeyboard((key) => {
    if (key.name === "b") {
      pageContext.setCurrentpage?.("boardselector");
    }
  });

  return selectPage(pageContext.currentPage);
};

export default Router;
