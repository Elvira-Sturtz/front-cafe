import { StrictMode } from "react";
import { BrowserRouter } from "react-router-dom";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

import { AuthProvider } from "./context/AuthContext.jsx";

import { CafeProvider } from "./context/CafeContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CafeProvider>
          <div className="min-h-screen w-full max-w-none mx-auto px-3.5 ">
            <App />
          </div>
        </CafeProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
