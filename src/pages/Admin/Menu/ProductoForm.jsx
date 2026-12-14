import { useEffect, useState } from "react";
import { categorias } from "../../../data/categorias";

// ==========================================
// VALORES INICIALES
// ==========================================

const formularioInicial = {
  nombre: "",
  categoria: "",
  descripcion: "",
  precio: "",
  temperatura: "",
  caracteristica: "",
  estacion: "Cafetería",
  ordenPreparacion: "",
  permiteLeche: false,
  disponible: true,
  activo: true,
};

// ==========================================
// COMPONENTE
// ==========================================

const ProductoForm = ({ producto, onGuardar, onCerrar }) => {
  const [formulario, setFormulario] = useState(formularioInicial);
  const [error, setError] = useState("");

  const esEdicion = Boolean(producto);

  // Cargar los datos cuando se edita un producto.
  useEffect(() => {
    if (producto) {
      setFormulario({
        nombre: producto.nombre || "",
        categoria: producto.categoria || "",
        descripcion: producto.descripcion || "",
        precio: producto.precio ?? "",
        temperatura: producto.temperatura || "",
        caracteristica: producto.caracteristica || "",
        estacion: producto.estacion || "Cafetería",
        ordenPreparacion: producto.ordenPreparacion ?? "",
        permiteLeche: producto.permiteLeche ?? false,
        disponible: producto.disponible ?? true,
        activo: producto.activo ?? true,
      });
    } else {
      setFormulario({
        ...formularioInicial,
        categoria:
          categorias.find((categoria) => categoria.activa)?.nombre || "",
      });
    }
  }, [producto]);

  // ==========================================
  // MANEJO DE CAMPOS
  // ==========================================

  const manejarCambio = (e) => {
    const { name, value, type, checked } = e.target;

    setFormulario((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setError("");
  };

  // ==========================================
  // GUARDAR PRODUCTO
  // ==========================================

  const manejarEnvio = (e) => {
    e.preventDefault();

    if (
      !formulario.nombre.trim() ||
      !formulario.categoria ||
      !formulario.descripcion.trim() ||
      formulario.precio === "" ||
      formulario.ordenPreparacion === ""
    ) {
      setError("Completá todos los campos obligatorios.");
      return;
    }

    if (Number(formulario.precio) <= 0) {
      setError("El precio debe ser mayor que cero.");
      return;
    }

    if (
      !Number.isInteger(Number(formulario.ordenPreparacion)) ||
      Number(formulario.ordenPreparacion) < 1
    ) {
      setError(
        "El orden de preparación debe ser un número entero mayor que cero.",
      );
      return;
    }

    const productoPreparado = {
      ...formulario,
      nombre: formulario.nombre.trim(),
      descripcion: formulario.descripcion.trim(),
      precio: Number(formulario.precio),
      ordenPreparacion: Number(formulario.ordenPreparacion),
      temperatura: formulario.temperatura || null,
      caracteristica: formulario.caracteristica || null,
    };

    onGuardar(productoPreparado);
  };

  const categoriasActivas = categorias.filter((categoria) => categoria.activa);

  // ==========================================
  // VISTA
  // ==========================================

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3">
      <div className="max-h-[95vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-base-100 shadow-xl">
        {/* ENCABEZADO */}
        <div className="flex items-center justify-between border-b border-base-300 p-5">
          <div>
            <h2 className="text-xl font-bold">
              {esEdicion ? "Editar producto" : "Nuevo producto"}
            </h2>

            <p className="mt-1 text-sm text-base-content/60">
              Completá la información del producto.
            </p>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            className="btn btn-sm btn-circle btn-ghost"
            aria-label="Cerrar formulario"
          >
            ✕
          </button>
        </div>

        {/* FORMULARIO */}
        <form
          onSubmit={manejarEnvio}
          className="space-y-5 p-5"
        >
          {/* INFORMACIÓN GENERAL */}
          <div>
            <h3 className="mb-3 font-semibold">Información general</h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium">
                  Nombre *
                </label>

                <input
                  type="text"
                  name="nombre"
                  value={formulario.nombre}
                  onChange={manejarCambio}
                  placeholder="Ej: Café con leche"
                  className="input input-bordered w-full"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Categoría *
                </label>

                <select
                  name="categoria"
                  value={formulario.categoria}
                  onChange={manejarCambio}
                  className="select select-bordered w-full"
                >
                  <option value="">Seleccionar categoría</option>

                  {categoriasActivas.map((categoria) => (
                    <option
                      key={categoria.id}
                      value={categoria.nombre}
                    >
                      {categoria.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Precio *
                </label>

                <input
                  type="number"
                  name="precio"
                  min="1"
                  step="1"
                  value={formulario.precio}
                  onChange={manejarCambio}
                  placeholder="Ej: 2500"
                  className="input input-bordered w-full"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium">
                  Descripción *
                </label>

                <textarea
                  name="descripcion"
                  value={formulario.descripcion}
                  onChange={manejarCambio}
                  placeholder="Descripción del producto..."
                  rows="2"
                  className="textarea textarea-bordered w-full"
                />
              </div>
            </div>
          </div>

          <div className="divider my-1" />

          {/* CARACTERÍSTICAS */}
          <div>
            <h3 className="mb-3 font-semibold">Características</h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Temperatura
                </label>

                <select
                  name="temperatura"
                  value={formulario.temperatura}
                  onChange={manejarCambio}
                  className="select select-bordered w-full"
                >
                  <option value="">No corresponde</option>
                  <option value="Caliente">Caliente</option>
                  <option value="Frío">Frío</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Característica
                </label>

                <select
                  name="caracteristica"
                  value={formulario.caracteristica}
                  onChange={manejarCambio}
                  className="select select-bordered w-full"
                >
                  <option value="">No corresponde</option>
                  <option value="Dulce">Dulce</option>
                  <option value="Salado">Salado</option>
                </select>
              </div>
            </div>
          </div>

          <div className="divider my-1" />

          {/* PREPARACIÓN */}
          <div>
            <h3 className="mb-3 font-semibold">Preparación</h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Estación *
                </label>

                <select
                  name="estacion"
                  value={formulario.estacion}
                  onChange={manejarCambio}
                  className="select select-bordered w-full"
                >
                  <option value="Cafetería">Cafetería</option>
                  <option value="Pastelería">Pastelería</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Orden de preparación *
                </label>

                <input
                  type="number"
                  name="ordenPreparacion"
                  min="1"
                  step="1"
                  value={formulario.ordenPreparacion}
                  onChange={manejarCambio}
                  placeholder="Ej: 1"
                  className="input input-bordered w-full"
                />
              </div>
            </div>

            <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-lg bg-base-200 p-3">
              <input
                type="checkbox"
                name="permiteLeche"
                checked={formulario.permiteLeche}
                onChange={manejarCambio}
                className="checkbox checkbox-primary"
              />

              <div>
                <span className="font-medium">
                  Permite elegir tipo de leche
                </span>
                <p className="text-xs text-base-content/60">
                  Por ejemplo: leche entera o descremada.
                </p>
              </div>
            </label>
          </div>

          {/* ESTADOS: SOLO EN EDICIÓN */}
          {esEdicion && (
            <>
              <div className="divider my-1" />

              <div>
                <h3 className="mb-3 font-semibold">Estado del producto</h3>

                <div className="space-y-3">
                  <label className="flex cursor-pointer items-center justify-between rounded-lg bg-base-200 p-3">
                    <div>
                      <span className="font-medium">Producto activo</span>
                      <p className="text-xs text-base-content/60">
                        Permite mantener el producto en el catálogo.
                      </p>
                    </div>

                    <input
                      type="checkbox"
                      name="activo"
                      checked={formulario.activo}
                      onChange={manejarCambio}
                      className="toggle toggle-success"
                    />
                  </label>

                  <label className="flex cursor-pointer items-center justify-between rounded-lg bg-base-200 p-3">
                    <div>
                      <span className="font-medium">Disponible</span>
                      <p className="text-xs text-base-content/60">
                        Permite ofrecerlo temporalmente en el menú.
                      </p>
                    </div>

                    <input
                      type="checkbox"
                      name="disponible"
                      checked={formulario.disponible}
                      onChange={manejarCambio}
                      className="toggle toggle-primary"
                    />
                  </label>
                </div>
              </div>
            </>
          )}

          {/* ERROR */}
          {error && (
            <div className="alert alert-error text-sm">
              <span>{error}</span>
            </div>
          )}

          {/* ACCIONES */}
          <div className="flex flex-col-reverse gap-2 border-t border-base-300 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCerrar}
              className="btn btn-ghost"
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="btn btn-primary"
            >
              {esEdicion ? "Guardar cambios" : "Crear producto"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductoForm;
