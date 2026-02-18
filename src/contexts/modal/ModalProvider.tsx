import { type PropsWithChildren, useMemo, useState } from "react";
import { ModalContext } from "./ModalContext";

export const ModalProvider = ({ children }: PropsWithChildren) => {
  const [isModalOpen, setModalOpen] = useState(false);

  const value = useMemo(
    () => ({
      isModalOpen,
      setModalOpen,
    }),
    [isModalOpen],
  );

  return <ModalContext value={value}>{children}</ModalContext>;
};
