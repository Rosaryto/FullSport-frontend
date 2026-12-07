export type TipoIlustracion = 'mancuerna' | 'calza' | 'banda';

export interface ProductoCarrito {
  id: string;
  categoria: string;
  nombre: string;
  precio: number;
  cantidad: number;
  stock: number;
  imagen: TipoIlustracion | string;
  fondo: string;
}

export type TipoEnvio = 'domicilio' | 'retiro';

export interface DatosEnvio {
  nombre: string;
  telefono: string;
  direccion: string;
  ciudad: string;
  provincia: string;
  codigoPostal: string;
}

export type CampoEnvio = keyof DatosEnvio;

export interface CategoriaCarritoBackend {
  _id: string;
  nombre: string;
}

export interface ProductoCarritoBackend {
  _id: string;
  nombre: string;
  precio: number;
  imagen: string;
  stock: number;
  categoria: CategoriaCarritoBackend | string | null;
}

export interface ItemCarritoBackend {
  _id: string;
  producto: ProductoCarritoBackend | null;
  cantidad: number;
}

export interface CarritoBackend {
  _id: string;
  usuario: string;
  items: ItemCarritoBackend[];
}

export interface CrearOrdenPayload {
  tipoEnvio: TipoEnvio;
  datosEnvio: Partial<DatosEnvio>;
}

export interface RespuestaOrdenMP {
  id?: string;
  status?: string;
  checkout_url?: string;
  external_reference?: string;
  [clave: string]: unknown;
}