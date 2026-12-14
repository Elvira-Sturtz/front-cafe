import { useParams } from "react-router-dom";

import OrderForm from "../../components/Order/OrderForm";
import { useCafe } from "../../context/CafeContext";

const GuestOrderPage = () => {
  const { numero, modo } = useParams();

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
    <OrderForm
      mesa={numero}
      rol="comensal"
      modo={modoPedido}
      pedidoInicial={pedidoInicial}
      onConfirmar={confirmarPedido()}
    />
  );
};

export default GuestOrderPage;
