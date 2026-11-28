import { useState } from "react";
import Portada from "../PortadaCarrito";
import ListaCarrito from "../ListaCarrito";
import {  productosIniciales } from "../../datosProductosCarrito/ProductoCarrito";
import type { ProductoCarrito } from "../../datosProductosCarrito/tiposProductoCarrito";

const Carrito = () => {
  const [productos, setProductos] =
    useState<ProductoCarrito[]>(productosIniciales);

  const cambiarCantidad = (id: string, cantidad: number): void => {
    setProductos((actuales) =>
      actuales.map((p) =>
        p.id === id
          ? { ...p, cantidad: Math.min(Math.max(cantidad, 1), p.stock) }
          : p,
      ),
    );
  };

  const eliminarProducto = (id: string): void => {
    setProductos((actuales) => actuales.filter((p) => p.id !== id));
  };

  return (
    <div className="min-h-screen bg-hueso font-sans text-negro antialiased">
      <Portada cantidadProductos={1} />

      <main className="pb-12.5 pt-5 md:pb-17.5 md:pt-7.5">
        <div className="mx-auto w-full max-w-[1000px] px-4 grid gap-6 lg:grid-cols[2fr-1fr]">
          <div className="flex flex-col gap-6">
            <ListaCarrito
              productos={productos}
              onCambiarCantidad={cambiarCantidad}
              onEliminar={eliminarProducto}
              onVaciar={() => setProductos([])}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Carrito;
