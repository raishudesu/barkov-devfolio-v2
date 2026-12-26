import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.tsx";
import { Analytics } from "@vercel/analytics/react";

// A deploy replaces hashed chunks, so an open tab can fail to load one. Reload once per tab.
window.addEventListener("vite:preloadError", () => {
  if (sessionStorage.getItem("chunk-reloaded")) return;
  sessionStorage.setItem("chunk-reloaded", "1");
  window.location.reload();
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
      <Analytics />
    </BrowserRouter>
  </StrictMode>,
);
