import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";

const convexUrl = (import.meta as { env?: Record<string, string> }).env?.VITE_CONVEX_URL;
const client = convexUrl ? new ConvexReactClient(convexUrl) : null;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {client ? (
      <ConvexProvider client={client}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ConvexProvider>
    ) : (
      <div className="flex min-h-screen items-center justify-center bg-background p-6 text-center">
        <div className="max-w-md">
          <p className="font-display text-2xl font-semibold text-foreground">Nexus</p>
          <p className="mt-2 text-sm text-muted-foreground">
            The live board needs the Convex backend URL. Set <code className="rounded bg-muted px-1.5 py-0.5">VITE_CONVEX_URL</code> in your
            environment (Freebuff injects it automatically) and reload.
          </p>
        </div>
      </div>
    )}
  </StrictMode>
);
