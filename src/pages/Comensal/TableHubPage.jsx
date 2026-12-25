import { useNavigate, useParams } from "react-router-dom";
import { useCafe } from "../../context/CafeContext.jsx";

const TableHubPage = () => {
  const { numero } = useParams();
  const navigate = useNavigate();

  const { buscarPedidoPorMesa, solicitarCuenta } = useCafe();

  // Consultar si la mesa tiene un pedido activo.
  const pedidoExistente = buscarPedidoPorMesa(numero);

  const pedidoConfirmado = Boolean(pedidoExistente);

  const cuentaSolicitada = pedidoExistente?.estadoCuenta === "solicitada";

  const textoAccionPrincipal = pedidoConfirmado
    ? "Agregar productos"
    : "Realizar pedido";

  const realizarPedido = () => {
    navigate(
      pedidoExistente
        ? `/mesa/${numero}/pedido/agregar`
        : `/mesa/${numero}/pedido`,
    );
  };

  const modificarPedido = () => {
    navigate(`/mesa/${numero}/pedido/editar`);
  };

  const pedirCuenta = () => {
    if (!pedidoExistente || cuentaSolicitada) return;

    solicitarCuenta(pedidoExistente.id);
  };

  const verEstadoPedido = () => {
    navigate(`/mesa/${numero}/pedido/estado`);
  };

  return (
    <main className="min-h-screen bg-base-200 px-4 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-2xl">
        {/* Encabezado */}
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold sm:text-4xl">¡Bienvenid@!</h1>

          <p className="mt-3 text-base-content/70">Gracias por visitarnos.</p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-base-100 px-5 py-3 shadow-sm">
            <span className="font-semibold">Mesa Nº</span>
            <span className="text-xl font-bold">{numero || "—"}</span>
          </div>
        </header>

        {/* Opciones del comensal */}
        <section className="rounded-2xl bg-base-100 p-5 shadow-md sm:p-8">
          <h2 className="mb-2 text-xl font-semibold">¿Qué deseas hacer?</h2>

          <p className="mb-6 text-sm text-base-content/70">
            Seleccioná una opción para continuar.
          </p>

          <div className="flex flex-col gap-4">
            {/* Realizar o agregar productos */}
            <button
              type="button"
              onClick={realizarPedido}
              className="btn btn-primary btn-lg w-full justify-between"
            >
              <span>{textoAccionPrincipal}</span>
              <span aria-hidden="true">→</span>
            </button>

            {/* Modificar pedido */}
            <button
              type="button"
              onClick={modificarPedido}
              disabled={!pedidoConfirmado}
              className="btn btn-outline btn-lg w-full justify-between"
            >
              <span>Modificar pedido</span>
              <span aria-hidden="true">→</span>
            </button>

            {/* Estado del pedido */}
            <button
              type="button"
              onClick={verEstadoPedido}
              disabled={!pedidoConfirmado}
              className="btn btn-outline btn-lg w-full justify-between"
            >
              <span>Estado del pedido</span>
              <span aria-hidden="true">→</span>
            </button>

            {/* Pedir cuenta */}
            <button
              type="button"
              onClick={pedirCuenta}
              disabled={!pedidoConfirmado || cuentaSolicitada}
              className="btn btn-outline btn-lg w-full justify-between"
            >
              <span>
                {cuentaSolicitada ? "Cuenta solicitada" : "Pedir la cuenta"}
              </span>

              <span aria-hidden="true">{cuentaSolicitada ? "✓" : "→"}</span>
            </button>
          </div>

          {!pedidoConfirmado && (
            <div className="alert alert-info mt-6">
              <span className="text-sm">
                Primero realizá y confirmá tu pedido. Luego podrás acceder a las
                demás opciones.
              </span>
            </div>
          )}

          {cuentaSolicitada && (
            <div className="alert alert-success mt-6">
              <span className="text-sm">
                Tu cuenta fue solicitada. En breve te atenderá un mozo.
              </span>
            </div>
          )}
        </section>

        {/* Pie de página */}
        <footer className="mt-8 text-center text-sm text-base-content/60">
          <p>Gracias por elegir nuestra cafetería ☕</p>
        </footer>
      </div>
    </main>
  );
};

export default TableHubPage;
