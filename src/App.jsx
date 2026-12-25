import { useLocation } from "react-router-dom";

import AppRouter from "./routes/AppRouter";
import Navbar from "./components/Navbar/Navbar.jsx";

function App() {
  const { pathname } = useLocation();
  const ocultarNavbar = pathname.startsWith("/mesa/");

  return (
    <>
      {/* {!ocultarNavbar && <Navbar />} */}
      <Navbar />
      <AppRouter />
    </>
  );
}

export default App;
