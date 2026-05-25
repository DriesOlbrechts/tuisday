import { getTheme } from "../../utils/theme";
import type { ColumnValue } from "../../types/monday";

const theme = getTheme();

export const ReadOnlyField = ({
  columnValue,
}: {
  columnValue: ColumnValue | null;
}) => {
  const display = columnValue?.text ?? columnValue?.label ?? null;
  if (!display) {
    return <text fg={theme.dimmed}>empty</text>;
  }
  return (
    <box flexDirection="row" gap={1} paddingLeft={1}>
      <text fg={theme.fg}>{display}</text>
    </box>
  );
};
