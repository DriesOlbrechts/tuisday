import { useKeyboard } from "@opentui/react";
import { useInputCtx } from "../../contexts/input/InputContext";
import { getTheme } from "../../utils/theme";
import type { FieldRendererProps } from "./fieldRegistry";
import { useEffect, useState } from "react";

const theme = getTheme();

export const TextFieldRenderer = ({
  value,
  onChange,
  isActive,
}: FieldRendererProps<"text">) => {
  const { setLockKeybinds } = useInputCtx();
  const [computedActive, setComputedActive] = useState(false);

  useEffect(() => {
    if (isActive && !computedActive) {
      setComputedActive(true);
      setLockKeybinds?.(true);
    }
  }, [isActive]);

  useKeyboard((key) => {
    if (!computedActive) return;

    if (key.name === "escape") {
      setComputedActive(false);
      setLockKeybinds?.(false);
      return;
    }
  });

  return (
    <input
      focused={computedActive}
      value={value}
      textColor={theme.fg}
      cursorColor={theme.fg}
      showCursor={computedActive}
      onInput={(newValue) => onChange(newValue)}
      width="100%"
    />
  );
};
