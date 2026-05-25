import { useState } from "react";
import { useKeyboard } from "@opentui/react";
import { getTheme } from "../utils/theme";

const theme = getTheme();

const DROPDOWN_WIDTH = 30;
const MAX_VISIBLE_ITEMS = 8;

export type DropdownOption = {
  name: string;
  description?: string;
  value: string;
};

type OverlayDropdownProps = {
  options: DropdownOption[];
  selectedIndex?: number;
  /** Absolute top position within the containing box */
  top: number;
  /** Absolute left position. Provide either left or right, not both. */
  left?: number;
  /** Absolute right position. Provide either left or right, not both. */
  right?: number;
  /** Override default width (default: 30) */
  width?: number;
  /**
   * Override list height in rows. When searchable, this controls only the
   * list portion; total height is derived automatically. When not searchable,
   * this is the full outer box height. Defaults to MAX_VISIBLE_ITEMS.
   */
  height?: number;
  /**
   * When true, renders a search input above the list that filters options by
   * substring match. Tab moves focus from input to list; Enter on the input
   * also moves focus to the list.
   */
  searchable?: boolean;
  /** Placeholder shown in the search input. Defaults to "Search…" */
  searchPlaceholder?: string;
  onSelect: (value: string) => void;
  onClose: () => void;
};

/**
 * A focused, absolutely-positioned dropdown overlay built on opentui's
 * <select> primitive. Handles its own Escape key to call onClose.
 *
 * When `searchable` is true, a filter input is shown above the list.
 * Tab (or Enter on the input) moves focus down to the list.
 */
const OverlayDropdown = ({
  options,
  selectedIndex: initialSelectedIndex = 0,

  top,
  left,
  right,
  width = DROPDOWN_WIDTH,
  height: heightProp,
  searchable = false,
  searchPlaceholder = "Search…",
  onSelect,
  onClose,
}: OverlayDropdownProps) => {
  const [query, setQuery] = useState("");
  const [currentIndex, setCurrentIndex] = useState(initialSelectedIndex);

  const filtered = searchable
    ? options.filter((option) =>
        option.name.toLowerCase().includes(query.toLowerCase()),
      )
    : options;

  const selectOptions = filtered.map((option) => ({
    name: option.name,
    description: option.description ?? "",
    value: option.value,
  }));

  // Recalculate selectedIndex against the filtered list so the highlight
  // tracks the current value even after the query changes.
  const filteredSelectedIndex = Math.max(
    0,
    filtered.findIndex(
      (option) => option.value === options[currentIndex]?.value,
    ),
  );

  const maxVisible = heightProp ?? MAX_VISIBLE_ITEMS;
  const visibleCount = Math.min(filtered.length, maxVisible);

  // Total outer height:
  //   searchable: top border(1) + input(1) + divider(1) + list rows + bottom border(1)
  //   plain:      top border(1) + list rows + bottom border(1)
  const totalHeight = searchable
    ? 1 + 1 + 1 + visibleCount + 1
    : 1 + visibleCount + 1;

  useKeyboard((key) => {
    if (key.name === "escape") {
      onClose();
      return;
    }
    if (key.name === "return") {
      const selected = filtered[filteredSelectedIndex];
      if (selected) {
        onSelect(selected.value);
      }
      return;
    }
    if (key.name === "up") {
      const newIndex = filteredSelectedIndex > 0
        ? filteredSelectedIndex - 1
        : filtered.length - 1;
      // Map back to the original options index
      const originalIndex = options.findIndex(
        (o) => o.value === filtered[newIndex]?.value,
      );
      setCurrentIndex(originalIndex >= 0 ? originalIndex : 0);
      return;
    }
    if (key.name === "down") {
      const newIndex = filteredSelectedIndex < filtered.length - 1
        ? filteredSelectedIndex + 1
        : 0;
      const originalIndex = options.findIndex(
        (o) => o.value === filtered[newIndex]?.value,
      );
      setCurrentIndex(originalIndex >= 0 ? originalIndex : 0);
      return;
    }
  });

  return (
    <box
      position="absolute"
      top={top}
      left={left}
      right={right}
      width={width}
      height={totalHeight}
      borderStyle="rounded"
      borderColor={theme.primary}
      zIndex={100}
      backgroundColor="#fff"
      flexDirection="column"
    >
      {searchable && (
        <>
          {/* Search input */}
          <box height={1} paddingLeft={1} paddingRight={1}>
            <input
              focused={searchable}
              value={query}
              onInput={(v) => {
                setQuery(v);
              }}
              onSubmit={() => {
                const selected = filtered[filteredSelectedIndex];
                if (selected) {
                  onSelect(selected.value);
                }
              }}
              placeholder={searchPlaceholder}
              placeholderColor={theme.dimmed}
              textColor={theme.fg}
              cursorColor={theme.primary}
            />
          </box>

          {/* Divider */}
          <box height={1}>
            <text fg={theme.dimmed}>{"─".repeat(width - 2)}</text>
          </box>
        </>
      )}

      <select
        options={selectOptions}
        focused={!searchable}
        selectedIndex={filteredSelectedIndex}
        backgroundColor="transparent"
        textColor={theme.fg}
        focusedBackgroundColor="transparent"
        focusedTextColor={theme.fg}
        selectedBackgroundColor={theme.primary}
        selectedTextColor="#fff"
        showDescription={false}
        flexGrow={1}
        showScrollIndicator={filtered.length > visibleCount}
        onSelect={(_, option) => {
          if (!option) return;
          onSelect(option.value);
        }}
      />
    </box>
  );
};

export default OverlayDropdown;
