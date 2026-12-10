import { useParams } from "react-router-dom";

import OrderForm from "../../components/Order/OrderForm";
import { pedidoPrueba } from "../../data/pedidosPrueba";

const GuestOrderPage = () => {
  const { numero, modo } = useParams();

  // Por defecto, el pedido es nuevo.
  let modoPedido = "nuevo";

  if (modo === "agregar") {
    modoPedido = "agregar";
  }

  if (modo === "editar" || modo === "modificar") {
    modoPedido = "modificar";
  }

  // En un pedido nuevo no cargamos productos.
  // En agregar o modificar usamos datos de prueba.
  const pedidoInicial = modoPedido === "nuevo" ? undefined : pedidoPrueba;

  return (
    <OrderForm
      mesa={numero}
      rol="comensal"
      modo={modoPedido}
      pedidoInicial={pedidoInicial}
    />
  );
};

export default GuestOrderPage;
