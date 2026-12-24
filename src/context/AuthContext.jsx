import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

const STORAGE_KEY = "cafe_auth_session";

// Usuarios de prueba alineados con los roles de EmpleadoForm.jsx.
const USUARIOS_DEMO = [
  {
    id: "emp-1",
    nombre: "Admin",
    usuario: "admin",
    email: "admin@cafe.local",
    password: "password123",
    pin: "1234",
    rol: "admin",
  },
  {
    id: "emp-2",
    nombre: "Carlos",
    usuario: "carlos01",
    email: "mozo@cafe.local",
    password: "password123",
    pin: "2222",
    rol: "mozo",
  },
  {
    id: "emp-3",
    nombre: "Monitor Barra",
    usuario: "kds01",
    email: "kds@cafe.local",
    password: "password123",
    pin: "3333",
    rol: "kds",
  },
];

const normalizarRol = (rol) => {
  const valor = String(rol || "").toLowerCase();
  if (valor.includes("admin")) return "admin";
  if (valor.includes("mozo") || valor.includes("waiter")) return "mozo";
  if (valor.includes("kds") || valor.includes("barra")) return "kds";
  return "comensal";
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignorar errores de almacenamiento en modo privado
    }
  }, [user]);

  const login = async ({ identificador, secreto }) => {
    const idLimpio = String(identificador || "")
      .trim()
      .toLowerCase();
    const secretoLimpio = String(secreto || "").trim();

    const encontrado = USUARIOS_DEMO.find(
      (u) =>
        (u.email.toLowerCase() === idLimpio ||
          u.usuario.toLowerCase() === idLimpio) &&
        (u.password === secretoLimpio || u.pin === secretoLimpio),
    );

    if (!encontrado) {
      throw new Error(
        "Credenciales inválidas (usuario/email o PIN/contraseña).",
      );
    }

    const sesion = {
      id: encontrado.id,
      nombre: encontrado.nombre,
      usuario: encontrado.usuario,
      email: encontrado.email,
      rol: normalizarRol(encontrado.rol),
    };

    setUser(sesion);
    return sesion;
  };

  const registerStaff = async ({ username, email, password, rol = "mozo" }) => {
    const nuevaCuenta = {
      id: `emp-${Date.now()}`,
      nombre: username.trim(),
      usuario: username.trim().toLowerCase(),
      email: email.trim().toLowerCase(),
      rol: normalizarRol(rol),
    };
    return nuevaCuenta;
  };

  const logout = () => {
    setUser(null);
  };

  const rutaPorRol = (rol) => {
    switch (normalizarRol(rol)) {
      case "admin":
        return "/admin";
      case "mozo":
        return "/mozo/panel";
      case "kds":
        return "/kds";
      default:
        return "/";
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        registerStaff,
        logout,
        rutaPorRol,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe utilizarse dentro de un AuthProvider");
  }
  return ctx;
};
