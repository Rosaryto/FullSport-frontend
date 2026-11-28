import Portada from "../PortadaCarrito";
import ListaCarrito from "../ListaCarrito";

const Carrito = () => {
  return (
    <div className="min-h-screen bg-hueso font-sans text-negro antialiased">
      <Portada cantidadProductos={1} />

      <main className="pb-12.5 pt-5 md:pb-17.5 md:pt-7.5">
        <div className="mx-auto w-full max-w-[1000px] px-4 grid gap-6 lg:grid-cols[2fr-1fr]">
          <div className="flex flex-col gap-6">
            <ListaCarrito

            />
          </div>
        </div>
        <h1 className="font-titulo text-5xl uppercase">Carrito</h1>
        <p className="mt-2 text-gris">P08 · Eliana</p>
      </main>
    </div>
  );
};

export default Carrito;
