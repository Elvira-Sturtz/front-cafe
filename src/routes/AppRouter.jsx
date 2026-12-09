import { Routes, Route } from "react-router-dom";

import TableHubPage from "../pages/Comensal/TableHubPage";

const AppRouter = () => {
  return (
    <Routes>
      <Route
        path="/mesa/:numero"
        element={<TableHubPage />}
      />
    </Routes>
  );
};

export default AppRouter;
