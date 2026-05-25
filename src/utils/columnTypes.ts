import type { ColumnType } from "../types/monday";

/**
 * Column types that must never appear in the edit form.
 * Determined by type, not per-field config.
 */
export const IMMUTABLE_TYPES = new Set<ColumnType>([
  "creation_log",
  "item_id",
  "last_updated",
  "formula",
  "mirror",
  "subtasks",
  "button",
  "file",
  "doc",
  "board_relation", // read-only for now
  "unsupported",
]);

/**
 * Column types that can be edited in the form.
 * All types not in IMMUTABLE_TYPES are considered editable,
 * but this set lists the ones with dedicated renderers.
 */
export const EDITABLE_TYPES = new Set<ColumnType>([
  "text",
  "name",
  "status",
]);
