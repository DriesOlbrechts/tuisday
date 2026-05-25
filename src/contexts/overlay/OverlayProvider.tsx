import { type PropsWithChildren, type ReactNode, useMemo, useState } from "react";
import { OverlayContext } from "./OverlayContext";

export const OverlayProvider = ({ children }: PropsWithChildren) => {
  const [overlay, setOverlay] = useState<ReactNode | null>(null);

  const value = useMemo(() => ({ setOverlay }), []);

  return (
    <OverlayContext value={value}>
      <box position="relative" flexDirection="column" flexGrow={1} width={"100%"}>
        {children}
        {overlay}
      </box>
    </OverlayContext>
  );
};
