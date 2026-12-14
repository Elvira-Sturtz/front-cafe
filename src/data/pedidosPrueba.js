// Pedido de ejemplo de la mesa 3.
// Los productos y cantidades coinciden con
// la comanda inicial de comandasKDS.js.

export const pedidoPrueba = [
  {
    lineaId: "pedido-1",
    id: 1,
    nombre: "Café con leche",
    categoria: "Bebidas",
    tipo: "Caliente",
    precio: 2500,
    cantidad: 2,
    estado: "pendiente",
    variaciones: ["Leche Descremada"],
  },
  {
    lineaId: "pedido-2",
    id: 4,
    nombre: "Tostado de jamón y queso",
    categoria: "Acompañamientos",
    tipo: "Salado",
    precio: 4500,
    cantidad: 1,
    estado: "pendiente",
    variaciones: [],
  },
  {
    lineaId: "pedido-3",
    id: 3,
    nombre: "Medialunas",
    categoria: "Acompañamientos",
    tipo: "Dulce",
    precio: 1800,
    cantidad: 2,
    estado: "pendiente",
    variaciones: [],
  },
];
