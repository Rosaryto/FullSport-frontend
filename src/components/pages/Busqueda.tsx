import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { FiChevronLeft, FiChevronRight, FiSearch } from "react-icons/fi";
import {
  listarBusquedasPopulares,
  listarCategorias,
  listarProductos,
} from "../../helpers/queries";
import TarjetaProducto from "../products/TarjetaProducto";
import type { Producto } from "../../interfaces/Producto";
import type { Categoria } from "../../interfaces/Categoria";

type EstadoBusqueda =
  | "preparando"
  | "cargando"
  | "resultados"
  | "sin-resultados"
  | "error";

// El backend devuelve la categoría poblada como objeto { _id, nombre }
// (o como string); la normalizamos a texto para mostrarla.
type ProductoBackend = Omit<Producto, "categoria"> & {
  categoria?: string | { _id: string; nombre: string } | null;
};

interface RespuestaCruda {
  productos: ProductoBackend[];
  total: number;
  totalPaginas: number;
}

// Forma ya normalizada que guardamos en estado (categoría como texto).
interface RespuestaBusqueda {
  productos: Producto[];
  total: number;
  totalPaginas: number;
}

const LIMITE_RESULTADOS = 12;

const normalizarProducto = (dato: ProductoBackend): Producto => ({
  ...dato,
  categoria:
    typeof dato.categoria === "string"
      ? dato.categoria
      : (dato.categoria?.nombre ?? ""),
});

const opcionesOrden = [
  { valor: "relevancia", etiqueta: "Más relevantes" },
  { valor: "precio_asc", etiqueta: "Menor precio" },
  { valor: "precio_desc", etiqueta: "Mayor precio" },
  { valor: "nombre_asc", etiqueta: "Nombre: A-Z" },
  { valor: "nombre_desc", etiqueta: "Nombre: Z-A" },
];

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

