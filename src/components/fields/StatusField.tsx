import { getTheme } from "../../utils/theme";
import type { FieldRendererProps } from "./fieldRegistry";
import type { ColumnValueByType } from "../../types/monday";

const theme = getTheme();

type StatusFieldProps = FieldRendererProps<"status"> & {
  /** Called when the user presses Enter to open the dropdown */
  onOpenDropdown?: () => void;
};

export const StatusFieldRenderer = ({
  columnValue,
  value,
  isActive,
  onOpenDropdown,
}: StatusFieldProps) => {
  const cv = columnValue as ColumnValueByType["status"];
  const labels = cv?.column?.settings?.labels ?? [];

  // Find the hex color for the current label
  const currentHex =
    labels.find((labelEntry) => labelEntry.label === value)?.hex ?? theme.dimmed;

  const displayValue = value || "(none)";

  return (
    <box flexDirection="row" gap={1} alignItems="center">
      {/* Color swatch */}
      <box width={1} height={1} backgroundColor={currentHex} />
      <text fg={isActive ? theme.primary : theme.fg}>{displayValue}</text>
      {isActive && (
        <text fg={theme.dimmed}>  [Enter] to change</text>
      )}
    </box>
  );
};
