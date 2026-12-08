import { Link } from "react-router";

const Error404 = () => {
  return (
    <main className="min-h-[70vh] bg-negro text-hueso font-texto flex flex-col items-center justify-center text-center px-6 py-16">
      <p className="font-titulo text-8xl md:text-9xl text-lima">404</p>
      <h1 className="font-titulo text-4xl md:text-5xl uppercase mt-4">Página no encontrada</h1>
      <p className="mt-3 text-gris max-w-md">
        La página que buscás no existe o se movió. Volvé al inicio para seguir mirando la tienda.
      </p>
      <Link
        to="/"
        className="mt-8 rounded-full bg-lima px-8 py-3 font-bold uppercase text-negro hover:bg-hueso"
      >
        Volver al inicio
      </Link>
    </main>
  );
};

export default Error404;
