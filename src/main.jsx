import { StrictMode } from "react";
import { BrowserRouter } from "react-router-dom";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

import Navbar from "./components/Navbar/Navbar.jsx";

import { CafeProvider } from "./context/CafeContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <CafeProvider>
        <div className="w-full max-w-none mx-auto px-3.5 ">
          <Navbar />
          <App />
        </div>
      </CafeProvider>
    </BrowserRouter>
  </StrictMode>,
);
