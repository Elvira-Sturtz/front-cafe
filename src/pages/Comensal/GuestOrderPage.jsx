import { useNavigate, useParams } from "react-router-dom";

import OrderForm from "../../components/Order/OrderForm";
import { useCafe } from "../../context/CafeContext";

const GuestOrderPage = () => {
  const { numero, modo } = useParams();

  const navigate = useNavigate();

  const {
    agregarPedido,
    agregarProductosPedido,
    actualizarPedido,
    buscarPedidoPorMesa,
  } = useCafe();

  let modoPedido = "nuevo";

  if (modo === "agregar") {
    modoPedido = "agregar";
  }

  if (modo === "editar" || modo === "modificar") {
    modoPedido = "modificar";
  }

  const pedidoExistente = buscarPedidoPorMesa(numero);

  const pedidoInicial =
    modoPedido === "nuevo" ? undefined : pedidoExistente?.items;

  const confirmarPedido = () => {
    if (modoPedido === "nuevo") {
      return agregarPedido;
    }

    if (modoPedido === "agregar" && pedidoExistente) {
      return (datosPedido) =>
        agregarProductosPedido(pedidoExistente.id, datosPedido);
    }

    if (modoPedido === "modificar" && pedidoExistente) {
      return (datosPedido) => actualizarPedido(pedidoExistente.id, datosPedido);
    }

    return undefined;
  };

  return (
    <div className="min-h-screen bg-base-200 pb-8">
      <div className="container mx-auto max-w-5xl px-4 pt-4">
        <button
          type="button"
          onClick={() => navigate(`/mesa/${numero}`)}
          className="btn btn-ghost btn-sm"
        >
          ← Volver a la mesa
        </button>
      </div>

      <OrderForm
        mesa={numero}
        rol="comensal"
        modo={modoPedido}
        pedidoInicial={pedidoInicial}
        onConfirmar={confirmarPedido()}
      />
    </div>
  );
};

export default GuestOrderPage;
