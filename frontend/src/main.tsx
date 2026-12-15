import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import App from "@/App";
import { AuthStatusGate } from "@/components/auth/AuthStatusGate";
import { TelegramBackButton } from "@/components/layout/TelegramBackButton";
import { ConfirmHost } from "@/components/ui/ConfirmHost";
import { initTelegramShell, loadTelegramWebApp } from "@/lib/telegram";
import "@/lib/theme";
import "@/index.css";


const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

function renderApp() {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <TelegramBackButton />
          <ConfirmHost />
          <AuthStatusGate>
            <App />
          </AuthStatusGate>
        </BrowserRouter>
      </QueryClientProvider>
    </StrictMode>
  );
}

// Inside Telegram: the Mini App bridge is fetched first (only there), then
// full screen, matching colours, no swipe-to-close. In a browser this
// resolves at once and nothing is requested from telegram.org.
void loadTelegramWebApp().then(() => {
  initTelegramShell();
  renderApp();
});
