import { useState } from "react";

import OrderForm from "../../components/Order/OrderForm";
import { useCafe } from "../../context/CafeContext";

// Mesas de ejemplo.
// Más adelante se consultarán desde el backend.
const mesasLibres = ["01", "02", "05", "08"];

const mesasOcupadas = ["03", "04", "06", "07"];

const WaiterOrderPage = () => {
  const [modo, setModo] = useState("nuevo");
  const [mesaSeleccionada, setMesaSeleccionada] = useState("");

  const {
    agregarPedido,
    agregarProductosPedido,
    actualizarPedido,
    buscarPedidoPorMesa,
  } = useCafe();

  // Para un pedido nuevo se muestran mesas libres.
  // Para agregar o modificar se muestran mesas ocupadas.
  const mesasDisponibles = modo === "nuevo" ? mesasLibres : mesasOcupadas;

  // Cambia la operación y reinicia la selección de mesa.
  const cambiarModo = (nuevoModo) => {
    setModo(nuevoModo);
    setMesaSeleccionada("");
  };

  // Buscamos el pedido de la mesa seleccionada.
  const pedidoExistente =
    mesaSeleccionada && modo !== "nuevo"
      ? buscarPedidoPorMesa(mesaSeleccionada)
      : undefined;

  // Cargamos los productos del pedido existente.
  const pedidoInicial = modo === "nuevo" ? undefined : pedidoExistente?.items;

  // Definimos qué función se ejecuta al confirmar.
  const confirmarPedido = () => {
    if (modo === "nuevo") {
      return agregarPedido;
    }

    if (modo === "agregar" && pedidoExistente) {
      return (datosPedido) =>
        agregarProductosPedido(pedidoExistente.id, datosPedido);
    }

    if (modo === "modificar" && pedidoExistente) {
      return (datosPedido) => actualizarPedido(pedidoExistente.id, datosPedido);
    }

    return undefined;
  };

  // Si ya se seleccionó una mesa, mostramos el formulario.
  if (mesaSeleccionada) {
    return (
      <div>
        <button
          type="button"
          onClick={() => setMesaSeleccionada("")}
          className="btn btn-ghost m-4"
        >
          ← Volver a seleccionar mesa
        </button>

        {!pedidoExistente && modo !== "nuevo" ? (
          <div className="alert alert-warning m-4">
            No se encontró un pedido para esta mesa.
          </div>
        ) : (
          <OrderForm
            key={`${mesaSeleccionada}-${modo}`}
            mesa={mesaSeleccionada}
            rol="mozo"
            modo={modo}
            pedidoInicial={pedidoInicial}
            onConfirmar={confirmarPedido()}
          />
        )}
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-base-200 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold">Pedidos</h1>

          <p className="mt-2 text-base-content/70">
            Seleccioná qué operación querés realizar.
          </p>
        </header>

        <section className="rounded-2xl bg-base-100 p-5 shadow-sm sm:p-8">
          {/* Operaciones */}
          <div className="mb-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => cambiarModo("nuevo")}
              className={`btn flex-1 ${
                modo === "nuevo" ? "btn-primary" : "btn-outline"
              }`}
            >
              Realizar pedido
            </button>

            <button
              type="button"
              onClick={() => cambiarModo("agregar")}
              className={`btn flex-1 ${
                modo === "agregar" ? "btn-primary" : "btn-outline"
              }`}
            >
              Agregar productos
            </button>

            <button
              type="button"
              onClick={() => cambiarModo("modificar")}
              className={`btn flex-1 ${
                modo === "modificar" ? "btn-primary" : "btn-outline"
              }`}
            >
              Modificar pedido
            </button>
          </div>

          {/* Selección de mesa */}
          <label
            htmlFor="mesa"
            className="mb-2 block font-semibold"
          >
            Seleccionar mesa
          </label>

          <select
            id="mesa"
            value={mesaSeleccionada}
            onChange={(e) => setMesaSeleccionada(e.target.value)}
            className="select select-bordered w-full"
          >
            <option value="">Elegí una mesa</option>

            {mesasDisponibles.map((mesa) => (
              <option
                key={mesa}
                value={mesa}
              >
                Mesa {mesa}
              </option>
            ))}
          </select>

          {/* Información según la operación */}
          <p className="mt-3 text-sm text-base-content/60">
            {modo === "nuevo"
              ? "Se muestran solamente las mesas libres."
              : modo === "agregar"
                ? "Se muestran las mesas ocupadas para agregar productos a un pedido existente."
                : "Se muestran las mesas ocupadas para modificar un pedido existente."}
          </p>
        </section>
      </div>
    </main>
  );
};

export default WaiterOrderPage;
