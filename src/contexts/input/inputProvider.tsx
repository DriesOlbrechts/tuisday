import { type PropsWithChildren, useMemo, useState } from "react";
import { InputContext } from "./inputContext";

export const InputCtxProvider = ({ children }: PropsWithChildren) => {
  const [lockKeybinds, setLockKeybinds] = useState<boolean>(false);
  const value = useMemo(
    () => ({
      lockKeybinds,
      setLockKeybinds,
    }),
    [lockKeybinds, setLockKeybinds],
  );
  return <InputContext value={value}>{children}</InputContext>;
};
