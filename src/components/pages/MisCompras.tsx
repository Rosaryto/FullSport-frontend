import { useEffect, useState } from "react";
import { Link } from "react-router";
import { FiChevronLeft, FiChevronRight, FiShoppingBag } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import { listarOrdenes } from "../../helpers/queries";
import type { EstadoOrden, OrdenBackend } from "../../interfaces/EstadoCompra";

const precioARS = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

const fechaCorta = (valor?: string) => {
  if (!valor) return "—";

  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return "—";

  return fecha.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const ESTADOS: Record<
  EstadoOrden,
  { texto: string; detalle: string; clase: string }
> = {
  aprobado: {
    texto: "Aprobado",
    detalle: "Pago aprobado",
    clase: "bg-exito text-blanco",
  },
  pendiente: {
    texto: "Pendiente",
    detalle: "Esperando el pago",
    clase: "bg-alerta text-negro",
  },
  rechazado: {
    texto: "Rechazado",
    detalle: "No se pudo completar el pago",
    clase: "bg-coral text-blanco",
  },
  cancelado: {
    texto: "Cancelado",
    detalle: "Compra cancelada",
    clase: "bg-gris text-negro",
  },
};

const numeroOrden = (id: string) => `#FS-${id.slice(-6).toUpperCase()}`;

const COLUMNAS = "md:grid-cols-[1.1fr_1fr_1fr_1fr_1.6fr_auto]";

const ORDENES_POR_PAGINA = 5;

// Páginas a mostrar en la numeración: hasta 7 seguidas; con más,
// primera, última y las contiguas a la actual separadas por "…".
const paginasVisibles = (total: number, actual: number): (number | "…")[] => {
  if (total <= 7) {
    return Array.from({ length: total }, (_, indice) => indice + 1);
  }
  const conjunto = new Set(
    [1, total, actual - 1, actual, actual + 1].filter(
      (numero) => numero >= 1 && numero <= total,
    ),
  );
  const ordenadas = [...conjunto].sort((a, b) => a - b);
  const resultado: (number | "…")[] = [];
  let anterior = 0;
  for (const numero of ordenadas) {
    if (numero - anterior > 1) resultado.push("…");
    resultado.push(numero);
    anterior = numero;
  }
  return resultado;
};

const MisCompras = () => {
  const { isAuthenticated } = useAuth();

  const [ordenes, setOrdenes] = useState<OrdenBackend[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [abierta, setAbierta] = useState<string | null>(null);
  const [pagina, setPagina] = useState(1);

  useEffect(() => {
    if (!isAuthenticated) {
      setOrdenes([]);
      setError("");
      setCargando(false);
      return;
    }

    let activo = true;
    setCargando(true);
    setError("");

    const cargar = async () => {
      const respuesta = await listarOrdenes();
      if (!activo) return;

      if (!respuesta) {
        setError("No pudimos conectar con el servidor.");
        setCargando(false);
        return;
      }

      if (respuesta.status === 401) {
        setError("Iniciá sesión para ver tus compras.");
        setCargando(false);
        return;
      }

      if (!respuesta.ok) {
        setError("No pudimos cargar tus compras.");
        setCargando(false);
        return;
      }

      const datos = await respuesta.json().catch(() => null);
      if (!activo) return;

      setOrdenes(Array.isArray(datos?.ordenes) ? datos.ordenes : []);
      setPagina(1);
      setCargando(false);
    };

    void cargar();

    return () => {
      activo = false;
    };
  }, [isAuthenticated]);

  const mensaje = !isAuthenticated
    ? "Iniciá sesión para ver tus compras."
    : cargando
      ? "Cargando tus compras..."
      : "";

  const totalPaginas = Math.max(
    1,
    Math.ceil(ordenes.length / ORDENES_POR_PAGINA),
  );
  const paginaActual = Math.min(pagina, totalPaginas);
  const inicio = (paginaActual - 1) * ORDENES_POR_PAGINA;
  const ordenesPagina = ordenes.slice(inicio, inicio + ORDENES_POR_PAGINA);

  const cambiarPagina = (nueva: number) => {
    setPagina(nueva);
    setAbierta(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="min-h-screen bg-hueso text-negro">
      <section className="bg-negro pb-7.5 pt-5 text-blanco md:pb-10 md:pt-6.5">
        <div className="mx-auto w-full max-w-7xl px-4 md:px-6 lg:px-16">
          <nav aria-label="breadcrumb">
            <ol className="mb-4.5 flex gap-1.5 text-[0.68rem] text-gris">
              <li>
                <Link to="/">Inicio</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-lima" aria-current="page">
                Mis compras
              </li>
            </ol>
          </nav>

          <h1 className="font-titulo text-[clamp(3rem,9vw,4.6rem)] font-normal uppercase leading-[0.95] text-hueso">
            Mis compras
          </h1>
          <p className="mt-3 text-sm text-gris">
            Tus órdenes y el estado de cada pago.
          </p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6 md:py-10 lg:px-16">
        <div className="rounded-[20px] bg-blanco p-5 shadow-[0_15px_40px_rgba(11,11,12,0.06)] md:p-6">
          {ordenes.length > 0 && (
            <div
              className={`hidden gap-3 border-b border-hueso pb-3 text-xs font-semibold uppercase tracking-widest text-gris md:grid ${COLUMNAS}`}
            >
              <span>Orden</span>
              <span>Fecha</span>
              <span>Productos</span>
              <span>Total</span>
              <span>Estado</span>
              <span className="w-28" aria-hidden="true" />
            </div>
          )}

          {mensaje && (
            <p
              className="py-10 text-center text-sm text-gris"
              role={cargando ? "status" : undefined}
            >
              {mensaje}
            </p>
          )}

          {isAuthenticated && !cargando && error && (
            <p
              role="alert"
              className="py-10 text-center text-sm font-semibold text-coral"
            >
              {error}
            </p>
          )}

          {isAuthenticated && !cargando && !error && ordenes.length === 0 && (
            <div className="px-6 py-12 text-center">
              <FiShoppingBag
                className="mx-auto text-4xl text-gris"
                aria-hidden="true"
              />
              <p className="mt-3 font-titulo text-2xl uppercase">
                Todavía no hiciste compras
              </p>
              <Link
                to="/#productos"
                className="mt-5 inline-flex items-center justify-center rounded-full bg-lima px-5.5 py-3.25 text-[0.7rem] font-extrabold uppercase tracking-[0.08em] text-negro transition hover:-translate-y-px hover:brightness-105"
              >
                Ver productos
              </Link>
            </div>
          )}

          {ordenesPagina.map((orden) => {
            const estado = ESTADOS[orden.estado] ?? ESTADOS.pendiente;
            const cantidad = orden.items.reduce(
              (total, item) => total + item.cantidad,
              0,
            );
            const textoCantidad = `${cantidad} ${cantidad === 1 ? "producto" : "productos"}`;
            const expandida = abierta === orden._id;
            const idDetalle = `detalle-${orden._id}`;

            return (
              <div
                key={orden._id}
                className="border-b border-hueso last:border-b-0"
              >
                <div
                  className={`grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 py-4 ${COLUMNAS}`}
                >
                  <p className="font-titulo text-xl uppercase leading-none">
                    {numeroOrden(orden._id)}
                  </p>
                  <p className="col-start-1 text-xs text-gris md:col-start-auto md:text-sm md:text-negro">
                    {fechaCorta(orden.createdAt)}
                    <span className="md:hidden"> · {textoCantidad}</span>
                  </p>
                  <p className="hidden text-sm md:block">{textoCantidad}</p>
                  <p className="col-start-2 row-start-1 text-right font-extrabold md:col-start-auto md:row-start-auto md:text-left">
                    {precioARS.format(orden.montoTotal)}
                  </p>
                  <div className="col-start-1 mt-1 md:col-start-auto md:mt-0">
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-[0.62rem] font-extrabold uppercase tracking-wider ${estado.clase}`}
                    >
                      {estado.texto}
                    </span>
                    <p className="mt-1 text-xs text-gris">{estado.detalle}</p>
                  </div>
                  <div className="col-start-2 row-span-2 row-start-2 flex justify-end self-end md:col-start-auto md:row-span-1 md:row-start-auto md:w-28 md:self-center">
                    <button
                      type="button"
                      onClick={() => setAbierta(expandida ? null : orden._id)}
                      aria-expanded={expandida}
                      aria-controls={idDetalle}
                      className="text-xs font-extrabold uppercase tracking-wider text-negro underline-offset-4 transition hover:underline"
                    >
                      {expandida ? "Ocultar ↑" : "Ver detalle →"}
                    </button>
                  </div>
                </div>

                {expandida && (
                  <div
                    id={idDetalle}
                    className="mb-4 rounded-2xl bg-hueso px-4 py-2 md:px-5"
                  >
                    <ul className="divide-y divide-negro/10">
                      {orden.items.map((item, indice) => (
                        <li
                          key={item._id ?? `${item.nombre}-${indice}`}
                          className="flex items-center gap-3 py-3"
                        >
                          {item.imagen && (
                            <img
                              src={item.imagen}
                              alt=""
                              className="size-12 shrink-0 rounded-lg bg-blanco object-contain"
                            />
                          )}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold">
                              {item.nombre}
                            </span>
                            <span className="text-xs text-gris">
                              {item.cantidad} ×{" "}
                              {precioARS.format(item.precioUnitario)}
                            </span>
                          </span>
                          <span className="shrink-0 text-sm font-extrabold">
                            {precioARS.format(
                              item.precioUnitario * item.cantidad,
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <dl className="flex flex-col gap-1.5 border-t border-negro/10 py-3 text-sm">
                      <div className="flex justify-between gap-3">
                        <dt className="text-gris">Envío</dt>
                        <dd className="font-semibold">
                          {orden.tipoEnvio === "retiro"
                            ? "Retiro en el local"
                            : "A domicilio"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-gris">Subtotal</dt>
                        <dd>{precioARS.format(orden.subtotal)}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-gris">Costo de envío</dt>
                        <dd>
                          {orden.costoEnvio > 0
                            ? precioARS.format(orden.costoEnvio)
                            : "Gratis"}
                        </dd>
                      </div>
                      <div className="mt-1 flex items-baseline justify-between gap-3">
                        <dt className="text-xs uppercase tracking-wider text-gris">
                          Total
                        </dt>
                        <dd className="font-titulo text-2xl leading-none">
                          {precioARS.format(orden.montoTotal)}
                        </dd>
                      </div>
                    </dl>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {totalPaginas > 1 && (
          <div className="mt-6 flex flex-col items-center gap-3">
            <nav
              aria-label="Paginación de compras"
              className="flex flex-wrap items-center justify-center gap-1 sm:gap-2"
            >
              <span aria-live="polite" className="sr-only">
                Página {paginaActual} de {totalPaginas}
              </span>

              <button
                type="button"
                aria-label="Página anterior"
                disabled={paginaActual <= 1}
                onClick={() => cambiarPagina(paginaActual - 1)}
                className="grid size-9 shrink-0 place-items-center rounded-full border border-black/15 bg-white text-negro transition hover:border-negro disabled:cursor-not-allowed disabled:opacity-40 sm:size-11"
              >
                <FiChevronLeft aria-hidden="true" />
              </button>

              {paginasVisibles(totalPaginas, paginaActual).map((item, indice) =>
                item === "…" ? (
                  <span
                    key={`ellipsis-${indice}`}
                    aria-hidden="true"
                    className="select-none px-0.5 text-gris sm:px-1"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    aria-label={`Página ${item}`}
                    aria-current={item === paginaActual ? "page" : undefined}
                    onClick={() => cambiarPagina(item)}
                    className={`size-9 rounded-full border text-xs font-bold transition sm:size-11 sm:text-sm ${
                      item === paginaActual
                        ? "border-lima bg-lima text-negro"
                        : "border-black/15 bg-white text-negro hover:border-negro"
                    }`}
                  >
                    {item}
                  </button>
                ),
              )}

              <button
                type="button"
                aria-label="Página siguiente"
                disabled={paginaActual >= totalPaginas}
                onClick={() => cambiarPagina(paginaActual + 1)}
                className="grid size-9 shrink-0 place-items-center rounded-full border border-black/15 bg-white text-negro transition hover:border-negro disabled:cursor-not-allowed disabled:opacity-40 sm:size-11"
              >
                <FiChevronRight aria-hidden="true" />
              </button>
            </nav>

            <p className="text-xs text-gris">
              Mostrando {inicio + 1}–{inicio + ordenesPagina.length} de{" "}
              {ordenes.length} órdenes
            </p>
          </div>
        )}
      </div>
    </main>
  );
};

export default MisCompras;
