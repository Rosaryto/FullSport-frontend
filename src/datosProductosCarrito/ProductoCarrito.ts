import type { ProductoCarrito } from "./TiposProductoCarrito";

export const productosIniciales: ProductoCarrito[] = [
  {
    id: '1',
    categoria: 'Pesas',
    nombre: 'Mancuernas 5 kg (par)',
    precio: 38900,
    cantidad: 2,
    stock: 20,
    imagen: 'mancuerna',
    fondo: '#E4ECE4',
  },
  {
    id: '2',
    categoria: 'Ropa',
    nombre: 'Calza deportiva',
    precio: 27900,
    cantidad: 1,
    stock: 2,
    imagen: 'calza',
    fondo: '#E2E8F0',
  },
  {
    id: '3',
    categoria: 'Elásticos',
    nombre: 'Set de bandas elásticas',
    precio: 18000,
    cantidad: 1,
    stock: 15,
    imagen: 'banda',
    fondo: '#F2E6E0',
  },
];

// Por debajo de este stock se muestra "Quedan N" en coral
export const STOCK_BAJO = 3;

// Envío a domicilio gratis desde este monto
export const ENVIO_GRATIS_DESDE = 100000;

// Costo del envío a domicilio cuando no llega al mínimo (no figura en el diseño)
export const COSTO_ENVIO = 6500;