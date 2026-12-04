import { useEffect, useState } from "react";
import { Link } from "react-router";
import { FiShoppingBag } from "react-icons/fi";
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

const ESTADOS: Record<EstadoOrden, { texto: string; clase: string }> = {
  aprobado: { texto: "Aprobado", clase: "bg-exito text-blanco" },
  pendiente: { texto: "Pendiente", clase: "bg-alerta text-negro" },
  rechazado: { texto: "Rechazado", clase: "bg-coral text-blanco" },
  cancelado: { texto: "Cancelado", clase: "bg-gris text-negro" },
};

const numeroOrden = (id: string) => `#${id.slice(-8).toUpperCase()}`;

const MisCompras = () => {
  const { isAuthenticated } = useAuth();

  const [ordenes, setOrdenes] = useState<OrdenBackend[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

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
      setCargando(false);
    };

    void cargar();

    return () => {
      activo = false;
    };
  }, [isAuthenticated]);

  return (
    <main className="min-h-screen bg-hueso px-4 py-10 text-negro sm:px-8">
      <div className="mx-auto w-full max-w-3xl">
        <h1 className="font-titulo text-5xl uppercase leading-none sm:text-6xl">
          Mis compras
        </h1>

        {!isAuthenticated && (
          <p className="mt-4 text-sm text-gris">
            Iniciá sesión para ver tus compras.
          </p>
        )}

        {cargando && (
          <p className="mt-4 text-sm text-gris" role="status">
            Cargando tus compras...
          </p>
        )}

        {error && (
          <p role="alert" className="mt-4 text-sm font-semibold text-coral">
            {error}
          </p>
        )}

        {isAuthenticated && !cargando && !error && ordenes.length === 0 && (
          <div className="mt-6 rounded-[20px] bg-blanco px-6 py-12 text-center">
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

        {ordenes.length > 0 && (
          <ul className="mt-6 flex flex-col gap-4">
            {ordenes.map((orden) => {
              const estado = ESTADOS[orden.estado] ?? ESTADOS.pendiente;
              const cantidad = orden.items.reduce(
                (total, item) => total + item.cantidad,
                0,
              );

              return (
                <li
                  key={orden._id}
                  className="rounded-[20px] bg-blanco px-5 py-5 shadow-[0_15px_40px_rgba(11,11,12,0.06)] sm:px-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-negro/10 pb-4">
                    <div>
                      <p className="font-titulo text-2xl uppercase leading-none">
                        {numeroOrden(orden._id)}
                      </p>
                      <p className="mt-1.5 text-xs text-gris">
                        {fechaCorta(orden.createdAt)} · {cantidad}{" "}
                        {cantidad === 1 ? "producto" : "productos"}
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-[0.62rem] font-extrabold uppercase tracking-wider ${estado.clase}`}
                    >
                      {estado.texto}
                    </span>
                  </div>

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
                            className="size-12 shrink-0 rounded-lg object-contain"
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
                          {precioARS.format(item.precioUnitario * item.cantidad)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-end justify-between gap-3 border-t border-negro/10 pt-4">
                    <div className="text-xs text-gris">
                      Envío:{" "}
                      <span className="font-semibold text-negro">
                        {orden.tipoEnvio === "retiro"
                          ? "Retiro en el local"
                          : "A domicilio"}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="mr-2 text-xs uppercase tracking-wider text-gris">
                        Total
                      </span>
                      <span className="font-titulo text-2xl leading-none">
                        {precioARS.format(orden.montoTotal)}
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </main>
  );
};

export default MisCompras;
