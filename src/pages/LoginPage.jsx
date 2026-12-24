import Login from "../components/Login/Login";

const LoginPage = () => {
  return (
    <section className="py-8">
      <h1 className="text-4xl font-bold text-center"> Iniciar Sesión </h1>

      <p className="text-center text-sm text-base-content/70 mt-2">
        Acceso para personal (Administrador, Mozo y Barra / KDS). Las mesas por
        QR no requieren sesión.
      </p>

      <Login />
    </section>
  );
};

export default LoginPage;
