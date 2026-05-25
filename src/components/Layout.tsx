import type { PropsWithChildren } from "react";
import Header from "./Header";
import { OverlayProvider } from "../contexts/overlay/OverlayProvider";

const Layout = ({ children }: PropsWithChildren) => {
  return (
    <OverlayProvider>
      <box flexDirection="column" flexGrow={1} width={"100%"}>
        <Header />
        <box flexDirection="row" gap={1} flexGrow={1}>
          <box flexDirection="row" flexGrow={1}>
            {children}
          </box>
        </box>
      </box>
    </OverlayProvider>
  );
};
export default Layout;
