import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { Routes } from "./routes.tsx";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Provider } from "react-redux";
import { persistor, store } from "./redux/store/store.ts";
import { ToastContainer } from "react-toastify";

import "react-toastify/dist/ReactToastify.css";
import { PersistGate } from "redux-persist/integration/react";
import BrandingWrapper from "./components/BrandingWrapper/BrandingWrapper.tsx";

const router = createBrowserRouter([...Routes]);

// Number inputs change value on mouse-wheel by default — block that
// so scrolling a form doesn't silently alter Opening Balance, amounts, etc.
document.addEventListener(
  "wheel",
  (event) => {
    const target = event.target;
    if (
      target instanceof HTMLInputElement &&
      target.type === "number" &&
      document.activeElement === target
    ) {
      event.preventDefault();
    }
  },
  { passive: false },
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <PersistGate persistor={persistor}>
        <BrandingWrapper>
          <RouterProvider router={router} />
          <ToastContainer position="bottom-right" />
        </BrandingWrapper>
      </PersistGate>
    </Provider>
  </StrictMode>,
);
