export type ColumnType =
  | "button"
  | "checkbox"
  | "color_picker"
  | "board_relation"
  | "country"
  | "creation_log"
  | "date"
  | "dependency"
  | "dropdown"
  | "email"
  | "file"
  | "formula"
  | "hour"
  | "item_id"
  | "last_updated"
  | "link"
  | "location"
  | "long_text"
  | "mirror"
  | "doc"
  | "name"
  | "numbers"
  | "people"
  | "phone"
  | "rating"
  | "status"
  | "tags"
  | "text"
  | "timeline"
  | "time_tracking"
  | "vote"
  | "week"
  | "world_clock"
  | "progress"
  | "subtasks"
  | "text"
  | "unsupported";

export type StatusColumnSettings = {
  labels: { hex: string; label: string }[];
};

export type ColumnDefExtrasByType = {
  status: {
    settings: StatusColumnSettings;
  };
};

export type ColumnDef<T extends ColumnType = ColumnType> = {
  title: string;
  id: string;
} & (T extends keyof ColumnDefExtrasByType ? ColumnDefExtrasByType[T] : {});

// Base shape for ColumnValue (label/text stay generic)
type ColumnValueBase<K extends ColumnType> = {
  type: K;
  column: ColumnDef<K>;
  value: string | null;
  text?: string;
  label?: string;
};

export type Duration = {
  from?: string;
  to?: string;
};

export type LinkedItem = {
  id: string;
  name: string;
  column_values?: Duration[];
};

type ColumnValueExtrasByType = {
  status: {
    is_done?: boolean;
  };
  board_relation: {
    linked_items?: LinkedItem[];
  };
  people: {
    persons_and_teams: { id: number }[];
  };
};

// Final discriminated union
export type ColumnValueByType = {
  [K in ColumnType]: ColumnValueBase<K> &
    (K extends keyof ColumnValueExtrasByType ? ColumnValueExtrasByType[K] : {});
};

export type ColumnValue = ColumnValueByType[ColumnType];

export type Item = {
  id: string;
  name: string;
  created_at: string;
  column_values: ColumnValue[];
};

export type ItemsPage = {
  cursor: string;
  items: Item[];
};

export type Board = {
  id: string;
  name: string;
  columns: ColumnDef[];
  items_count: number;
  items_page: ItemsPage;
};

export type DataResponse = {
  data: {
    boards: Board[];
  };
};
