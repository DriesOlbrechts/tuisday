import { type PropsWithChildren, useMemo, useState } from "react";
import { type Pages, PagesContext } from "./PagesContext";

export const PagesProvider = ({ children }: PropsWithChildren) => {
  const [currentPage, setCurrentpage] = useState<Pages>("root");
  const value = useMemo(
    () => ({
      currentPage,
      setCurrentpage,
    }),
    [currentPage, setCurrentpage],
  );
  return <PagesContext value={value}>{children}</PagesContext>;
};
