import type { ColumnType, ColumnValueByType } from "../../types/monday";
import { TextFieldRenderer } from "./TextField";
import { StatusFieldRenderer } from "./StatusField";

export type FieldRendererProps<T extends ColumnType = ColumnType> = {
  columnValue: ColumnValueByType[T];
  value: string;
  onChange: (val: string) => void;
  isActive: boolean;
  /** For status fields: called when the user wants to open the dropdown picker */
  onOpenDropdown?: () => void;
};

export type FieldRenderer<T extends ColumnType = ColumnType> = (
  props: FieldRendererProps<T>,
) => React.ReactNode;

export const fieldRegistry: Partial<
  Record<ColumnType | string, FieldRenderer<any>>
> = {
  text: TextFieldRenderer,
  name: TextFieldRenderer, // item name is also editable text
  status: StatusFieldRenderer,
  // future: date: DateRenderer, numbers: NumberRenderer, ...
};
