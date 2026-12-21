/**
 * Public AyurMuni homepage embed for AiMantra Projects.
 * Uses the real AyurMuni source (Home + shell + design tokens).
 * No login wall — Home is already a public route in AyurMuni.
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import { CartProvider } from "@ayur/hooks/useCart";
import { LocationProvider } from "@ayur/context/LocationContext";
import ComingSoonGate from "@ayur/components/ComingSoonGate";
import ToastHost from "@ayur/components/ToastHost";
import Home from "@ayur/pages/Home";

import "@ayur/design/tokens.css";
import "@ayur/index.css";
import "@ayur/styles.css";
import "@ayur/desktop.css";
import "@ayur/ui.css";
import "@ayur/design/base.css";
import "@ayur/design/components.css";
import "@ayur/design/shell.css";
import "@ayur/design/responsive.css";
import "@ayur/design/layout-align.css";
import "@ayur/design/ui-unify.css";

document.documentElement.classList.add("am-embed-preview");

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <MemoryRouter initialEntries={["/"]}>
      <LocationProvider>
        <CartProvider>
          <ComingSoonGate />
          <ToastHost />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </CartProvider>
      </LocationProvider>
    </MemoryRouter>
  </StrictMode>,
);
