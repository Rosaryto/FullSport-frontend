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