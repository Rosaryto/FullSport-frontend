import { useState } from "react";
import Portada from "../PortadaCarrito";
import ListaCarrito from "../ListaCarrito";
import {
  productosIniciales,
  ENVIO_GRATIS_DESDE,
  COSTO_ENVIO,
} from "../../datosProductosCarrito/ProductoCarrito";
import type {
  CampoEnvio,
  DatosEnvio as Datos,
  ProductoCarrito,
  TipoEnvio,
} from "../../datosProductosCarrito/TiposProductoCarrito";
import DatosEnvio from "../DatosEnviosCarrito";
import Resumen from "../ResumenCarrito";

const Carrito = () => {
  const [productos, setProductos] =
    useState<ProductoCarrito[]>(productosIniciales);
  const [tipoEnvio, setTipoEnvio] = useState<TipoEnvio>("domicilio");
  const [datosEnvio, setDatosEnvio] = useState<Partial<Datos>>({});

  const cantidadProductos = productos.reduce(
    (total, p) => total + p.cantidad,
    0,
  );
  const subtotal = productos.reduce(
    (total, p) => total + p.precio * p.cantidad,
    0,
  );
  const costoEnvio =
    tipoEnvio === "retiro" || subtotal >= ENVIO_GRATIS_DESDE || subtotal === 0
      ? 0
      : COSTO_ENVIO;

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

  const cambiarDatoEnvio = (campo: CampoEnvio, valor: string): void => {
    setDatosEnvio((actuales) => ({ ...actuales, [campo]: valor }));
  };
  return (
    <div className="min-h-screen bg-hueso font-sans text-negro antialiased">
      <Portada cantidadProductos={cantidadProductos} />

      <main className="pb-12.5 pt-5 md:pb-17.5 md:pt-7.5">
        <div className="mx-auto w-full max-w-[1000px] px-4 grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="flex flex-col gap-6">
            <ListaCarrito
              productos={productos}
              onCambiarCantidad={cambiarCantidad}
              onEliminar={eliminarProducto}
              onVaciar={() => setProductos([])}
            />
            <DatosEnvio
              tipoEnvio={tipoEnvio}
              onCambiarTipo={setTipoEnvio}
              datos={datosEnvio}
              onCambiarDato={cambiarDatoEnvio}
            />
          </div>
          <div className="lg:sticky lg:top-[135px] lg:self-start">
            <Resumen
              cantidadProductos={cantidadProductos}
              subtotal={subtotal}
              costoEnvio={costoEnvio}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Carrito;
