import ItemsTable from "../components/ItemsTable";
import { useCallback, useEffect, useRef, useState } from "react";
import { useBoard } from "../contexts/board/BoardContext";
import type { BoxProps } from "@opentui/react";
import { BoxRenderable } from "@opentui/core";
import Layout from "../components/Layout";
import { getTheme } from "../utils/theme";
// import ItemDetails from "../components/ItemDetails";
const theme = getTheme();

const Board = () => {
  const tableRef = useRef<BoxRenderable>(null);
  const [measurements, setMeasurements] = useState({ width: 0, height: 0 });
  useEffect(() => {
    if (tableRef.current?.parent) {
      setMeasurements({
        width: tableRef.current.parent?.width,
        height: tableRef.current.parent?.height,
      });
    }
  }, []);

  const boardContext = useBoard();
  return (
    <Layout>
      <box flexDirection="row" flexGrow={1}>
        <box
          // topTitle="Items"
          // bottomTitle={`page ${(boardContext.currentPage || 0) + 1} of ${
          //   boardContext.totalPages || 1
          // }`}
          borderStyle="rounded"
          borderColor={theme.fg}
          flexGrow={1}
          flexShrink={1}
          flexBasis={0}
          ref={tableRef}
        >
          <ItemsTable measurements={measurements} />
        </box>
        <box
          // topTitle="Details"
          borderStyle="rounded"
          borderColor={theme.fg}
          flexGrow={1}
          flexShrink={1}
          flexBasis={0}
          // contentFlexDirection="row"
        >
          {/*<ItemDetails /> */}
        </box>
      </box>
    </Layout>
  );
};

export default Board;
