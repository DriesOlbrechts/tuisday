import { createContext, use, type ReactNode } from "react";

type OverlayContextValue = {
  setOverlay: (node: ReactNode | null) => void;
};

export const OverlayContext = createContext<OverlayContextValue>({
  setOverlay: () => {},
});

export const useOverlay = () => {
  return use(OverlayContext);
};
