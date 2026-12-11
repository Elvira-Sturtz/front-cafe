import { Routes, Route } from "react-router-dom";

import TableHubPage from "../pages/Comensal/TableHubPage";
import GuestOrderPage from "../pages/Comensal/GuestOrderPage";

import WaiterOrderPage from "../pages/Mozo/WaiterOrderPage";

const AppRouter = () => {
  return (
    <Routes>
      {/* Rutas del comensal */}
      <Route
        path="/mesa/:numero"
        element={<TableHubPage />}
      />
      <Route
        path="/mesa/:numero/pedido/:modo?"
        element={<GuestOrderPage />}
      />

      {/* Rutas del mozo */}
      <Route
        path="/mozo/pedido"
        element={<WaiterOrderPage />}
      />
    </Routes>
  );
};

export default AppRouter;
