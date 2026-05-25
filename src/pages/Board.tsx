import ItemsTable from "../components/ItemsTable";
import { useEffect, useRef, useState } from "react";
import { useBoard } from "../contexts/board/BoardContext";
import { BoxRenderable } from "@opentui/core";
import Layout from "../components/Layout";
import { getTheme } from "../utils/theme";
import ItemDetails from "../components/ItemDetails";
const theme = getTheme();

const Board = () => {
  const tableRef = useRef<BoxRenderable>(null);
  const [measurements, setMeasurements] = useState({ width: 0, height: 0 });
  const { currentPage, totalPages } = useBoard();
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
          borderStyle="rounded"
          borderColor={theme.fg}
          flexGrow={1}
          flexShrink={1}
          flexBasis={0}
          ref={tableRef}
          bottomTitle={`page ${currentPage} / ${totalPages}`}
          bottomTitleAlignment={"right"}
        >
          <ItemsTable measurements={measurements} />
        </box>
        <box
          borderStyle="rounded"
          borderColor={boardContext.formFocused ? theme.primary : theme.fg}
          flexGrow={1}
          flexShrink={1}
          flexBasis={0}
        >
          <ItemDetails />
        </box>
      </box>
    </Layout>
  );
};

export default Board;
