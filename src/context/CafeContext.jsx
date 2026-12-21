import { createContext, useContext, useState } from "react";
import { comandasKDS as comandasIniciales } from "../data/comandasKDS";
import { pedidoPrueba } from "../data/pedidosPrueba";

import { productos as productosIniciales } from "../data/productos";
import { promociones as promocionesIniciales } from "../data/promociones";

const CafeContext = createContext(null);

// ==========================================
// FUNCIONES AUXILIARES
// ==========================================

const copiarComandas = (comandas) =>
  comandas.map((comanda) => ({
    ...comanda,
    items: comanda.items.map((item) => ({
      ...item,
      variaciones: [...(item.variaciones || [])],
    })),
  }));

const copiarItemsPedido = (items) =>
  items.map((item) => ({
    ...item,
    variaciones: [...(item.variaciones || [])],
    componentes: item.componentes
      ? item.componentes.map((componente) => ({
          ...componente,
          variaciones: [...(componente.variaciones || [])],
        }))
      : item.componentes,
    gestiones: item.gestiones
      ? item.gestiones.map((gestion) => ({ ...gestion }))
      : [],
  }));

const asociarLineasComandaInicial = (comandas) =>
  comandas.map((comanda) => {
    if (comanda.id !== "001") return comanda;

    const relaciones = {
      "001-1": "pedido-2",
      "001-2": "pedido-1",
      "001-3": "pedido-3",
    };

    return {
      ...comanda,
      items: comanda.items.map((item) => ({
        ...item,
        lineaId: relaciones[item.id] || null,
      })),
    };
  });

const crearPedidosIniciales = () => {
  const items = copiarItemsPedido(pedidoPrueba);

  return [
    {
      id: "pedido-demo-001",
      numero: "001",
      mesa: "03",
      rol: "comensal",
      modo: "nuevo",
      items,
      total: items.reduce(
        (acumulado, item) => acumulado + item.precio * item.cantidad,
        0,
      ),
      comandaId: "001",
      comandaIds: ["001"],
      estado: "enviado",
      estadoEntrega: "pendiente",
      estadoCuenta: "sin_solicitar",
      fechaCreacion: new Date().toISOString(),
    },
  ];
};

const productosKDS = {
  1: { estacion: "cafeteria", tipo: "Caliente" },
  2: { estacion: "cafeteria", tipo: "Frío" },
  3: { estacion: "pasteleria", tipo: "Dulce" },
  4: { estacion: "pasteleria", tipo: "Salado" },
  6: { estacion: "cafeteria", tipo: "Caliente" },
  7: { estacion: "cafeteria", tipo: "Frío" },
};

const convertirLineaEnItemsComanda = (item, comandaId, indiceInicial = 0) => {
  const itemsComanda = [];

  const esPromocion =
    Array.isArray(item.componentes) && item.componentes.length > 0;

  if (esPromocion) {
    item.componentes.forEach((componente, indice) => {
      const informacion = productosKDS[componente.productoId] || {};

      itemsComanda.push({
        id: `${comandaId}-${indiceInicial + indice + 1}`,
        lineaId: item.lineaId,
        componenteIndice: indice,
        nombre: componente.nombre,
        cantidad: item.cantidad * (componente.cantidad || 1),
        estacion: informacion.estacion || "cafeteria",
        tipo: informacion.tipo || null,
        ordenPreparacion: indiceInicial + indice + 1,
        estado: "pendiente",
        variaciones: [...(componente.variaciones || [])],
        promoOrigen: item.nombre,
      });
    });

    return itemsComanda;
  }

  const informacion = productosKDS[item.id] || {};

  itemsComanda.push({
    id: `${comandaId}-${indiceInicial + 1}`,
    lineaId: item.lineaId,
    componenteIndice: null,
    nombre: item.nombre,
    cantidad: item.cantidad,
    estacion: informacion.estacion || "cafeteria",
    tipo: item.tipo || informacion.tipo || null,
    ordenPreparacion: indiceInicial + 1,
    estado: "pendiente",
    variaciones: [...(item.variaciones || [])],
    promoOrigen: null,
  });

  return itemsComanda;
};

