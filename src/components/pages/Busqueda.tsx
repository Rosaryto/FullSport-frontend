import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";

type EstadoBusqueda =
  | "preparando"
  | "cargando"
  | "resultados"
  | "sin-resultados"
  | "error";

const Busqueda = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const termino = searchParams.get("termino") || "";

  // Estado temporal hasta conectar el backend.
  const [estadoBusqueda, setEstadoBusqueda] =
    useState<EstadoBusqueda>("preparando");

  // Estados del selector de ordenamiento.
  const [ordenamiento, setOrdenamiento] = useState("Más relevantes");
  const [ordenAbierto, setOrdenAbierto] = useState(false);

  const opcionesOrden = [
    "Más relevantes",
    "Menor precio",
    "Mayor precio",
    "Nombre",
  ];

  const busquedasPopulares = [
    "Mancuernas",
    "Calzas",
    "Remeras",
    "Bandas elásticas",
  ];

  // Búsquedas populares.
  const buscarPopular = (busqueda: string) => {
    navigate(`/busqueda?termino=${encodeURIComponent(busqueda)}`);
  };

  // Reintento visual temporal.
  const reintentarBusqueda = () => {
    setEstadoBusqueda("cargando");

    window.setTimeout(() => {
      setEstadoBusqueda("preparando");
    }, 1000);
  };

  return (
    <main className="min-h-screen bg-hueso text-negro">

      {/* HERO DE BÚSQUEDA */}
      <section className="relative overflow-hidden bg-negro px-5 pb-12 pt-10 text-white sm:px-8 lg:px-12 lg:pb-16 lg:pt-14">

        {/* Elementos gráficos decorativos */}
        <div className="pointer-events-none absolute -right-20 top-0 h-64 w-64 rounded-full border-[35px] border-lima/4" />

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
              RESULTADOS
              PARA{" "}
              <span className="relative inline-block text-lima">
                "{termino || "..."}"
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-gris sm:text-base">
              Encontrá el equipamiento ideal para superar tus límites.
            </p>
          </div>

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
                {busqueda}
              </button>
            ))}
          </div>
        </div>

        {/* LÍNEA INFERIOR DECORATIVA */}
        <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-lima via-lima to-coral" />
      </section>

      {/* ZONA DE RESULTADOS */}
      <section className="mx-auto min-h-[650px] max-w-7xl px-5 py-10 sm:px-8 lg:px-12 lg:py-14">

        {/* ENCABEZADO */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-coral" />

              <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-gris">
                Resultados de búsqueda
              </span>
            </div>

            <h2 className="font-titulo text-3xl uppercase leading-none sm:text-4xl">
              EXPLORÁ NUESTROS{" "}
              <span className="text-[#77777B]">PRODUCTOS</span>
            </h2>
          </div>

          {/* SELECTOR PERSONALIZADO */}
          <div className="flex items-center gap-3">
            <span className="whitespace-nowrap text-xs font-semibold">
              Ordenar por:
            </span>

            <div className="relative">

              <button
                type="button"
                onClick={() => setOrdenAbierto(!ordenAbierto)}
                aria-expanded={ordenAbierto}
                aria-haspopup="true"
                className={`flex min-w-[175px] items-center justify-between gap-4 rounded-full border px-4 py-2.5 text-xs font-bold transition-all duration-300 ${
                  ordenAbierto
                    ? "border-lima bg-negro text-lima"
                    : "border-black/10 bg-white text-negro hover:border-lima hover:shadow-[0_3px_15px_rgba(212,255,58,0.20)]"
                }`}
              >
                {ordenamiento}

                <span
                  className={`text-sm transition-transform duration-300 ${
                    ordenAbierto ? "rotate-180 text-lima" : ""
                  }`}
                >
                  ▾
                </span>
              </button>

              {/* OPCIONES */}
              {ordenAbierto && (
                <div
                  role="menu"
                  className="absolute right-0 top-full z-50 mt-2 w-full overflow-hidden rounded-xl border border-black/10 bg-white p-1 shadow-xl"
                >
                  {opcionesOrden.map((opcion) => (
                    <button
                      key={opcion}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setOrdenamiento(opcion);
                        setOrdenAbierto(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-xs font-bold transition-all duration-200 ${
                        ordenamiento === opcion
                          ? "bg-negro text-lima"
                          : "text-negro hover:bg-lima hover:text-negro"
                      }`}
                    >
                      {opcion}

                      {ordenamiento === opcion && (
                        <span className="text-lima">✓</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* CONTENIDO PRINCIPAL */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[245px_1fr]">

          {/* FILTROS */}
          <aside className="h-fit overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm">

            <div className="flex items-center justify-between bg-negro px-5 py-4">
              <h3 className="font-titulo text-lg uppercase text-white">
                FILTRAR RESULTADOS
              </h3>

              <span className="text-xl text-lima">≡</span>
            </div>

            <div className="space-y-5 p-5">

              <div>
                <h4 className="mb-2 text-xs font-extrabold uppercase tracking-wide">
                  Categorías
                </h4>

                <p className="text-xs text-gris">
                  Próximamente disponibles.
                </p>
              </div>

              <div className="h-px bg-black/5" />

              <div>
                <h4 className="mb-2 text-xs font-extrabold uppercase tracking-wide">
                  Marcas
                </h4>

                <p className="text-xs text-gris">
                  Próximamente disponibles.
                </p>
              </div>

              <div className="h-px bg-black/5" />

              <div>
                <h4 className="mb-2 text-xs font-extrabold uppercase tracking-wide">
                  Disponibilidad
                </h4>

                <p className="text-xs text-gris">
                  Próximamente disponibles.
                </p>
              </div>
            </div>

            <div className="h-1 w-full bg-lima" />
          </aside>

          {/* RESULTADOS */}
          <div className="min-w-0">

            {/* ESTADO: PREPARANDO */}
            {estadoBusqueda === "preparando" && (
              <div className="relative flex min-h-[350px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-black/5 bg-white px-6 py-12 text-center shadow-sm sm:min-h-[420px]">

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
                  Próximamente encontrarás aquí los productos relacionados
                  con tu búsqueda.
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
              <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl bg-white p-8 text-center">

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
              <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl bg-white p-8 text-center">

                <span className="mb-5 text-5xl">😕</span>

                <h3 className="font-titulo text-3xl uppercase">
                  NO ENCONTRAMOS LO QUE BUSCABAS
                </h3>

                <p className="mt-3 max-w-md text-sm text-gris">
                  Probá con otras palabras o explorá nuestras búsquedas
                  populares.
                </p>

                <button
                  type="button"
                  onClick={() => navigate("/")}
                  className="mt-6 rounded-full bg-lima px-7 py-3 text-xs font-extrabold uppercase transition hover:bg-negro hover:text-lima"
                >
                  VOLVER AL INICIO
                </button>
              </div>
            )}

            {/* ESTADO: ERROR */}
            {estadoBusqueda === "error" && (
              <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl bg-white p-8 text-center">

                <span className="mb-5 text-5xl">⚠️</span>

                <h3 className="font-titulo text-3xl uppercase">
                  ALGO SALIÓ MAL
                </h3>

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
            {estadoBusqueda === "resultados" && (
              <div className="rounded-2xl bg-white p-8">
                <p className="text-center text-sm text-gris">
                  Los productos aparecerán aquí cuando conectemos la búsqueda
                  con el backend.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* BANNER INFERIOR */}
        <div className="relative mt-12 overflow-hidden rounded-2xl bg-negro px-6 py-8 text-white sm:px-10 sm:py-10">

          <div className="absolute -right-8 -top-16 h-48 w-48 rounded-full border-[25px] border-lima/10" />

          <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-lima">
                FULL SPORT
              </span>

              <h3 className="mt-2 font-titulo text-3xl uppercase sm:text-4xl">
                SUPERÁ TUS LÍMITES.
                <span className="block text-lima">
                  EQUIPÁ TU POTENCIAL.
                </span>
              </h3>
            </div>

            <button
              type="button"
              onClick={() => navigate("/")}
              className="w-fit rounded-full bg-lima px-7 py-3 text-xs font-extrabold uppercase text-negro transition duration-300 hover:scale-105 hover:bg-white"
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