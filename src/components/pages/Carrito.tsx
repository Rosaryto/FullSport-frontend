import Portada from "../PortadaCarrito";

const Carrito = () => {
  return (
    <div className="min-h-screen bg-hueso font-sans text-negro antialiased">
      <Portada cantidadProductos={1} />

      <main className="min-h-screen p-8">
        <h1 className="font-titulo text-5xl uppercase">Carrito</h1>
        <p className="mt-2 text-gris">P08 · Eliana</p>
      </main>
    </div>
  );
};

export default Carrito;
