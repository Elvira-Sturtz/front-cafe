import { useEffect, useState } from "react";

// Productos de ejemplo.
// Más adelante estos datos se obtendrán desde el backend.
const productos = [
  {
    id: 1,
    nombre: "Café con leche",
    categoria: "Bebidas",
    tipo: "Caliente",
    precio: 2500,
  },
  {
    id: 2,
    nombre: "Jugo de naranja",
    categoria: "Bebidas",
    tipo: "Frío",
    precio: 3000,
  },
  {
    id: 3,
    nombre: "Medialunas",
    categoria: "Acompañamientos",
    tipo: "Dulce",
    precio: 1800,
  },
  {
    id: 4,
    nombre: "Tostado de jamón y queso",
    categoria: "Acompañamientos",
    tipo: "Salado",
    precio: 4500,
  },
  {
    id: 5,
    nombre: "Promo desayuno",
    categoria: "Promociones",
    tipo: "Combo",
    precio: 6500,
  },
];

const categorias = ["Promociones", "Bebidas", "Acompañamientos"];

// Evita crear un nuevo array vacío en cada renderizado.
const pedidoVacio = [];

const OrderForm = ({
  mesa,
  rol,
  modo = "nuevo",
  pedidoInicial = pedidoVacio,
  onConfirmar,
}) => {
  // Categoría seleccionada
  const [categoriaSeleccionada, setCategoriaSeleccionada] =
    useState("Promociones");

  // Productos agregados al pedido.
  const [carrito, setCarrito] = useState(pedidoInicial);

  // Mensajes para informar al usuario.
  const [mensaje, setMensaje] = useState("");

  // Actualiza el carrito cuando llega otro pedido inicial.
  useEffect(() => {
    setCarrito(
      pedidoInicial.map((item) => ({
        ...item,
        cantidad: item.cantidad || 1,
      })),
    );

    setMensaje("");
  }, [pedidoInicial]);

  // Filtra los productos según la categoría elegida.
  const productosFiltrados = productos.filter(
    (producto) => producto.categoria === categoriaSeleccionada,
  );

  // Agrega un producto al carrito.
  const agregarProducto = (producto) => {
    setMensaje("");

    setCarrito((carritoActual) => {
      const productoExistente = carritoActual.find(
        (item) => item.id === producto.id,
      );

      // Si el producto ya existe, aumenta su cantidad.
      if (productoExistente) {
        return carritoActual.map((item) =>
          item.id === producto.id
            ? { ...item, cantidad: item.cantidad + 1 }
            : item,
        );
      }
      // Si todavía no existe, lo agrega con cantidad 1.
      return [
        ...carritoActual,
        {
          ...producto,
          cantidad: 1,
        },
      ];
    });
  };

  // Modifica la cantidad de un producto.
  const cambiarCantidad = (id, nuevaCantidad) => {
    setMensaje("");

    setCarrito((carritoActual) => {
      // Si la cantidad llega a cero, elimina el producto.
      if (nuevaCantidad <= 0) {
        return carritoActual.filter((item) => item.id !== id);
      }

      return carritoActual.map((item) =>
        item.id === id ? { ...item, cantidad: nuevaCantidad } : item,
      );
    });
  };

  // Elimina un producto del carrito.
  const eliminarProducto = (id) => {
    setMensaje("");
    setCarrito((carritoActual) =>
      carritoActual.filter((item) => item.id !== id),
    );
  };

  // Calcula el importe total del pedido.
  const total = carrito.reduce(
    (acumulado, item) => acumulado + item.precio * item.cantidad,
    0,
  );

  // Determina el título según la operación.
  const titulos = {
    nuevo: "Realizar pedido",
    agregar: "Agregar productos",
    modificar: "Modificar pedido",
  };

  const titulo = titulos[modo] || "Realizar pedido";

  // Confirma el pedido.
  const confirmarPedido = async () => {
    if (carrito.length === 0) {
      setMensaje("Primero agregá algún producto.");
      return;
    }

    // Información que se enviará al componente que utiliza este formulario.
    const pedido = {
      mesa,
      rol,
      modo,
      items: carrito,
      total,
    };

    console.log("Pedido a enviar:", pedido);

    // Si todavía no conectamos el backend, mostramos
    // un mensaje aclarando que la confirmación es de prueba.
    if (!onConfirmar) {
      setMensaje(
        "Pedido preparado correctamente. Todavía no se envió al servidor.",
      );
      console.log("Pedido de prueba:", pedido);
      return;
    }

    try {
      await onConfirmar(pedido);
      setMensaje("Pedido confirmado correctamente.");
    } catch (error) {
      console.error("Error al confirmar el pedido:", error);
      setMensaje("No se pudo confirmar el pedido. Intentá nuevamente.");
    }
  };

  return (
    <main className="min-h-screen bg-base-200 px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6">
          <h1 className="text-2xl font-bold sm:text-3xl">{titulo}</h1>

          <p className="mt-2 text-base-content/70">Mesa Nº {mesa}</p>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Catálogo */}
          <section className="lg:col-span-2">
            <h2 className="mb-3 text-lg font-semibold">Menú</h2>

            {/* Categorías */}
            <div className="mb-5 flex flex-wrap gap-2">
              {categorias.map((categoria) => (
                <button
                  key={categoria}
                  type="button"
                  onClick={() => setCategoriaSeleccionada(categoria)}
                  className={`btn btn-sm sm:btn-md ${
                    categoriaSeleccionada === categoria
                      ? "btn-primary"
                      : "btn-outline"
                  }`}
                  aria-pressed={categoriaSeleccionada === categoria}
                >
                  {categoria}
                </button>
              ))}
            </div>

            {/* Productos disponibles */}

            <h2 className="mb-3 text-lg font-semibold">
              Productos disponibles
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {productosFiltrados.map((producto) => (
                <article
                  key={producto.id}
                  className="card border border-base-300 bg-base-100 shadow-sm"
                >
                  <div className="card-body p-4">
                    <h3 className="card-title text-base">{producto.nombre}</h3>

                    <p className="text-sm text-base-content/60">
                      {producto.tipo}
                    </p>

                    <p className="text-lg font-semibold">
                      ${producto.precio.toLocaleString("es-AR")}
                    </p>

                    <div className="card-actions mt-2 justify-end ">
                      <button
                        type="button"
                        onClick={() => agregarProducto(producto)}
                        className="btn btn-primary btn-sm w-full "
                      >
                        Agregar
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Resumen del pedido */}
          <aside className="h-fit rounded-2xl bg-base-100 p-5 shadow-sm">
            <h2 className="mb-4 text-xl font-semibold">Tu pedido</h2>

            {carrito.length === 0 ? (
              <p className="text-sm text-base-content/60">
                Todavía no agregaste productos.
              </p>
            ) : (
              <ul className="flex flex-col gap-4 ">
                {carrito.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 border-b border-base-300 pb-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{item.nombre}</p>

                      <p className="text-sm text-base-content/70">
                        ${item.precio.toLocaleString("es-AR")} c/u
                      </p>
                    </div>

                    {/* Controles de cantidad */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="join">
                        <button
                          type="button"
                          className="btn btn-square btn-xs join-item sm:btn-sm "
                          onClick={() =>
                            cambiarCantidad(item.id, item.cantidad - 1)
                          }
                          aria-label={`Disminuir cantidad de ${item.nombre}`}
                        >
                          −
                        </button>

                        <span className="btn btn-sm join-item no-animation min-w-8">
                          {item.cantidad}
                        </span>

                        <button
                          type="button"
                          className="btn btn-square btn-xs join-item sm:btn-sm "
                          onClick={() =>
                            cambiarCantidad(item.id, item.cantidad + 1)
                          }
                          aria-label={`Aumentar cantidad de ${item.nombre}`}
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => eliminarProducto(item.id)}
                        className="btn   btn-ghost btn-xs  text-error sm:btn-sm"
                        aria-label={`Eliminar ${item.nombre}`}
                      >
                        Quitar
                      </button>
                    </div>
                    <p className="w-full text-right font-semibold ">
                      ${(item.precio * item.cantidad).toLocaleString("es-AR")}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            {/* Total */}
            <div className="mt-5 flex justify-between text-lg font-bold">
              <span>Total: </span>
              <span>${total.toLocaleString("es-AR")}</span>
            </div>

            {/* Mensaje */}
            {mensaje && (
              <p
                role="status"
                className="mt-4 rounded-lg bg-base-200 p-3 text-sm"
              >
                {mensaje}
              </p>
            )}

            {/* Confirmación */}

            <button
              type="button"
              onClick={confirmarPedido}
              className="btn btn-primary mt-5 w-full"
              disabled={carrito.length === 0}
            >
              Confirmar pedido
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
};

export default OrderForm;
