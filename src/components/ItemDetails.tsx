import { useEffect, useState } from "react";
import { useKeyboard } from "@opentui/react";
import { useBoard } from "../contexts/board/BoardContext";
import { IMMUTABLE_TYPES } from "../utils/columnTypes";
import { fieldRegistry } from "./fields/fieldRegistry";
import { ReadOnlyField } from "./fields/ReadOnlyField";
import OverlayDropdown, { type DropdownOption } from "./OverlayDropdown";
import useUpdateItem from "../hooks/useUpdateItem";
import type { ColumnValue, ColumnValueByType } from "../types/monday";
import { getTheme } from "../utils/theme";
import { useInputCtx } from "../contexts/input/InputContext";
import ItemUpdates from "./ItemUpdates";
import { TextAttributes } from "@opentui/core";

const theme = getTheme();

type Tab = "details" | "updates";
const TABS: { key: Tab; label: string }[] = [
  { key: "details", label: "Details" },
  { key: "updates", label: "Updates" },
];

// Approximate row height (label row height in the form, including gap)
const FIELD_ROW_HEIGHT = 2;
// Offset from the top of the pane content (padding + header height)
const FORM_TOP_OFFSET = 4;

/**
 * Build initial form values from an item's column_values.
 * Returns a record of columnId -> current string value.
 */
const buildInitialValues = (
  columnValues: ColumnValue[],
  itemName: string,
): Record<string, string> => {
  const values: Record<string, string> = { name: itemName };
  for (const cv of columnValues) {
    if (IMMUTABLE_TYPES.has(cv.type)) continue;
    values[cv.column.id] = cv.label ?? cv.text ?? "";
  }
  return values;
};

type DropdownState = {
  fieldId: string;
  options: DropdownOption[];
  selectedIndex: number;
  top: number;
};

