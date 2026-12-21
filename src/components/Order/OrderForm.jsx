import { useEffect, useRef, useState } from "react";

import { useCafe } from "../../context/CafeContext";
import { categorias as categoriasCatalogo } from "../../data/categorias";

// ==========================================
// DATOS INICIALES
// ==========================================

const pedidoVacio = [];

// ==========================================
// 3. FUNCIONES AUXILIARES
// ==========================================

const obtenerNombreEstado = (estado) => {
  const nombres = {
    pendiente: "Pendiente",
    en_preparacion: "En preparación",
    listo: "Listo",
    entregado: "Entregado",
  };

  return nombres[estado] || estado;
};

const obtenerColorEstado = (estado) => {
  const colores = {
    pendiente: "badge-warning",
    en_preparacion: "badge-info",
    listo: "badge-success",
    entregado: "badge-neutral",
  };

  return colores[estado] || "badge-outline";
};

// ==========================================
// 4. COMPONENTE PRINCIPAL
// ==========================================

const OrderForm = ({
  mesa,
  rol,
  modo = "nuevo",
  pedidoInicial = pedidoVacio,
  onConfirmar,
}) => {
  // Catálogo compartido con las pantallas de Administración.
  const { productos: productosCatalogo, promociones: promocionesCatalogo } =
    useCafe();

  // Solamente se ofrecen productos activos y disponibles.
  const productos = productosCatalogo
    .filter((producto) => producto.activo && producto.disponible)
    .map((producto) => ({
      ...producto,
      // El formulario utiliza "tipo" para mostrar la característica.
      tipo: producto.temperatura || producto.caracteristica || null,
    }));

  // Buscar solamente productos que se puedan ofrecer.
  const buscarProducto = (productoId) => {
    return productos.find((producto) => producto.id === productoId);
  };

  // Categorías activas del catálogo.
  const categorias = [
    "Promociones",
    ...categoriasCatalogo
      .filter((categoria) => categoria.activa)
      .map((categoria) => categoria.nombre),
  ];

  // Promociones activas y disponibles cuyos componentes también
  // estén activos y disponibles en el catálogo.
  const promociones = promocionesCatalogo
    .filter((promocion) => promocion.activa && promocion.disponible)
    .map((promocion) => {
      // Promociones configurables: se filtran las opciones no disponibles.
      if (promocion.esConfigurable) {
        const grupos = (promocion.grupos || []).map((grupo) => ({
          ...grupo,
          opciones: (grupo.opciones || [])
            .map((opcion) => {
              const producto = buscarProducto(opcion.productoId);

              if (!producto) return null;

              return {
                ...opcion,
                nombre: producto.nombre,
              };
            })
            .filter(Boolean),
        }));

        // Si algún grupo queda sin opciones, no se ofrece la promoción.
        if (grupos.some((grupo) => grupo.opciones.length === 0)) {
          return null;
        }

        return {
          ...promocion,
          grupos,
        };
      }

      // Promociones cerradas: todos sus componentes deben estar disponibles.
      const componentes = (promocion.componentes || []).map((componente) => {
        const producto = buscarProducto(componente.productoId);

        if (!producto) return null;

        return {
          ...componente,
          nombre: producto.nombre,
        };
      });

      if (
        componentes.length === 0 ||
        componentes.some((componente) => !componente)
      ) {
        return null;
      }

      return {
        ...promocion,
        componentes,
      };
    })
    .filter(Boolean);

  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("Bebidas");

  const [carrito, setCarrito] = useState([]);

  const [mensaje, setMensaje] = useState("");

  // Edición de productos existentes por el comensal.
  const [lineaEnEdicion, setLineaEnEdicion] = useState(null);
  const [cantidadTemporal, setCantidadTemporal] = useState(1);

  // Un único configurador para productos y promociones.
  const [configuracion, setConfiguracion] = useState(null);

  // Gestión de productos por parte del mozo.
  const [gestionEnCurso, setGestionEnCurso] = useState(null);
  const [tipoGestion, setTipoGestion] = useState("");
  const [motivoGestion, setMotivoGestion] = useState("");

  const secuencia = useRef(0);

  const rolNormalizado = String(rol || "").toLowerCase();

  const esComensal = ["comensal", "cliente", "guest"].includes(rolNormalizado);

  const esMozo = ["mozo", "waiter"].includes(rolNormalizado);

  // ==========================================
  // 5. CARGAR PEDIDO EXISTENTE
  // ==========================================

  useEffect(() => {
    const itemsIniciales = Array.isArray(pedidoInicial) ? pedidoInicial : [];

    const itemsCargados = itemsIniciales.map((item, index) => ({
      ...item,
      lineaId: item.lineaId || `existente-${item.id}-${index}`,
      cantidad: item.cantidad || 1,
      estado: item.estado || "pendiente",
      origen: "existente",
    }));

    setCarrito(itemsCargados);
    setMensaje("");
    setLineaEnEdicion(null);
    setGestionEnCurso(null);
  }, [pedidoInicial]);

  const estaBloqueado = (item) => {
    return ["en_preparacion", "listo", "entregado"].includes(item.estado);
  };

  // ==========================================
  // 6. CATEGORÍAS Y CONFIGURACIÓN
  // ==========================================

  const seleccionarCategoria = (categoria) => {
    setCategoriaSeleccionada(categoria);

    // Al cambiar de categoría se descarta
    // cualquier configuración que no se confirmó.
    setConfiguracion(null);
    setMensaje("");
  };

  // ==========================================
  // 7. AGREGAR PRODUCTOS AL CARRITO
  // ==========================================

  const agregarLinea = (producto, variaciones = [], componentes = null) => {
    setCarrito((actual) => {
      const existente = actual.find((item) => {
        if (item.id !== producto.id || item.origen !== "nuevo") {
          return false;
        }

        return (
          JSON.stringify(item.variaciones || []) ===
            JSON.stringify(variaciones) &&
          JSON.stringify(item.componentes || null) ===
            JSON.stringify(componentes)
        );
      });

      if (existente) {
        return actual.map((item) =>
          item.lineaId === existente.lineaId
            ? {
                ...item,
                cantidad: item.cantidad + 1,
              }
            : item,
        );
      }

      secuencia.current += 1;

      return [
        ...actual,
        {
          lineaId: `nuevo-${producto.id}-${secuencia.current}`,
          id: producto.id,
          nombre: producto.nombre,
          categoria: producto.categoria,
          tipo: producto.tipo || null,
          precio: producto.precio,
          cantidad: 1,
          estado: "pendiente",
          origen: "nuevo",
          variaciones,
          componentes,
          gestiones: [],
        },
      ];
    });

    setMensaje("");
  };

  const seleccionarProducto = (producto) => {
    // Si se selecciona otro producto,
    // se reemplaza cualquier configuración anterior.
    setConfiguracion(null);
    setMensaje("");

    if (producto.permiteLeche) {
      setConfiguracion({
        tipo: "producto",
        producto,
        leche: "Entera",
      });

      return;
    }

    agregarLinea(producto);
  };

  // ==========================================
  // 8. PROMOCIONES
  // ==========================================

  const seleccionarPromocion = (promocion) => {
    setConfiguracion(null);
    setMensaje("");

    if (promocion.esConfigurable) {
      setConfiguracion({
        tipo: "promocion-configurable",
        promocion,
        opciones: {},
        leche: "Entera",
      });

      return;
    }

    // Las promociones cerradas también pueden
    // requerir opciones de sus productos.
    const necesitaLeche = promocion.componentes.some(
      (componente) => buscarProducto(componente.productoId)?.permiteLeche,
    );

    if (necesitaLeche) {
      setConfiguracion({
        tipo: "promocion-cerrada",
        promocion,
        leche: "Entera",
      });

      return;
    }

    agregarLinea(
      {
        ...promocion,
        categoria: "Promociones",
        tipo: "Combo",
      },
      [],
      promocion.componentes,
    );
  };

  const seleccionarOpcionPromocion = (grupoId, opcion) => {
    setConfiguracion((actual) => ({
      ...actual,
      opciones: {
        ...actual.opciones,
        [grupoId]: opcion,
      },
    }));
  };

  const cancelarConfiguracion = () => {
    setConfiguracion(null);
    setMensaje("");
  };

  const confirmarConfiguracion = () => {
    if (!configuracion) return;

    // Producto individual con tipo de leche.
    if (configuracion.tipo === "producto") {
      agregarLinea(configuracion.producto, [`Leche ${configuracion.leche}`]);

      setConfiguracion(null);
      return;
    }

    const promocion = configuracion.promocion;
    let componentes = [];

    // Promoción cerrada.
    if (configuracion.tipo === "promocion-cerrada") {
      componentes = promocion.componentes.map((componente) => {
        const producto = buscarProducto(componente.productoId);

        return {
          ...componente,
          variaciones: producto?.permiteLeche
            ? [`Leche ${configuracion.leche}`]
            : [],
        };
      });
    }

    // Promoción configurable.
    if (configuracion.tipo === "promocion-configurable") {
      const seleccionCompleta = promocion.grupos.every(
        (grupo) => configuracion.opciones[grupo.id],
      );

      if (!seleccionCompleta) {
        setMensaje("Tenés que elegir una opción de cada grupo.");
        return;
      }

      componentes = promocion.grupos.map((grupo) => {
        const opcion = configuracion.opciones[grupo.id];

        const producto = buscarProducto(opcion.productoId);

        return {
          productoId: opcion.productoId,
          nombre: opcion.nombre,
          cantidad: 1,
          variaciones: producto?.permiteLeche
            ? [`Leche ${configuracion.leche}`]
            : [],
        };
      });
    }

    agregarLinea(
      {
        ...promocion,
        categoria: "Promociones",
        tipo: "Combo",
      },
      [],
      componentes,
    );

    setConfiguracion(null);
  };

  // ==========================================
  // 9. CANTIDADES Y EDICIÓN
  // ==========================================

  const cambiarCantidad = (lineaId, cambio) => {
    setCarrito((actual) =>
      actual.map((item) => {
        if (item.lineaId !== lineaId) return item;

        const nuevaCantidad = item.cantidad + cambio;

        return nuevaCantidad > 0 ? { ...item, cantidad: nuevaCantidad } : item;
      }),
    );
  };

  const iniciarEdicion = (item) => {
    setLineaEnEdicion(item.lineaId);
    setCantidadTemporal(item.cantidad);
    setMensaje("");
  };

  const guardarEdicion = (lineaId) => {
    if (
      !Number.isInteger(Number(cantidadTemporal)) ||
      Number(cantidadTemporal) < 1
    ) {
      setMensaje("La cantidad debe ser como mínimo 1.");
      return;
    }

    setCarrito((actual) =>
      actual.map((item) =>
        item.lineaId === lineaId
          ? {
              ...item,
              cantidad: Number(cantidadTemporal),
            }
          : item,
      ),
    );

    setLineaEnEdicion(null);
    setMensaje("");
  };

  const cancelarEdicion = () => {
    setLineaEnEdicion(null);
    setMensaje("");
  };

  const eliminarProducto = (lineaId) => {
    setCarrito((actual) => actual.filter((item) => item.lineaId !== lineaId));

    setLineaEnEdicion(null);
    setMensaje("");
  };

  // ==========================================
  // 10. SOLICITAR ASISTENCIA DEL MOZO
  // ==========================================

  const solicitarMozo = () => {
    setMensaje("Solicitud de asistencia registrada (demostración).");
  };

  // ==========================================
  // 11. GESTIÓN DE AJUSTES Y ANULACIONES
  // ==========================================

  const iniciarGestion = (item, tipo) => {
    setGestionEnCurso(item.lineaId);
    setTipoGestion(tipo);
    setMotivoGestion("");
    setMensaje("");
  };

  const cancelarGestion = () => {
    setGestionEnCurso(null);
    setTipoGestion("");
    setMotivoGestion("");
    setMensaje("");
  };

  const confirmarGestion = (lineaId) => {
    if (!motivoGestion.trim()) {
      setMensaje("Tenés que indicar el motivo del ajuste o la anulación.");
      return;
    }

    const nuevaGestion = {
      tipo: tipoGestion,
      motivo: motivoGestion.trim(),
      estado: "pendiente",
      fecha: new Date().toISOString(),
    };

    setCarrito((actual) =>
      actual.map((item) =>
        item.lineaId === lineaId
          ? {
              ...item,
              gestiones: [...(item.gestiones || []), nuevaGestion],
            }
          : item,
      ),
    );

    setGestionEnCurso(null);
    setTipoGestion("");
    setMotivoGestion("");

    setMensaje("La solicitud de gestión quedó registrada.");
  };

  // ==========================================
  // 12. TOTAL Y CONFIRMACIÓN
  // ==========================================

  const total = carrito.reduce((acumulado, item) => {
    const cantidad =
      lineaEnEdicion === item.lineaId
        ? Number(cantidadTemporal)
        : item.cantidad;

    return acumulado + item.precio * cantidad;
  }, 0);

  const hayProductosParaConfirmar =
    modo === "agregar"
      ? carrito.some((item) => item.origen === "nuevo")
      : carrito.length > 0;

  const confirmarPedido = async () => {
    if (lineaEnEdicion) {
      setMensaje("Primero guardá o cancelá la edición.");
      return;
    }

    if (gestionEnCurso) {
      setMensaje("Primero confirmá o cancelá la gestión pendiente.");
      return;
    }

    if (configuracion) {
      setMensaje("Primero confirmá o cancelá la configuración abierta.");
      return;
    }

    if (!hayProductosParaConfirmar) {
      setMensaje("Agregá al menos un producto al pedido.");
      return;
    }

    const pedido = {
      mesa,
      rol,
      modo,
      items: carrito,
      total,
    };

    try {
      if (onConfirmar) {
        await onConfirmar(pedido);
      } else {
        console.log("Pedido de prueba:", pedido);
      }

      setMensaje("Pedido confirmado correctamente.");
    } catch (error) {
      console.error("Error al confirmar el pedido:", error);

      setMensaje("No se pudo confirmar el pedido.");
    }
  };

  const titulo =
    modo === "nuevo"
      ? "Nuevo pedido"
      : modo === "agregar"
        ? "Agregar productos al pedido"
        : "Modificar pedido";

  // ==========================================
  // 13. VISTA
  // ==========================================

  return (
    <main className="container mx-auto max-w-5xl p-4">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">{titulo}</h1>

        {mesa && <p className="text-base-content/70">Mesa: {mesa}</p>}
      </header>

      {/* MENÚ */}
      <section className="mb-6">
        <h2 className="mb-3 text-xl font-semibold">Menú</h2>

        <div className="flex flex-wrap gap-2">
          {categorias.map((categoria) => (
            <button
              key={categoria}
              type="button"
              className={`btn btn-sm ${
                categoriaSeleccionada === categoria
                  ? "btn-primary"
                  : "btn-outline"
              }`}
              onClick={() => seleccionarCategoria(categoria)}
            >
              {categoria}
            </button>
          ))}
        </div>
      </section>

      {/* PRODUCTOS Y PROMOCIONES */}
      <section className="mb-8">
        {categoriaSeleccionada === "Promociones" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {promociones.map((promocion) => (
              <article
                key={promocion.id}
                className="card border border-base-300 bg-base-100 shadow-sm"
              >
                <div className="card-body">
                  <h3 className="card-title text-lg">{promocion.nombre}</h3>

                  <p className="text-sm text-base-content/70">
                    {promocion.descripcion}
                  </p>

                  <p className="text-lg font-bold text-primary">
                    ${promocion.precio.toLocaleString("es-AR")}
                  </p>

                  {!promocion.esConfigurable && (
                    <ul className="list-inside list-disc text-sm">
                      {promocion.componentes.map((componente, index) => (
                        <li key={index}>
                          {componente.cantidad} x {componente.nombre}
                        </li>
                      ))}
                    </ul>
                  )}

                  {!promocion.esConfigurable &&
                    configuracion?.tipo === "promocion-cerrada" &&
                    configuracion.promocion.id === promocion.id && (
                      <div className="mt-3 rounded-lg bg-base-200 p-3">
                        <p className="mb-2 font-medium">
                          La promoción incluye café con leche. ¿Qué tipo de
                          leche preferís?
                        </p>

                        <div className="flex flex-wrap gap-4">
                          {["Entera", "Descremada"].map((leche) => (
                            <label
                              key={leche}
                              className="label cursor-pointer gap-2"
                            >
                              <input
                                type="radio"
                                name={`lechePromo-${promocion.id}`}
                                className="radio radio-primary"
                                checked={configuracion.leche === leche}
                                onChange={() =>
                                  setConfiguracion((actual) => ({
                                    ...actual,
                                    leche,
                                  }))
                                }
                              />
                              Leche {leche.toLowerCase()}
                            </label>
                          ))}
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm flex-1"
                            onClick={cancelarConfiguracion}
                          >
                            Cancelar
                          </button>

                          <button
                            type="button"
                            className="btn btn-primary btn-sm flex-1"
                            onClick={confirmarConfiguracion}
                          >
                            Agregar promoción
                          </button>
                        </div>
                      </div>
                    )}

                  {promocion.esConfigurable && (
                    <span className="badge badge-info">
                      Elegí los componentes
                    </span>
                  )}

                  {promocion.esConfigurable &&
                    configuracion?.tipo === "promocion-configurable" &&
                    configuracion.promocion.id === promocion.id && (
                      <div className="mt-3 rounded-lg bg-base-200 p-3">
                        {configuracion.promocion.grupos.map((grupo) => (
                          <div
                            key={grupo.id}
                            className="mt-3"
                          >
                            <h4 className="mb-2 font-semibold">
                              {grupo.nombre}
                            </h4>

                            <div className="flex flex-col gap-2">
                              {grupo.opciones.map((opcion) => (
                                <label
                                  key={opcion.productoId}
                                  className="label cursor-pointer justify-start gap-3"
                                >
                                  <input
                                    type="radio"
                                    name={`promocion-${grupo.id}`}
                                    className="radio radio-primary"
                                    checked={
                                      configuracion.opciones[grupo.id]
                                        ?.productoId === opcion.productoId
                                    }
                                    onChange={() =>
                                      seleccionarOpcionPromocion(
                                        grupo.id,
                                        opcion,
                                      )
                                    }
                                  />

                                  <span>{opcion.nombre}</span>
                                </label>
                              ))}
                            </div>

                            {grupo.id === "bebida" &&
                              configuracion.opciones.bebida &&
                              buscarProducto(
                                configuracion.opciones.bebida.productoId,
                              )?.permiteLeche && (
                                <div className="mt-3 rounded-lg bg-base-100 p-3">
                                  <p className="mb-2 font-medium">
                                    ¿Qué tipo de leche preferís?
                                  </p>

                                  <div className="flex flex-wrap gap-4">
                                    {["Entera", "Descremada"].map((leche) => (
                                      <label
                                        key={leche}
                                        className="label cursor-pointer gap-2"
                                      >
                                        <input
                                          type="radio"
                                          name={`lechePromo-${promocion.id}`}
                                          className="radio radio-primary"
                                          checked={
                                            configuracion.leche === leche
                                          }
                                          onChange={() =>
                                            setConfiguracion((actual) => ({
                                              ...actual,
                                              leche,
                                            }))
                                          }
                                        />

                                        {leche}
                                      </label>
                                    ))}
                                  </div>
                                </div>
                              )}
                          </div>
                        ))}

                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm flex-1"
                            onClick={cancelarConfiguracion}
                          >
                            Cancelar
                          </button>

                          <button
                            type="button"
                            className="btn btn-primary btn-sm flex-1"
                            onClick={confirmarConfiguracion}
                          >
                            Confirmar y agregar
                          </button>
                        </div>
                      </div>
                    )}
                  {(!configuracion ||
                    configuracion.promocion?.id !== promocion.id) && (
                    <div className="card-actions mt-2">
                      <button
                        type="button"
                        className="btn btn-primary btn-sm w-full"
                        onClick={() => seleccionarPromocion(promocion)}
                      >
                        {promocion.esConfigurable
                          ? "Configurar promoción"
                          : "Agregar"}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {productos
              .filter(
                (producto) => producto.categoria === categoriaSeleccionada,
              )
              .map((producto) => (
                <article
                  key={producto.id}
                  className="card border border-base-300 bg-base-100 shadow-sm"
                >
                  <div className="card-body">
                    <h3 className="card-title text-lg">{producto.nombre}</h3>

                    <p className="text-sm text-base-content/70">
                      {producto.tipo}
                    </p>

                    <p className="text-lg font-bold text-primary">
                      ${producto.precio.toLocaleString("es-AR")}
                    </p>

                    {/* Café con leche: la elección del tipo de leche
                        se muestra dentro de la misma tarjeta. */}
                    {configuracion?.tipo === "producto" &&
                    configuracion.producto.id === producto.id ? (
                      <div className="mt-3 rounded-lg bg-base-200 p-3">
                        <p className="mb-2 font-medium">
                          ¿Qué tipo de leche preferís?
                        </p>

                        <div className="flex flex-wrap gap-4">
                          {["Entera", "Descremada"].map((leche) => (
                            <label
                              key={leche}
                              className="label cursor-pointer gap-2"
                            >
                              <input
                                type="radio"
                                name={`lecheProducto-${producto.id}`}
                                className="radio radio-primary"
                                checked={configuracion.leche === leche}
                                onChange={() =>
                                  setConfiguracion((actual) => ({
                                    ...actual,
                                    leche,
                                  }))
                                }
                              />
                              Leche {leche.toLowerCase()}
                            </label>
                          ))}
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm flex-1"
                            onClick={cancelarConfiguracion}
                          >
                            Cancelar
                          </button>

                          <button
                            type="button"
                            className="btn btn-primary btn-sm flex-1"
                            onClick={confirmarConfiguracion}
                          >
                            Agregar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="card-actions mt-2">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm w-full"
                          onClick={() => seleccionarProducto(producto)}
                        >
                          Agregar
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
          </div>
        )}
      </section>

      {/* RESUMEN DEL PEDIDO */}
      <section className="card border border-base-300 bg-base-100 shadow-sm">
        <div className="card-body">
          <h2 className="card-title text-xl">Resumen del pedido</h2>

          {carrito.length === 0 ? (
            <p className="text-base-content/60">
              Todavía no agregaste productos.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {carrito.map((item) => {
                const bloqueado = estaBloqueado(item);
                const editando = lineaEnEdicion === item.lineaId;

                const esProductoNuevo = item.origen === "nuevo";

                const esPendiente = item.estado === "pendiente";

                const puedeEditarComensal =
                  esComensal &&
                  modo === "modificar" &&
                  item.origen === "existente" &&
                  esPendiente;

                const puedeEditarMozo =
                  esMozo &&
                  modo === "modificar" &&
                  item.origen === "existente" &&
                  esPendiente;

                const mostrarControlesDirectos =
                  esProductoNuevo ||
                  (modo === "nuevo" && item.origen !== "existente") ||
                  puedeEditarMozo;

                const esReferenciaEnAgregar =
                  modo === "agregar" && item.origen === "existente";

                const cantidadVisible = editando
                  ? cantidadTemporal
                  : item.cantidad;

                const subtotal = item.precio * Number(cantidadVisible);

                return (
                  <article
                    key={item.lineaId}
                    className="rounded-lg border border-base-300 p-3"
                  >
                    {/* INFORMACIÓN DEL PRODUCTO Y CONTROLES */}
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold">{item.nombre}</h3>
                        <p className="text-sm text-base-content/70">
                          Cantidad:{" "}
                          <span className="font-semibold">{item.cantidad}</span>
                        </p>
                        {item.tipo && (
                          <p className="text-sm text-base-content/60">
                            {item.tipo}
                          </p>
                        )}

                        {item.variaciones?.length > 0 && (
                          <p className="text-sm text-base-content/70">
                            {item.variaciones.join(", ")}
                          </p>
                        )}

                        {item.componentes?.length > 0 && (
                          <div className="mt-2 text-sm">
                            <p className="font-medium">Componentes:</p>

                            <ul className="list-inside list-disc">
                              {item.componentes.map((componente, index) => (
                                <li key={index}>
                                  {componente.cantidad || 1} x{" "}
                                  {componente.nombre}
                                  {componente.variaciones?.length > 0 &&
                                    ` (${componente.variaciones.join(", ")})`}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Estado visible directamente, sin
                            anteponer la palabra "Estado". */}
                        {item.origen === "existente" && (
                          <div className="mt-2">
                            <span
                              className={`badge ${obtenerColorEstado(
                                item.estado,
                              )}`}
                            >
                              {obtenerNombreEstado(item.estado)}
                            </span>
                          </div>
                        )}

                        {esProductoNuevo && (
                          <div className="mt-2">
                            <span className="badge badge-success">Nuevo</span>
                          </div>
                        )}

                        <p className="mt-2 text-sm font-medium">
                          ${subtotal.toLocaleString("es-AR")}
                        </p>
                      </div>

                      {/* CONTROLES DIRECTOS */}
                      {mostrarControlesDirectos && (
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            className="btn btn-xs btn-outline"
                            disabled={item.cantidad <= 1}
                            onClick={() => cambiarCantidad(item.lineaId, -1)}
                          >
                            −
                          </button>

                          <span className="min-w-5 text-center font-semibold">
                            {item.cantidad}
                          </span>

                          <button
                            type="button"
                            className="btn btn-xs btn-outline"
                            onClick={() => cambiarCantidad(item.lineaId, 1)}
                          >
                            +
                          </button>

                          <button
                            type="button"
                            className="btn btn-xs btn-error btn-outline"
                            onClick={() => eliminarProducto(item.lineaId)}
                          >
                            Quitar
                          </button>
                        </div>
                      )}

                      {/* PRECIO UNITARIO */}
                      <div className="text-right text-sm text-base-content/60">
                        <p>${item.precio.toLocaleString("es-AR")} c/u</p>
                      </div>
                    </div>

                    {/* COMENSAL: PRODUCTO PENDIENTE */}
                    {puedeEditarComensal && !editando && (
                      <div className="mt-3">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline"
                          onClick={() => iniciarEdicion(item)}
                        >
                          Editar
                        </button>
                      </div>
                    )}

                    {puedeEditarComensal && editando && (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          className="btn btn-xs btn-outline"
                          disabled={cantidadTemporal <= 1}
                          onClick={() =>
                            setCantidadTemporal((actual) =>
                              Math.max(1, Number(actual) - 1),
                            )
                          }
                        >
                          −
                        </button>

                        <span className="min-w-5 text-center font-semibold">
                          {cantidadTemporal}
                        </span>

                        <button
                          type="button"
                          className="btn btn-xs btn-outline"
                          onClick={() =>
                            setCantidadTemporal((actual) => Number(actual) + 1)
                          }
                        >
                          +
                        </button>

                        <button
                          type="button"
                          className="btn btn-xs btn-error btn-outline"
                          onClick={() => eliminarProducto(item.lineaId)}
                        >
                          Quitar
                        </button>

                        <button
                          type="button"
                          className="btn btn-xs btn-ghost"
                          onClick={cancelarEdicion}
                        >
                          Cancelar
                        </button>

                        <button
                          type="button"
                          className="btn btn-xs btn-primary"
                          onClick={() => guardarEdicion(item.lineaId)}
                        >
                          Guardar
                        </button>
                      </div>
                    )}

                    {/* PRODUCTOS ANTERIORES EN MODO AGREGAR */}
                    {esReferenciaEnAgregar && (
                      <div className="mt-2 text-sm text-base-content/60">
                        <p>
                          Cantidad:{" "}
                          <span className="font-semibold">{item.cantidad}</span>
                        </p>
                        <p>Ya solicitado</p>
                      </div>
                    )}

                    {/* COMENSAL: PRODUCTO EN PREPARACIÓN,
                        LISTO O ENTREGADO */}
                    {esComensal &&
                      modo === "modificar" &&
                      item.origen === "existente" &&
                      bloqueado && (
                        <button
                          type="button"
                          className="btn btn-sm btn-warning btn-outline mt-3"
                          onClick={solicitarMozo}
                        >
                          Llamar al mozo
                        </button>
                      )}

                    {/* MOZO: GESTIONAR PRODUCTOS BLOQUEADOS */}
                    {esMozo &&
                      modo === "modificar" &&
                      item.origen === "existente" &&
                      bloqueado && (
                        <div className="mt-3">
                          {gestionEnCurso !== item.lineaId ? (
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline btn-warning"
                                onClick={() => iniciarGestion(item, "ajuste")}
                              >
                                Gestionar ajuste
                              </button>

                              <button
                                type="button"
                                className="btn btn-sm btn-outline btn-error"
                                onClick={() =>
                                  iniciarGestion(item, "anulacion")
                                }
                              >
                                Gestionar anulación
                              </button>
                            </div>
                          ) : (
                            <div className="rounded-lg bg-base-200 p-3">
                              <h4 className="font-semibold">
                                {tipoGestion === "ajuste"
                                  ? "Registrar ajuste"
                                  : "Registrar anulación"}
                              </h4>

                              <p className="mt-1 text-sm text-base-content/70">
                                Indicá el motivo de esta gestión.
                              </p>

                              <textarea
                                className="textarea textarea-bordered mt-2 w-full"
                                rows={2}
                                placeholder="Escribí el motivo..."
                                value={motivoGestion}
                                onChange={(event) =>
                                  setMotivoGestion(event.target.value)
                                }
                              />

                              <div className="mt-2 flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-sm"
                                  onClick={cancelarGestion}
                                >
                                  Cancelar
                                </button>

                                <button
                                  type="button"
                                  className={`btn btn-sm ${
                                    tipoGestion === "anulacion"
                                      ? "btn-error"
                                      : "btn-warning"
                                  }`}
                                  onClick={() => confirmarGestion(item.lineaId)}
                                >
                                  Registrar motivo
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Historial local de gestiones */}
                          {item.gestiones?.length > 0 && (
                            <div className="mt-3 rounded-lg border border-base-300 p-2">
                              <p className="text-sm font-semibold">
                                Gestiones registradas
                              </p>

                              {item.gestiones.map((gestion, index) => (
                                <div
                                  key={index}
                                  className="mt-2 text-sm"
                                >
                                  <span className="font-medium">
                                    {gestion.tipo === "ajuste"
                                      ? "Ajuste"
                                      : "Anulación"}
                                  </span>

                                  <span className="badge badge-warning ml-2">
                                    Pendiente
                                  </span>

                                  <p className="text-base-content/70">
                                    Motivo: {gestion.motivo}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                  </article>
                );
              })}
            </div>
          )}

          <div className="divider" />

          {/* TOTAL */}
          <div className="flex justify-between text-xl font-bold">
            <span>Total</span>

            <span>${total.toLocaleString("es-AR")}</span>
          </div>

          {/* MENSAJES */}
          {mensaje && (
            <div className="alert alert-info mt-3">
              <span>{mensaje}</span>
            </div>
          )}

          {/* CONFIRMAR PEDIDO */}
          <button
            type="button"
            className="btn btn-primary mt-4 w-full"
            disabled={
              !hayProductosParaConfirmar ||
              Boolean(lineaEnEdicion) ||
              Boolean(gestionEnCurso) ||
              Boolean(configuracion)
            }
            onClick={confirmarPedido}
          >
            Confirmar pedido
          </button>
        </div>
      </section>
    </main>
  );
};

export default OrderForm;