const Busqueda = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Parámetros de la URL: la búsqueda y el filtro de categoría.
  const termino = searchParams.get("termino") || "";
  const categoria = searchParams.get("categoria") || "";

  const [categoriaResuelta, setCategoriaResuelta] = useState<{
    id: string;
    nombre: string;
  } | null>(null);
  const nombreCategoria =
    categoriaResuelta?.id === categoria ? categoriaResuelta.nombre : "";

  const [pagina, setPagina] = useState(1);
  const [intento, setIntento] = useState(0);
  // Resultado de la última petición completa (null = error). La clave
  // identifica a qué combinación de parámetros pertenece.
  const [resultado, setResultado] = useState<{
    clave: string;
    datos: RespuestaBusqueda | null;
  }>();

  // Estados del selector de ordenamiento.
  const [ordenamiento, setOrdenamiento] = useState("relevancia");

  const [popularesBackend, setPopularesBackend] = useState<string[]>([]);

  const busquedasPopulares =
    popularesBackend.length >= 4
      ? popularesBackend.slice(0, 4)
      : ["Mancuernas", "Calzas", "Remeras", "Bandas elásticas"];

  // Ajuste durante el render (mismo patrón que App.tsx): una búsqueda
  // nueva (término, categoría u orden) siempre vuelve a la página 1.
  const claveBusqueda = `${termino}|${categoria}|${ordenamiento}`;
  const [clavePrevia, setClavePrevia] = useState(claveBusqueda);
  if (clavePrevia !== claveBusqueda) {
    setClavePrevia(claveBusqueda);
    setPagina(1);
  }

  const clave = `${pagina}|${termino}|${categoria}|${ordenamiento}|${intento}`;
  // Sin resultado que coincida con la clave actual: hay una petición en curso.
  const pendiente = resultado?.clave !== clave;
  const datos = resultado?.clave === clave ? resultado.datos : undefined;

  // Estado derivado (sin setState dentro del efecto):
  // - preparando: primera carga de la página.
  // - cargando: nueva búsqueda, página o reintento en curso.
  const estadoBusqueda: EstadoBusqueda = pendiente
    ? resultado === undefined
      ? "preparando"
      : "cargando"
    : datos == null
      ? "error"
      : datos.productos.length === 0
        ? "sin-resultados"
        : "resultados";

  // Pide la página al backend. Si cambian los parámetros, se aborta la
  // petición anterior para no mostrar resultados viejos.
  useEffect(() => {
    const solicitud = new AbortController();

    listarProductos(
      pagina,
      LIMITE_RESULTADOS,
      termino,
      categoria,
      solicitud.signal,
      ordenamiento,
    )
      .then(async (respuesta) => {
        if (solicitud.signal.aborted) return;
        if (!respuesta) throw new Error("Sin respuesta del servidor");
        if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}`);
        const payload: RespuestaCruda = await respuesta.json();
        if (
          !Array.isArray(payload.productos) ||
          typeof payload.total !== "number" ||
          typeof payload.totalPaginas !== "number"
        ) {
          throw new Error("La respuesta no tiene el formato esperado");
        }
        if (solicitud.signal.aborted) return;
        // Si la página pedida quedó fuera del rango, reajusta a la última.
        const ultimaPagina = Math.max(1, payload.totalPaginas);
        if (pagina > ultimaPagina) {
          setPagina(ultimaPagina);
          return;
        }
        setResultado({
          clave,
          datos: {
            productos: payload.productos.map(normalizarProducto),
            total: payload.total,
            totalPaginas: ultimaPagina,
          },
        });
      })
      .catch((error) => {
        if (solicitud.signal.aborted) return;
        console.error(error);
        setResultado({ clave, datos: null });
      });

    return () => solicitud.abort();
  }, [clave, pagina, termino, categoria, ordenamiento, intento]);

  useEffect(() => {
    if (!categoria) return;
    let activo = true;

    listarCategorias().then(async (respuesta) => {
      if (!respuesta?.ok) return;
      const datos = await respuesta.json().catch(() => null);
      if (!activo || !Array.isArray(datos)) return;
      const encontrada = (datos as Categoria[]).find(
        (elemento) => elemento._id === categoria,
      );
      if (encontrada) {
        setCategoriaResuelta({ id: categoria, nombre: encontrada.nombre });
      }
    });

    return () => {
      activo = false;
    };
  }, [categoria]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [termino, categoria]);

  useEffect(() => {
    let activo = true;

    listarBusquedasPopulares(4).then(async (respuesta) => {
      if (!respuesta?.ok) return;
      const datos = (await respuesta.json().catch(() => null)) as {
        terminos?: { texto?: string }[];
      } | null;
      if (!activo || !Array.isArray(datos?.terminos)) return;
      const terminos = datos.terminos
        .map((item) => (typeof item.texto === "string" ? item.texto.trim() : ""))
        .filter((texto) => texto.length > 0)
        .slice(0, 4);
      if (terminos.length >= 4) setPopularesBackend(terminos);
    });

    return () => {
      activo = false;
    };
  }, []);

  // Búsquedas populares.
  const buscarPopular = (busqueda: string) => {
    navigate(`/busqueda?termino=${encodeURIComponent(busqueda)}`);
  };

  const buscar = (evento: React.FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    const formulario = new FormData(evento.currentTarget);
    const valor = String(formulario.get("termino") ?? "").trim();
    if (!valor) return;
    buscarPopular(valor);
  };

  // Reintento real: incrementa el contador y el efecto vuelve a pedir la página.
  const reintentarBusqueda = () => {
    setIntento((valor) => valor + 1);
  };

  const cambiarPagina = (nuevaPagina: number) => {
    setPagina(nuevaPagina);
    document
      .getElementById("resultados")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="min-h-screen bg-hueso text-negro">
      {/* HERO DE BÚSQUEDA */}
      <section className="relative overflow-hidden bg-negro px-5 pb-12 pt-10 text-white sm:px-8 lg:px-12 lg:pb-16 lg:pt-14">
        {/* Elementos gráficos decorativos */}
        <div className="pointer-events-none absolute -right-20 top-0 h-64 w-64 rounded-full border-35 border-lima/4" />

        <div className="pointer-events-none absolute -right-8 top-24 h-40 w-40 rounded-full border border-lima/10" />

        <div className="absolute left-0 top-32 h-3 w-16 -translate-x-8 -rotate-45 bg-lima" />

        <div className="relative z-10 mx-auto max-w-7xl">
          {/* IDENTIDAD */}
          <div className="mb-5 flex flex-wrap items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.25em] text-lima sm:text-xs">
            <span>FULL SPORT</span>
            <span className="text-lima">—</span>
            <span>ENCONTRÁ LO QUE BUSCÁS</span>
          </div>

          {/* TÍTULO DINÁMICO */}
          <div className="max-w-4xl">
            <h1 className="font-titulo text-5xl uppercase leading-[0.95] tracking-tight sm:text-6xl lg:text-6xl">
              RESULTADOS PARA{" "}
              <span className="relative inline-block text-lima">
                "{termino || nombreCategoria || "..."}"
              </span>
            </h1>
          </div>
          {/* BUSCADOR */}
          <form
            onSubmit={buscar}
            className="mt-6 mb-7 flex w-full max-w-2xl items-center gap-5 rounded-full border border-lima/40 bg-white/5 px-4 py-3 transition-colors focus-within:border-lima"
          >
            <FiSearch className="shrink-0 text-lima" aria-hidden="true" />

            <input
              type="search"
              name="termino"
              key={termino}
              defaultValue={termino}
              placeholder="Buscá lo que necesitás"
              aria-label="Buscar productos"
              className="w-full bg-transparent text-sm text-white placeholder:text-gris focus:outline-none"
            />

            <button
              type="submit"
              className="shrink-0 rounded-full bg-lima px-5 py-2 text-[10px] font-extrabold uppercase text-negro transition-all duration-300 hover:bg-white"
            >
              Buscar
            </button>
          </form>
          {/* BÚSQUEDAS POPULARES */}
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-gris">
              Búsquedas populares:
            </span>

            {busquedasPopulares.map((busqueda) => (
              <button
                key={busqueda}
                type="button"
                onClick={() => buscarPopular(busqueda)}
                className="rounded-full border border-white/20 bg-negro px-4 py-2 text-[10px] font-bold text-white transition-all duration-300 ease-out hover:-translate-y-1 hover:border-lima hover:bg-lima hover:text-negro hover:shadow-[0_5px_20px_rgba(212,255,58,0.25)]"
              >
                {busqueda.charAt(0).toUpperCase() + busqueda.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        {/* LÍNEA INFERIOR DECORATIVA */}
        <div className="absolute bottom-0 left-0 h-1 w-full bg-linear-to-r from-lima via-lima to-coral" />
      </section>

      {/* ZONA DE RESULTADOS */}
      <section
        id="resultados"
        className="mx-auto min-h-162.5 max-w-7xl scroll-mt-24 px-5 py-10 sm:px-8 lg:px-12 lg:py-14"
      >
        {/* ENCABEZADO: OCULTO CUANDO NO HAY RESULTADOS */}
        {estadoBusqueda !== "sin-resultados" && (
          <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-coral" />

                <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-gris">
                  RESULTADOS DE BÚSQUEDA
                  {estadoBusqueda === "resultados" && ` (${datos?.total ?? 0})`}
                </span>
              </div>

              <h2 className="font-titulo text-3xl uppercase leading-none sm:text-4xl">
                EXPLORÁ NUESTROS <span className="text-gris">PRODUCTOS</span>
              </h2>
            </div>

            {/* SELECTOR DE ORDENAMIENTO */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label
                htmlFor="ordenamiento"
                className="whitespace-nowrap text-xs font-semibold"
              >
                Ordenar por:
              </label>

              <div className="relative w-full sm:w-auto">
                <select
                  id="ordenamiento"
                  value={ordenamiento}
                  onChange={(evento) => setOrdenamiento(evento.target.value)}
                  className="w-full min-w-43.75 appearance-none rounded-full border border-black/10 bg-white px-4 py-2.5 pr-9 text-xs font-bold text-negro focus:border-lima focus:outline-none sm:w-auto"
                >
                  {opcionesOrden.map((opcion) => (
                    <option key={opcion.valor} value={opcion.valor}>
                      {opcion.etiqueta}
                    </option>
                  ))}
                </select>

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-negro"
                >
                  ▾
                </span>
              </div>
            </div>
          </div>
        )}

        {/* CONTENIDO PRINCIPAL */}
        <div className="min-w-0">
          {/* RESULTADOS */}

          {/* ESTADO: PREPARANDO */}
          {estadoBusqueda === "preparando" && (
            <div className="relative flex min-h-87.5 flex-col items-center justify-center overflow-hidden rounded-2xl border border-black/5 bg-white px-6 py-12 text-center shadow-sm sm:min-h-105">
              <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-lima/10" />

              <div className="absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-coral/5" />

              <div className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-lima/25">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-lima text-3xl">
                  🔎
                </div>
              </div>

              <span className="mb-3 rounded-full bg-negro px-4 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.2em] text-lima">
                FULL SPORT · BUSCÁ TU EQUIPO
              </span>

              <h3 className="font-titulo text-2xl uppercase sm:text-3xl">
                ESTAMOS PREPARANDO TUS RESULTADOS
              </h3>

              <p className="mt-3 max-w-md text-xs leading-relaxed text-gris sm:text-sm">
                Próximamente encontrarás aquí los productos relacionados con tu
                búsqueda.
              </p>

              <div className="mt-7 flex items-center gap-1.5">
                <span className="h-1.5 w-8 rounded-full bg-lima" />
                <span className="h-1.5 w-4 rounded-full bg-black/10" />
                <span className="h-1.5 w-4 rounded-full bg-black/10" />
              </div>
            </div>
          )}

          {/* ESTADO: CARGANDO */}
          {estadoBusqueda === "cargando" && (
            <div className="flex min-h-87.5 flex-col items-center justify-center rounded-2xl bg-white p-8 text-center">
              <div className="mb-5 h-12 w-12 animate-spin rounded-full border-4 border-lima border-t-negro" />

              <h3 className="font-titulo text-2xl uppercase">
                BUSCANDO PRODUCTOS
              </h3>

              <p className="mt-2 text-sm text-gris">
                Estamos buscando lo que necesitás...
              </p>
            </div>
          )}
{/* ESTADO: SIN RESULTADOS */}
{estadoBusqueda === "sin-resultados" && (
  <div className="mt-8 flex min-h-47.5 flex-col justify-between gap-6 rounded-3xl border border-dashed border-negro/20 bg-transparent px-6 py-8 sm:px-10 lg:flex-row lg:items-center lg:px-12">

    {/* INFORMACIÓN DEL RESULTADO */}
    <div className="min-w-0 flex-1">

      {/* CONTADOR CON PUNTO CORAL */}
      <div className="mb-2 inline-flex items-center gap-2">
        <span className="block h-2 w-2 shrink-0 rounded-full bg-coral" />

        <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-gris">
          RESULTADOS DE BÚSQUEDA (0)
        </span>
      </div>

      {/* TÍTULO */}
      <h3 className="font-titulo text-3xl uppercase leading-tight sm:text-4xl lg:text-5xl">
        NO ENCONTRAMOS "{termino || nombreCategoria || "..."}"
      </h3>

      {/* DESCRIPCIÓN */}
      <p className="mt-1 text-sm text-gris sm:text-base">
        Probá con otra palabra o mirá los destacados.
      </p>

    </div>

    {/* BOTÓN */}
    <button
      type="button"
      onClick={() => {
        window.scrollTo(0, 0);
        navigate("/destacados");
      }}
      className="w-fit shrink-0 rounded-full bg-negro px-8 py-4 text-xs font-extrabold uppercase text-lima transition hover:scale-105 hover:bg-lima hover:text-negro"
    >
      VER DESTACADOS
    </button>

  </div>
)}
         
          {/* ESTADO: ERROR */}
          {estadoBusqueda === "error" && (
            <div className="flex min-h-87.5 flex-col items-center justify-center rounded-2xl bg-white p-8 text-center">
              <span className="mb-5 text-5xl">⚠️</span>

              <h3 className="font-titulo text-3xl uppercase">ALGO SALIÓ MAL</h3>

              <p className="mt-3 text-sm text-gris">
                No pudimos cargar los productos. Intentá nuevamente.
              </p>

              <button
                type="button"
                onClick={reintentarBusqueda}
                className="mt-6 rounded-full bg-coral px-7 py-3 text-xs font-extrabold uppercase text-white transition hover:bg-negro"
              >
                REINTENTAR
              </button>
            </div>
          )}

          {/* ESTADO: RESULTADOS */}
          {estadoBusqueda === "resultados" && datos && (
            <div>
              {datos.totalPaginas > 1 && (
                <p className="mb-5 text-sm text-gris">
                  Mostrando {datos.productos.length} de {datos.total}{" "}
                  {datos.total === 1 ? "producto" : "productos"}
                </p>
              )}

              <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
                {datos.productos.map((producto) => (
                  <TarjetaProducto key={producto._id} producto={producto} />
                ))}
              </ul>

              {/* PAGINACIÓN */}
              {datos.totalPaginas > 1 && (
                <nav
                  aria-label="Paginación de resultados"
                  className="mt-8 flex flex-wrap items-center justify-center gap-1 sm:gap-2"
                >
                  <span aria-live="polite" className="sr-only">
                    Página {pagina} de {datos.totalPaginas}
                  </span>

                  <button
                    type="button"
                    aria-label="Página anterior"
                    disabled={pagina <= 1}
                    onClick={() => cambiarPagina(pagina - 1)}
                    className="grid size-9 shrink-0 place-items-center rounded-full border border-black/15 bg-white text-negro transition hover:border-negro disabled:cursor-not-allowed disabled:opacity-40 sm:size-11"
                  >
                    <FiChevronLeft aria-hidden="true" />
                  </button>

                  {paginasVisibles(datos.totalPaginas, pagina).map((item, indice) =>
                    item === "…" ? (
                      <span
                        key={`ellipsis-${indice}`}
                        aria-hidden="true"
                        className="px-0.5 text-gris select-none sm:px-1"
                      >
                        …
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        aria-label={`Página ${item}`}
                        aria-current={item === pagina ? "page" : undefined}
                        onClick={() => cambiarPagina(item)}
                        className={`size-9 rounded-full border text-xs font-bold transition sm:size-11 sm:text-sm ${
                          item === pagina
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
                    disabled={pagina >= datos.totalPaginas}
                    onClick={() => cambiarPagina(pagina + 1)}
                    className="grid size-9 shrink-0 place-items-center rounded-full border border-black/15 bg-white text-negro transition hover:border-negro disabled:cursor-not-allowed disabled:opacity-40 sm:size-11"
                  >
                    <FiChevronRight aria-hidden="true" />
                  </button>
                </nav>
              )}
            </div>
          )}
        </div>

        {/* BANNER INFERIOR */}
        <div className="relative mt-12 overflow-hidden rounded-2xl bg-negro px-6 py-8 text-white sm:px-10 sm:py-10">
          <div className="absolute -right-8 -top-16 h-48 w-48 rounded-full border-25 border-lima/10" />

          <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-lima">
                FULL SPORT
              </span>

              <h3 className="mt-2 font-titulo text-3xl uppercase sm:text-4xl">
                SUPERÁ TUS LÍMITES.
                <span className="block text-lima">EQUIPÁ TU POTENCIAL.</span>
              </h3>
            </div>

            <button
              type="button"
              onClick={() => {
                window.scrollTo(0, 0);
                navigate("/");
              }}
              className="w-fit rounded-full bg-lima px-7 py-4 text-xs font-extrabold uppercase text-negro transition duration-300 hover:scale-105 hover:bg-white"
            >
              EXPLORAR TIENDA →
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Busqueda;
