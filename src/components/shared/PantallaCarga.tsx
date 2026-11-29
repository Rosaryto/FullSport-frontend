import logoCarga from "../../assets/carga-fs.svg";

// Pantalla de carga de FullSport.
// Se muestra mientras la página espera datos (por ejemplo, la sesión
// del usuario o los productos que llegan del backend).
// El texto se puede cambiar desde afuera con la prop "texto".

interface PantallaCargaProps {
  texto?: string;
}

function PantallaCarga({ texto = "Cargando productos..." }: PantallaCargaProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-negro px-6 text-center">
      {/* Logo animado: la animación ya viene dentro del SVG */}
      <img src={logoCarga} alt="FullSport" className="w-56 sm:w-64" />

      {/* Barra de progreso: la parte lima se mueve sola con CSS */}
      <div className="mt-6 h-1.5 w-44 overflow-hidden rounded-full bg-borde-oscuro sm:w-52">
        <div className="barra-carga-relleno h-full w-2/5 rounded-full bg-lima" />
      </div>

      <p className="mt-6 text-sm text-gris" role="status" aria-live="polite">
        {texto}
      </p>
    </div>
  );
}

export default PantallaCarga;