const convertirItemsEnComanda = (items, comandaId) => {
  return items.flatMap((item, indice) =>
    convertirLineaEnItemsComanda(item, comandaId, indice * 10),
  );
};

const estaBloqueado = (item) =>
  ["en_preparacion", "listo", "entregado"].includes(item.estado);

// ==========================================
// PROVIDER
// ==========================================

export const CafeProvider = ({ children }) => {
  const [comandas, setComandas] = useState(() =>
    asociarLineasComandaInicial(copiarComandas(comandasIniciales)),
  );

  const [productos, setProductos] = useState(() =>
    productosIniciales.map((producto) => ({ ...producto })),
  );

  const [promociones, setPromociones] = useState(() =>
    promocionesIniciales.map((promocion) => ({
      ...promocion,
      componentes: promocion.componentes?.map((componente) => ({
        ...componente,
      })),
      grupos: promocion.grupos?.map((grupo) => ({
        ...grupo,
        opciones: grupo.opciones.map((opcion) => ({ ...opcion })),
      })),
    })),
  );

  const [pedidos, setPedidos] = useState(() => crearPedidosIniciales());
  const [cuentas, setCuentas] = useState([]);

  // Guarda la última acción del KDS para poder deshacerla
  // aunque se navegue a otra pantalla.
  const [ultimaAccionKDS, setUltimaAccionKDS] = useState(null);

  // ==========================================
  // BUSCAR PEDIDO POR MESA
  // ==========================================

  const buscarPedidoPorMesa = (mesa) => {
    const numeroMesa = String(mesa).padStart(2, "0");

    return (
      [...pedidos]
        .reverse()
        .find(
          (pedido) =>
            String(pedido.mesa).padStart(2, "0") === numeroMesa &&
            pedido.estadoCuenta !== "entregada",
        ) || null
    );
  };

  // ==========================================
  // ACTUALIZAR COMANDAS Y SINCRONIZAR PEDIDOS
  // ==========================================

  const actualizarComandas = (nuevasComandas) => {
    setComandas(nuevasComandas);

    setPedidos((pedidosActuales) =>
      pedidosActuales.map((pedido) => ({
        ...pedido,
        items: pedido.items.map((itemPedido) => {
          if (!itemPedido.lineaId) return itemPedido;

          const itemsKDS = nuevasComandas.flatMap((comanda) =>
            comanda.items.filter(
              (itemKDS) => itemKDS.lineaId === itemPedido.lineaId,
            ),
          );

          if (itemsKDS.length === 0) return itemPedido;

          const estados = itemsKDS.map((item) => item.estado);

          let nuevoEstado = "pendiente";

          if (estados.includes("entregado")) {
            nuevoEstado = "entregado";
          } else if (estados.includes("listo")) {
            nuevoEstado = "listo";
          } else if (estados.includes("en_preparacion")) {
            nuevoEstado = "en_preparacion";
          }

          return {
            ...itemPedido,
            estado: nuevoEstado,
          };
        }),
      })),
    );
  };

  // ==========================================
  // GUARDAR Y DESHACER ACCIONES DEL KDS
  // ==========================================

  const guardarAccionKDS = (nuevasComandas, descripcion) => {
    setUltimaAccionKDS({
      estadoAnterior: copiarComandas(comandas),
      descripcion,
    });

    actualizarComandas(nuevasComandas);
  };

  const deshacerAccionKDS = () => {
    if (!ultimaAccionKDS) return;

    actualizarComandas(copiarComandas(ultimaAccionKDS.estadoAnterior));
    setUltimaAccionKDS(null);
  };

  // ==========================================
  // AGREGAR UN PEDIDO NUEVO
  // ==========================================

  const agregarPedido = (datosPedido) => {
    const fechaActual = new Date().toISOString();
    const identificador = Date.now();

    const pedidoId = `pedido-${identificador}`;
    const comandaId = `comanda-${identificador}`;

    const itemsPedido = copiarItemsPedido(datosPedido.items).map(
      (item, indice) => ({
        ...item,
        lineaId: item.lineaId || `${pedidoId}-linea-${indice + 1}`,
        origen: "existente",
      }),
    );

    const nuevaComanda = {
      id: comandaId,
      pedidoId,
      mesa: datosPedido.mesa,
      mozo: datosPedido.rol === "mozo" ? "Mozo" : "Comensal",
      hora: new Date().toLocaleTimeString("es-AR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      estado: "pendiente",
      estadoEntrega: "pendiente",
      items: convertirItemsEnComanda(itemsPedido, comandaId),
    };

    const nuevoPedido = {
      ...datosPedido,
      id: pedidoId,
      items: itemsPedido,
      numero: String(pedidos.length + 1).padStart(3, "0"),
      comandaId,
      comandaIds: [comandaId],
      estado: "enviado",
      estadoEntrega: "pendiente",
      estadoCuenta: "sin_solicitar",
      fechaCreacion: fechaActual,
    };

    setPedidos((actuales) => [...actuales, nuevoPedido]);
    setComandas((actuales) => [...actuales, nuevaComanda]);

    return nuevoPedido;
  };

  // ==========================================
  // AGREGAR PRODUCTOS A UN PEDIDO EXISTENTE
  // ==========================================

  const agregarProductosPedido = (pedidoId, datosPedido) => {
    const pedidoExistente = pedidos.find((pedido) => pedido.id === pedidoId);

    console.log("PEDIDO ANTES DE AGREGAR:", pedidoExistente);
    console.log("ITEMS RECIBIDOS DESDE ORDERFORM:", datosPedido.items);
    console.log("TOTAL RECIBIDO:", datosPedido.total);

    if (!pedidoExistente) {
      throw new Error("No se encontró el pedido que se quiere actualizar.");
    }

    const itemsNuevos = datosPedido.items.filter(
      (item) => item.origen === "nuevo",
    );

    if (itemsNuevos.length === 0) {
      throw new Error("No hay productos nuevos para agregar.");
    }

    const fechaActual = new Date().toISOString();
    const identificador = Date.now();
    const comandaId = `comanda-${identificador}`;

    const nuevosItemsPedido = copiarItemsPedido(itemsNuevos).map(
      (item, indice) => ({
        ...item,
        lineaId: item.lineaId || `${comandaId}-linea-${indice + 1}`,
        origen: "existente",
      }),
    );

    const nuevaComanda = {
      id: comandaId,
      pedidoId,
      mesa: pedidoExistente.mesa,
      mozo: datosPedido.rol === "mozo" ? "Mozo" : "Comensal",
      hora: new Date().toLocaleTimeString("es-AR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      estado: "pendiente",
      estadoEntrega: "pendiente",
      items: convertirItemsEnComanda(nuevosItemsPedido, comandaId),
    };

    setPedidos((actuales) =>
      actuales.map((pedido) =>
        pedido.id === pedidoId
          ? {
              ...pedido,
              items: [...pedido.items, ...nuevosItemsPedido],
              total: datosPedido.total,
              comandaIds: [
                ...(pedido.comandaIds || [pedido.comandaId]),
                comandaId,
              ],
              estadoEntrega: "pendiente",
              fechaActualizacion: fechaActual,
            }
          : pedido,
      ),
    );

    setComandas((actuales) => [...actuales, nuevaComanda]);

    return nuevaComanda;
  };

  // ==========================================
  // MODIFICAR UN PEDIDO EXISTENTE
  // ==========================================

  const actualizarPedido = (pedidoId, datosPedido) => {
    const pedidoExistente = pedidos.find((pedido) => pedido.id === pedidoId);

    if (!pedidoExistente) {
      throw new Error("No se encontró el pedido que se quiere modificar.");
    }

    const fechaActual = new Date().toISOString();
    const itemsRecibidos = copiarItemsPedido(datosPedido.items);

    const itemsNuevos = itemsRecibidos.filter(
      (item) => item.origen === "nuevo",
    );

    const itemsExistentesRecibidos = itemsRecibidos.filter(
      (item) => item.origen !== "nuevo",
    );

    const itemsActualizados = pedidoExistente.items.flatMap((itemOriginal) => {
      const itemRecibido = itemsExistentesRecibidos.find(
        (item) => item.lineaId === itemOriginal.lineaId,
      );

      if (estaBloqueado(itemOriginal)) {
        if (!itemRecibido) return [itemOriginal];

        return [
          {
            ...itemOriginal,
            gestiones: copiarItemsPedido([itemRecibido])[0].gestiones,
          },
        ];
      }

      if (!itemRecibido) return [];

      return [
        {
          ...itemRecibido,
          lineaId: itemOriginal.lineaId,
          origen: "existente",
          estado: itemOriginal.estado,
        },
      ];
    });

    const identificador = Date.now();
    const comandaId =
      itemsNuevos.length > 0 ? `comanda-${identificador}` : null;

    const nuevosItemsPedido = copiarItemsPedido(itemsNuevos).map(
      (item, indice) => ({
        ...item,
        lineaId: item.lineaId || `${comandaId}-linea-${indice + 1}`,
        origen: "existente",
      }),
    );

    const todosLosItems = [...itemsActualizados, ...nuevosItemsPedido];

    setComandas((actuales) => {
      const lineasActualizadas = new Map(
        itemsActualizados.map((item) => [item.lineaId, item]),
      );

      const lineasOriginales = new Map(
        pedidoExistente.items.map((item) => [item.lineaId, item]),
      );

      const comandasActualizadas = actuales.map((comanda) => {
        if (comanda.pedidoId !== pedidoId && comanda.id !== "001") {
          return comanda;
        }

        const itemsComandaActualizados = [];

        comanda.items.forEach((itemComanda) => {
          const lineaId = itemComanda.lineaId;
          const lineaOriginal = lineasOriginales.get(lineaId);

          if (!lineaOriginal) {
            itemsComandaActualizados.push(itemComanda);
            return;
          }

          if (
            estaBloqueado(lineaOriginal) ||
            itemComanda.estado !== "pendiente"
          ) {
            itemsComandaActualizados.push(itemComanda);
            return;
          }

          const lineaActualizada = lineasActualizadas.get(lineaId);

          if (!lineaActualizada) return;

          const itemsRegenerados = convertirLineaEnItemsComanda(
            lineaActualizada,
            comanda.id,
          );

          const itemRegenerado = itemsRegenerados.find(
            (item) =>
              item.componenteIndice === (itemComanda.componenteIndice ?? null),
          );

          if (!itemRegenerado) return;

          itemsComandaActualizados.push({
            ...itemComanda,
            ...itemRegenerado,
            id: itemComanda.id,
            estado: itemComanda.estado,
            ordenPreparacion: itemComanda.ordenPreparacion,
          });
        });

        return {
          ...comanda,
          items: itemsComandaActualizados,
        };
      });

      if (nuevosItemsPedido.length > 0) {
        const nuevaComanda = {
          id: comandaId,
          pedidoId,
          mesa: pedidoExistente.mesa,
          mozo: datosPedido.rol === "mozo" ? "Mozo" : "Comensal",
          hora: new Date().toLocaleTimeString("es-AR", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          estado: "pendiente",
          estadoEntrega: "pendiente",
          items: convertirItemsEnComanda(nuevosItemsPedido, comandaId),
        };

        return [...comandasActualizadas, nuevaComanda];
      }

      return comandasActualizadas;
    });

    const pedidoActualizado = {
      ...pedidoExistente,
      ...datosPedido,
      id: pedidoExistente.id,
      items: todosLosItems,
      total: datosPedido.total,
      comandaIds:
        nuevosItemsPedido.length > 0
          ? [
              ...(pedidoExistente.comandaIds || [pedidoExistente.comandaId]),
              comandaId,
            ]
          : pedidoExistente.comandaIds || [pedidoExistente.comandaId],
      fechaActualizacion: fechaActual,
    };

    setPedidos((actuales) =>
      actuales.map((pedido) =>
        pedido.id === pedidoId ? pedidoActualizado : pedido,
      ),
    );

    return pedidoActualizado;
  };

  // ==========================================
  // SOLICITAR CUENTA
  // ==========================================

  const solicitarCuenta = (pedidoId) => {
    const pedido = pedidos.find((item) => item.id === pedidoId);

    if (!pedido) return null;

    const cuentaExistente = cuentas.find(
      (cuenta) =>
        cuenta.pedidoId === pedidoId && cuenta.estado === "solicitada",
    );

    if (cuentaExistente) return cuentaExistente;

    const nuevaCuenta = {
      id: `cuenta-${Date.now()}`,
      numero: String(cuentas.length + 1).padStart(3, "0"),
      pedidoId: pedido.id,
      numeroPedido: pedido.numero,
      mesa: pedido.mesa,
      total: pedido.total,
      estado: "solicitada",
      fechaSolicitud: new Date().toISOString(),
      fechaEntrega: null,
    };

    setCuentas((actuales) => [...actuales, nuevaCuenta]);

    setPedidos((actuales) =>
      actuales.map((item) =>
        item.id === pedidoId ? { ...item, estadoCuenta: "solicitada" } : item,
      ),
    );

    return nuevaCuenta;
  };

  // ==========================================
  // MARCAR COMANDA COMO ENTREGADA
  // ==========================================

  const marcarComandaEntregada = (comandaIds) => {
    const ids = Array.isArray(comandaIds) ? comandaIds : [comandaIds];
    const fechaActual = new Date().toISOString();

    const comandasActualizadas = comandas.map((comanda) =>
      ids.includes(comanda.id)
        ? {
            ...comanda,
            estadoEntrega: "entregado",
            fechaEntrega: fechaActual,
          }
        : comanda,
    );

    setComandas(comandasActualizadas);

    setPedidos((actuales) =>
      actuales.map((pedido) => {
        const idsComandas = pedido.comandaIds || [pedido.comandaId];

        const todasEntregadas = idsComandas.every((id) =>
          comandasActualizadas.some(
            (comanda) =>
              comanda.id === id && comanda.estadoEntrega === "entregado",
          ),
        );

        return idsComandas.some((id) => ids.includes(id))
          ? {
              ...pedido,
              estadoEntrega: todasEntregadas ? "entregado" : "pendiente",
            }
          : pedido;
      }),
    );
  };

  // ==========================================
  // MARCAR CUENTA COMO ENTREGADA
  // ==========================================

  const marcarCuentaEntregada = (cuentaId) => {
    const cuenta = cuentas.find((item) => item.id === cuentaId);

    if (!cuenta || cuenta.estado === "entregada") return;

    setCuentas((actuales) =>
      actuales.map((item) =>
        item.id === cuentaId
          ? {
              ...item,
              estado: "entregada",
              fechaEntrega: new Date().toISOString(),
            }
          : item,
      ),
    );

    setPedidos((actuales) =>
      actuales.map((pedido) =>
        pedido.id === cuenta.pedidoId
          ? { ...pedido, estadoCuenta: "entregada" }
          : pedido,
      ),
    );
  };

  // ==========================================
  // CONTEXTO
  // ==========================================

  return (
    <CafeContext.Provider
      value={{
        productos,
        setProductos,
        promociones,
        setPromociones,

        comandas,
        setComandas,
        actualizarComandas,
        ultimaAccionKDS,
        guardarAccionKDS,
        deshacerAccionKDS,
        pedidos,
        setPedidos,
        cuentas,
        setCuentas,
        agregarPedido,
        agregarProductosPedido,
        actualizarPedido,
        buscarPedidoPorMesa,
        solicitarCuenta,
        marcarComandaEntregada,
        marcarCuentaEntregada,
      }}
    >
      {children}
    </CafeContext.Provider>
  );
};

export const useCafe = () => {
  const contexto = useContext(CafeContext);

  if (!contexto) {
    throw new Error("useCafe debe utilizarse dentro de un CafeProvider");
  }

  return contexto;
};
