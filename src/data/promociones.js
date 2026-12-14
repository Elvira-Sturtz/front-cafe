export const promociones = [
  {
    id: 5,
    nombre: "Promo desayuno clásico",
    descripcion: "Desayuno con café con leche y medialunas.",
    precio: 6500,

    esConfigurable: false,

    componentes: [
      {
        productoId: 1,
        cantidad: 1,
      },
      {
        productoId: 3,
        cantidad: 2,
      },
    ],

    activa: true,
    disponible: true,
  },
  {
    id: 8,
    nombre: "Promo desayuno a elección",
    descripcion: "Elegí una bebida y un acompañamiento.",
    precio: 7000,

    esConfigurable: true,

    grupos: [
      {
        id: "bebida",
        nombre: "Elegí tu bebida",
        opciones: [{ productoId: 1 }, { productoId: 6 }, { productoId: 2 }],
      },
      {
        id: "acompanamiento",
        nombre: "Elegí tu acompañamiento",
        opciones: [{ productoId: 3 }, { productoId: 4 }],
      },
    ],

    activa: true,
    disponible: true,
  },
];