const ItemDetails = () => {
  const boardContext = useBoard();
  const { selectedItem, formFocused, setFormFocused, board } = boardContext;
  const updateItem = useUpdateItem();
  const { lockKeybinds } = useInputCtx();
  const [activeTab, setActiveTab] = useState<Tab>("details");

  // Local form state: field values keyed by column ID
  const [values, setValues] = useState<Record<string, string>>({});
  // Track which field index is active within the form
  const [activeFieldIndex, setActiveFieldIndex] = useState(0);
  const [enteredFieldIndex, setEnteredFieldIndex] = useState<number | null>(
    null,
  );
  // Error message to display
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  // Save status
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">(
    "idle",
  );
  // Dropdown overlay state — null when closed
  const [dropdown, setDropdown] = useState<DropdownState | null>(null);

  // Reset form whenever selected item changes
  useEffect(() => {
    if (!selectedItem) return;
    setValues(
      buildInitialValues(selectedItem.column_values, selectedItem.name),
    );
    setActiveFieldIndex(0);
    setErrorMsg(null);
    setSaveStatus("idle");
    setDropdown(null);
  }, [selectedItem]);

  // Build the list of visible fields (in order: name first, then columns)
  const visibleFields = selectedItem
    ? [
        // Name pseudo-field
        {
          id: "name",
          title: "Name",
          type: "name",
          columnValue: null,
        },
        // Editable column values
        ...selectedItem.column_values
          .filter((cv) => !IMMUTABLE_TYPES.has(cv.type))
          .map((cv) => ({
            id: cv.column.id,
            title: cv.column.title,
            type: cv.type,
            columnValue: cv,
          })),
      ]
    : [];

  const openDropdown = (fieldIndex: number) => {
    const field = visibleFields[fieldIndex];
    if (!field || field.type !== "status") return;

    const cv = field.columnValue as ColumnValueByType["status"];
    const labels = cv?.column?.settings?.labels ?? [];
    const currentValue = values[field.id] ?? "";

    const options = labels.map((labelEntry) => ({
      name: labelEntry.label,
      description: "",
      value: labelEntry.label,
    }));

    const selectedIndex = Math.max(
      0,
      options.findIndex((option) => option.value === currentValue),
    );

    // Compute top position: header + gap + (fieldIndex * row height)
    const top = FORM_TOP_OFFSET + fieldIndex * FIELD_ROW_HEIGHT;

    setDropdown({ fieldId: field.id, options, selectedIndex, top });
  };

  // Keyboard handling — two modes: dropdown open, or normal form mode
  useKeyboard((key) => {
    if (key.name === "escape") {
      setEnteredFieldIndex(null);
    }
    if (!formFocused) return;
    if (lockKeybinds) return;

    // Tab switching: 1 and 2 to switch tabs
    if (key.name === "1") {
      setActiveTab("details");
      return;
    }
    if (key.name === "2") {
      setActiveTab("updates");
      return;
    }

    // --- Dropdown is open ---
    if (dropdown !== null) {
      if (key.name === "escape") {
        setDropdown(null);
      }
      // Arrow keys and Enter are handled by the <select> element's own focused state
      return;
    }

    // --- Normal form mode ---
    if (key.name === "escape") {
      setFormFocused?.(false);
      return;
    }

    if (key.ctrl && key.name === "s") {
      handleSave();
      return;
    }

    // Tab / Shift+Tab to navigate between fields
    if (key.name === "tab") {
      if (key.shift) {
        setActiveFieldIndex((currentIndex) =>
          currentIndex === 0 ? visibleFields.length - 1 : currentIndex - 1,
        );
      } else {
        setActiveFieldIndex((currentIndex) =>
          currentIndex === visibleFields.length - 1 ? 0 : currentIndex + 1,
        );
      }
      return;
    }

    // Enter on a status field — open the dropdown
    if (key.name === "return") {
      const field = visibleFields[activeFieldIndex];
      if (field?.type === "status") {
        openDropdown(activeFieldIndex);
      }
      setEnteredFieldIndex(activeFieldIndex);
      return;
    }
  });

  const handleSave = async () => {
    if (!selectedItem || !board?.id) return;

    setSaveStatus("saving");
    setErrorMsg(null);

    try {
      const originalValues = buildInitialValues(
        selectedItem.column_values,
        selectedItem.name,
      );

      const nameChanged = values["name"] !== originalValues["name"];
      const newName = values["name"] ?? selectedItem.name;

      const columnUpdates = visibleFields
        .filter((f) => f.id !== "name")
        .filter((f) => values[f.id] !== originalValues[f.id])
        .map((f) => ({
          columnId: f.id,
          type: f.type,
          value: values[f.id] ?? "",
        }));

      await updateItem.mutateAsync({
        boardId: board.id,
        itemId: selectedItem.id,
        nameChanged,
        newName,
        columnUpdates,
      });

      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Save failed");
      setSaveStatus("idle");
    }
  };

  if (!selectedItem) {
    return (
      <box
        flexDirection="column"
        flexGrow={1}
        justifyContent="center"
        alignItems="center"
      >
        <text fg={theme.dimmed}>Select an item to view details</text>
      </box>
    );
  }

  const isDropdownOpen = dropdown !== null;

  const footerText = isDropdownOpen
    ? "↑/↓ to pick | Enter to confirm | Esc to cancel"
    : saveStatus === "saving"
      ? "Saving…"
      : saveStatus === "saved"
        ? "Saved!"
        : "Ctrl+S  save  |  Tab  next field  |  Esc  close";

  const footerColor = isDropdownOpen
    ? theme.secondary
    : saveStatus === "saved"
      ? theme.secondary
      : theme.dimmed;

  // Tab bar
  const tabBar = (
    <box flexDirection="row" gap={2} paddingBottom={0}>
      {TABS.map((tab, i) => (
        <text
          key={tab.key}
          fg={activeTab === tab.key ? theme.primary : theme.dimmed}
          attributes={
            activeTab === tab.key ? TextAttributes.BOLD : TextAttributes.NONE
          }
        >
          {`[${i + 1}] ${tab.label}`}
        </text>
      ))}
    </box>
  );

  if (activeTab === "updates") {
    return (
      <box flexDirection="column" flexGrow={1} padding={1} gap={1}>
        {tabBar}
        <box
          paddingBottom={0}
          borderStyle="single"
          borderColor={theme.dimmed}
          height={3}
          flexShrink={0}
          overflow="hidden"
        >
          <text fg={theme.primary}>{selectedItem.name}</text>
        </box>
        <ItemUpdates />
      </box>
    );
  }

  return (
    <box
      position="relative"
      flexDirection="column"
      flexGrow={1}
      padding={1}
      gap={1}
    >
      {tabBar}
      <box paddingBottom={1} borderStyle="single" borderColor={theme.dimmed}>
        <text fg={theme.primary}>{selectedItem.name}</text>
      </box>

      <box flexDirection="column" flexGrow={1} gap={1}>
        {visibleFields.map((field, index) => {
          const isActive =
            (formFocused ?? false) &&
            index === activeFieldIndex &&
            !isDropdownOpen;
          const isEntered = isActive && index === enteredFieldIndex;
          const currentValue = values[field.id] ?? "";
          const Renderer = fieldRegistry[field.type];

          return (
            <box key={field.id} flexDirection="row" gap={1} alignItems="center">
              <box width={14} flexShrink={0}>
                <text fg={isActive ? theme.primary : theme.dimmed}>
                  {field.title}:
                </text>
              </box>
              <box flexGrow={1} overflow="hidden">
                {Renderer ? (
                  <Renderer
                    columnValue={field.columnValue}
                    value={currentValue}
                    onChange={(newValue) =>
                      setValues((prev) => ({ ...prev, [field.id]: newValue }))
                    }
                    isActive={isEntered}
                    onOpenDropdown={() => openDropdown(index)}
                  />
                ) : (
                  <ReadOnlyField columnValue={field.columnValue} />
                )}
              </box>
            </box>
          );
        })}
      </box>

      {/* Error message */}
      {errorMsg && (
        <box>
          <text fg={theme.error}>{errorMsg}</text>
        </box>
      )}

      {/* Footer hint */}
      <box>
        <text fg={footerColor}>{footerText}</text>
      </box>

      {/* Status dropdown overlay — absolutely positioned */}
      {isDropdownOpen && dropdown && (
        <OverlayDropdown
          options={dropdown.options}
          selectedIndex={dropdown.selectedIndex}
          top={dropdown.top}
          left={16}
          onSelect={(value) => {
            setValues((prev) => ({ ...prev, [dropdown.fieldId]: value }));
            setDropdown(null);
          }}
          onClose={() => setDropdown(null)}
        />
      )}
    </box>
  );
};

export default ItemDetails;
