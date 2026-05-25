import { createCliRenderer } from "@opentui/core";
import { createRoot, useKeyboard } from "@opentui/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ModalProvider } from "./contexts/modal/ModalProvider";
import { PagesProvider } from "./contexts/pages/PagesProvider";
import { BoardProvider } from "./contexts/board/BoardProvider";
import { BoardFiltersProvider } from "./contexts/board/BoardFiltersProvider";
import { InputCtxProvider } from "./contexts/input/InputProvider";
import Router from "./pages/Router";
import ENV from "./utils/env";
import Layout from "./components/Layout";

const queryClient = new QueryClient();
const renderer = await createCliRenderer();

function App() {
  useKeyboard((key) => {
    if (key.ctrl && key.name === "t") {
      if (ENV.NODE_ENV === "development") {
        if (renderer.console.visible) {
          renderer.console.hide();
        } else {
          renderer.console.show();
        }
      }
    }
  });
  return (
    <>
      <QueryClientProvider client={queryClient}>
        <ModalProvider>
          <PagesProvider>
            <BoardProvider>
              <BoardFiltersProvider>
                <InputCtxProvider>
                  <Router />
                </InputCtxProvider>
              </BoardFiltersProvider>
            </BoardProvider>
          </PagesProvider>
        </ModalProvider>
      </QueryClientProvider>
    </>
  );
}

createRoot(renderer).render(<App />);
