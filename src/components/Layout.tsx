import type { PropsWithChildren } from "react";
import Header from "./Header";

const Layout = ({ children }: PropsWithChildren) => {
  return (
    <box flexDirection="column" flexGrow={1} width={"100%"}>
      <Header />
      <box flexDirection="row" gap={1} flexGrow={1}>
        <box flexDirection="row" flexGrow={1}>
          {children}
        </box>
      </box>
    </box>
  );
};
export default Layout;
