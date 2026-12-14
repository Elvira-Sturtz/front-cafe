import { Routes, Route } from "react-router-dom";

import TableHubPage from "../pages/Comensal/TableHubPage";
import GuestOrderPage from "../pages/Comensal/GuestOrderPage";
import GuestOrderStatusPage from "../pages/Comensal/GuestOrderStatusPage";

import WaiterOrderPage from "../pages/Mozo/WaiterOrderPage";
import WaiterDashboardPage from "../pages/Mozo/WaiterDashboardPage";

import KdsPage from "../pages/Barra/KdsPage";

import AdminDashboardPage from "../pages/Admin/AdminDashboardPage";
import EmpleadosPage from "../pages/Admin/Empleados/EmpleadosPage";
import PromocionesPage from "../pages/Admin/Menu/PromocionesPage";
import ProductosPage from "../pages/Admin/Menu/ProductosPage";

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

      <Route
        path="/mesa/:numero/pedido/estado"
        element={<GuestOrderStatusPage />}
      />

      {/* Rutas del mozo */}
      <Route
        path="/mozo/pedido"
        element={<WaiterOrderPage />}
      />

      <Route
        path="/mozo/panel"
        element={<WaiterDashboardPage />}
      />

      {/* Rutas de la barra */}
      <Route
        path="/kds"
        element={<KdsPage />}
      />

      {/* Rutas del administrador */}
      <Route
        path="/admin"
        element={<AdminDashboardPage />}
      />
      <Route
        path="/admin/empleados"
        element={<EmpleadosPage />}
      />
      <Route
        path="/admin/menu/promociones"
        element={<PromocionesPage />}
      />
      <Route
        path="/admin/menu/productos"
        element={<ProductosPage />}
      />
    </Routes>
  );
};

export default AppRouter;
