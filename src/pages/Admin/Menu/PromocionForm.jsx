import { useEffect, useState } from "react";

const crearPromocionVacia = () => ({
  nombre: "",
  descripcion: "",
  precio: "",
  activa: true,
  disponible: true,
  esConfigurable: false,
  componentes: [{ productoId: "", cantidad: 1 }],
  grupos: [
    {
      id: `grp-${Date.now()}`,
      nombre: "",
      opciones: [{ productoId: "" }],
    },
  ],
});

const PromocionForm = ({ promocion, productos, onGuardar, onCancelar }) => {
  const [formulario, setFormulario] = useState(crearPromocionVacia);
  const [error, setError] = useState("");

  const esEdicion = Boolean(promocion);

  useEffect(() => {
    if (promocion) {
      setFormulario({
        nombre: promocion.nombre || "",
        descripcion: promocion.descripcion || "",
        precio: promocion.precio ?? "",
        activa: promocion.activa ?? true,
        disponible: promocion.disponible ?? true,
        esConfigurable: Boolean(promocion.esConfigurable),
        componentes:
          promocion.componentes?.length > 0
            ? promocion.componentes.map((comp) => ({
                productoId: comp.productoId ?? "",
                cantidad: comp.cantidad ?? 1,
              }))
            : [{ productoId: "", cantidad: 1 }],
        grupos:
          promocion.grupos?.length > 0
            ? promocion.grupos.map((grupo, idx) => ({
                id: grupo.id || `grp-${Date.now()}-${idx}`,
                nombre: grupo.nombre || "",
                opciones:
                  grupo.opciones?.length > 0
                    ? grupo.opciones.map((op) => ({
                        productoId: op.productoId ?? "",
                      }))
                    : [{ productoId: "" }],
              }))
            : [
                {
                  id: `grp-${Date.now()}`,
                  nombre: "",
                  opciones: [{ productoId: "" }],
                },
              ],
      });
    } else {
      setFormulario(crearPromocionVacia());
    }

    setError("");
  }, [promocion]);

  // Normaliza el tipo de ID para que coincida con el formato usado en productos (number o string)
  const normalizarProductoId = (valor) => {
    if (valor === "") return "";
    const coincidencia = productos.find((p) => String(p.id) === String(valor));
    return coincidencia ? coincidencia.id : valor;
  };

  const manejarCambio = (e) => {
    const { name, value, type, checked } = e.target;
    setFormulario((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // --- Componentes (promoción cerrada) ---
  const actualizarComponente = (indice, campo, valor) => {
    setFormulario((prev) => {
      const nuevos = [...prev.componentes];
      nuevos[indice] = {
        ...nuevos[indice],
        [campo]:
          campo === "productoId"
            ? normalizarProductoId(valor)
            : Number(valor) || 1,
      };
      return { ...prev, componentes: nuevos };
    });
  };

  const agregarComponente = () => {
    setFormulario((prev) => ({
      ...prev,
      componentes: [...prev.componentes, { productoId: "", cantidad: 1 }],
    }));
  };

  const eliminarComponente = (indice) => {
    setFormulario((prev) => ({
      ...prev,
      componentes: prev.componentes.filter((_, i) => i !== indice),
    }));
  };

  // --- Grupos y opciones (promoción configurable) ---
  const agregarGrupo = () => {
    setFormulario((prev) => ({
      ...prev,
      grupos: [
        ...prev.grupos,
        {
          id: `grp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          nombre: "",
          opciones: [{ productoId: "" }],
        },
      ],
    }));
  };

  const eliminarGrupo = (indiceGrupo) => {
    setFormulario((prev) => ({
      ...prev,
      grupos: prev.grupos.filter((_, i) => i !== indiceGrupo),
    }));
  };

  const actualizarNombreGrupo = (indiceGrupo, nombre) => {
    setFormulario((prev) => {
      const nuevos = [...prev.grupos];
      nuevos[indiceGrupo] = { ...nuevos[indiceGrupo], nombre };
      return { ...prev, grupos: nuevos };
    });
  };

  const agregarOpcionGrupo = (indiceGrupo) => {
    setFormulario((prev) => {
      const nuevos = [...prev.grupos];
      nuevos[indiceGrupo] = {
        ...nuevos[indiceGrupo],
        opciones: [...nuevos[indiceGrupo].opciones, { productoId: "" }],
      };
      return { ...prev, grupos: nuevos };
    });
  };

  const eliminarOpcionGrupo = (indiceGrupo, indiceOpcion) => {
    setFormulario((prev) => {
      const nuevos = [...prev.grupos];
      nuevos[indiceGrupo] = {
        ...nuevos[indiceGrupo],
        opciones: nuevos[indiceGrupo].opciones.filter(
          (_, i) => i !== indiceOpcion,
        ),
      };
      return { ...prev, grupos: nuevos };
    });
  };

  const actualizarOpcionGrupo = (indiceGrupo, indiceOpcion, valor) => {
    setFormulario((prev) => {
      const nuevos = [...prev.grupos];
      const nuevasOpciones = [...nuevos[indiceGrupo].opciones];
      nuevasOpciones[indiceOpcion] = {
        productoId: normalizarProductoId(valor),
      };
      nuevos[indiceGrupo] = {
        ...nuevos[indiceGrupo],
        opciones: nuevasOpciones,
      };
      return { ...prev, grupos: nuevos };
    });
  };

  const manejarEnvio = (e) => {
    e.preventDefault();
    setError("");

    const nombre = formulario.nombre.trim();
    const descripcion = formulario.descripcion.trim();
    const precio = Number(formulario.precio);

    if (!nombre) {
      setError("El nombre de la promoción es obligatorio.");
      return;
    }

    if (Number.isNaN(precio) || precio < 0 || formulario.precio === "") {
      setError("Ingresá un precio válido (mayor o igual a 0).");
      return;
    }

    if (!formulario.esConfigurable) {
      const componentesValidos = formulario.componentes.filter(
        (comp) => comp.productoId !== "" && Number(comp.cantidad) > 0,
      );

      if (componentesValidos.length === 0) {
        setError(
          "Una promoción cerrada debe tener al menos un componente válido.",
        );
        return;
      }

      onGuardar({
        nombre,
        descripcion,
        precio,
        activa: formulario.activa,
        disponible: formulario.disponible,
        esConfigurable: false,
        componentes: componentesValidos.map((comp) => ({
          productoId: comp.productoId,
          cantidad: Number(comp.cantidad),
        })),
        grupos: [],
      });
      return;
    }

    const gruposValidos = formulario.grupos
      .map((grupo) => ({
        id: grupo.id,
        nombre: grupo.nombre.trim(),
        opciones: grupo.opciones.filter((op) => op.productoId !== ""),
      }))
      .filter((grupo) => grupo.nombre && grupo.opciones.length > 0);

    if (gruposValidos.length === 0) {
      setError(
        "Una promoción configurable debe tener al menos un grupo con nombre y una opción.",
      );
      return;
    }

    onGuardar({
      nombre,
      descripcion,
      precio,
      activa: formulario.activa,
      disponible: formulario.disponible,
      esConfigurable: true,
      componentes: [],
      grupos: gruposValidos,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-base-100 shadow-xl">
        <div className="flex items-center justify-between border-b border-base-300 p-5">
          <div>
            <h2 className="text-xl font-bold">
              {esEdicion ? "Editar promoción" : "Nueva promoción"}
            </h2>
            <p className="text-sm text-base-content/60">
              Configurá los datos, tipo y productos de la promoción.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onCancelar}
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={manejarEnvio}
          className="space-y-5 p-5"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="form-control sm:col-span-2">
              <label className="label">
                <span className="label-text font-semibold">Nombre *</span>
              </label>
              <input
                type="text"
                name="nombre"
                value={formulario.nombre}
                onChange={manejarCambio}
                className="input input-bordered w-full"
                placeholder="Ej: Promo Desayuno Clásico"
              />
            </div>

            <div className="form-control sm:col-span-2">
              <label className="label">
                <span className="label-text font-semibold">Descripción</span>
              </label>
              <textarea
                name="descripcion"
                value={formulario.descripcion}
                onChange={manejarCambio}
                className="textarea textarea-bordered w-full"
                rows={2}
                placeholder="Ej: Infusión a elección + 2 medialunas"
              />
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold">Precio ($) *</span>
              </label>
              <input
                type="number"
                name="precio"
                min="0"
                step="1"
                value={formulario.precio}
                onChange={manejarCambio}
                className="input input-bordered w-full"
                placeholder="Ej: 4500"
              />
            </div>

            <div className="form-control justify-center gap-2 pt-2">
              <label className="label cursor-pointer justify-start gap-3 p-0">
                <input
                  type="checkbox"
                  name="activa"
                  className="toggle toggle-success toggle-sm"
                  checked={formulario.activa}
                  onChange={manejarCambio}
                />
                <span className="label-text font-medium">Activa</span>
              </label>

              <label className="label cursor-pointer justify-start gap-3 p-0">
                <input
                  type="checkbox"
                  name="disponible"
                  className="toggle toggle-info toggle-sm"
                  checked={formulario.disponible}
                  onChange={manejarCambio}
                />
                <span className="label-text font-medium">
                  Disponible manualmente
                </span>
              </label>
            </div>
          </div>

          <div className="divider my-0" />

          {/* Tipo de promoción */}
          <div className="form-control">
            <label className="label">
              <span className="label-text font-semibold">
                Tipo de promoción
              </span>
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={`btn btn-sm flex-1 ${
                  !formulario.esConfigurable ? "btn-primary" : "btn-outline"
                }`}
                onClick={() =>
                  setFormulario((prev) => ({ ...prev, esConfigurable: false }))
                }
              >
                Cerrada (componentes fijos)
              </button>
              <button
                type="button"
                className={`btn btn-sm flex-1 ${
                  formulario.esConfigurable ? "btn-primary" : "btn-outline"
                }`}
                onClick={() =>
                  setFormulario((prev) => ({ ...prev, esConfigurable: true }))
                }
              >
                Configurable (grupos de opciones)
              </button>
            </div>
          </div>

          {/* Sección Cerrada */}
          {!formulario.esConfigurable && (
            <div className="space-y-3 rounded-lg bg-base-200 p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">Componentes incluidos</h3>
                <button
                  type="button"
                  className="btn btn-outline btn-xs"
                  onClick={agregarComponente}
                >
                  + Agregar producto
                </button>
              </div>

              {formulario.componentes.map((componente, indice) => (
                <div
                  key={indice}
                  className="flex flex-col gap-2 sm:flex-row sm:items-center"
                >
                  <select
                    className="select select-bordered select-sm flex-1 bg-base-100"
                    value={String(componente.productoId)}
                    onChange={(e) =>
                      actualizarComponente(indice, "productoId", e.target.value)
                    }
                  >
                    <option value="">Seleccioná un producto</option>
                    {productos.map((producto) => (
                      <option
                        key={producto.id}
                        value={String(producto.id)}
                      >
                        {producto.nombre}
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    min="1"
                    className="input input-bordered input-sm w-24 bg-base-100"
                    value={componente.cantidad}
                    onChange={(e) =>
                      actualizarComponente(indice, "cantidad", e.target.value)
                    }
                  />

                  <button
                    type="button"
                    className="btn btn-ghost btn-sm text-error"
                    onClick={() => eliminarComponente(indice)}
                    disabled={formulario.componentes.length === 1}
                    title="Quitar componente"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Sección Configurable */}
          {formulario.esConfigurable && (
            <div className="space-y-4 rounded-lg bg-base-200 p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">Grupos de opciones</h3>
                <button
                  type="button"
                  className="btn btn-outline btn-xs"
                  onClick={agregarGrupo}
                >
                  + Agregar grupo
                </button>
              </div>

              {formulario.grupos.map((grupo, indiceGrupo) => (
                <div
                  key={grupo.id}
                  className="space-y-3 rounded-lg border border-base-300 bg-base-100 p-3"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      className="input input-bordered input-sm flex-1"
                      placeholder="Nombre del grupo (ej: Bebida, Acompañamiento)"
                      value={grupo.nombre}
                      onChange={(e) =>
                        actualizarNombreGrupo(indiceGrupo, e.target.value)
                      }
                    />
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm text-error"
                      onClick={() => eliminarGrupo(indiceGrupo)}
                      disabled={formulario.grupos.length === 1}
                      title="Eliminar grupo"
                    >
                      Eliminar grupo
                    </button>
                  </div>

                  <div className="space-y-2 pl-2">
                    {grupo.opciones.map((opcion, indiceOpcion) => (
                      <div
                        key={indiceOpcion}
                        className="flex items-center gap-2"
                      >
                        <select
                          className="select select-bordered select-sm flex-1"
                          value={String(opcion.productoId)}
                          onChange={(e) =>
                            actualizarOpcionGrupo(
                              indiceGrupo,
                              indiceOpcion,
                              e.target.value,
                            )
                          }
                        >
                          <option value="">Seleccioná una opción</option>
                          {productos.map((producto) => (
                            <option
                              key={producto.id}
                              value={String(producto.id)}
                            >
                              {producto.nombre}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          className="btn btn-ghost btn-xs text-error"
                          onClick={() =>
                            eliminarOpcionGrupo(indiceGrupo, indiceOpcion)
                          }
                          disabled={grupo.opciones.length === 1}
                          title="Quitar opción"
                        >
                          ✕
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      className="btn btn-ghost btn-xs"
                      onClick={() => agregarOpcionGrupo(indiceGrupo)}
                    >
                      + Agregar opción al grupo
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {error && (
            <div className="alert alert-error text-sm">
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col-reverse justify-end gap-2 border-t border-base-300 pt-4 sm:flex-row">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onCancelar}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary"
            >
              {esEdicion ? "Guardar cambios" : "Crear promoción"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PromocionForm;
