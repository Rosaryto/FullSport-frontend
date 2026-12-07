import type {
  CampoEnvio,
  DatosEnvio,
  TipoEnvio,
} from '../datosProductosCarrito/TiposProductoCarrito';

export interface ReglaCampo {
  etiqueta: string;
  obligatorio: boolean;
  minLength: number;
  maxLength: number;
  pattern: RegExp;
  inputMode: 'text' | 'tel' | 'numeric';
  mensaje: string;
}

const LETRAS = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ.'\- ]+$/;
const TELEFONO = /^[0-9+()\s-]+$/;
const DIRECCION = /^[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ.,#°º/\-()' ]+$/;
const CODIGO_POSTAL = /^\d{4}$/;

export const REGLAS_ENVIO: Record<CampoEnvio, ReglaCampo> = {
  nombre: {
    etiqueta: 'Nombre y apellido',
    obligatorio: true,
    minLength: 3,
    maxLength: 15,
    pattern: LETRAS,
    inputMode: 'text',
    mensaje: 'Ingresá entre 3 y 15 letras.',
  },
  telefono: {
    etiqueta: 'Teléfono',
    obligatorio: true,
    minLength: 6,
    maxLength: 20,
    pattern: TELEFONO,
    inputMode: 'tel',
    mensaje: 'Ingresá un teléfono válido (6 a 20 caracteres).',
  },
  direccion: {
    etiqueta: 'Dirección',
    obligatorio: true,
    minLength: 5,
    maxLength: 80,
    pattern: DIRECCION,
    inputMode: 'text',
    mensaje: 'Ingresá una dirección válida (5 a 80 caracteres).',
  },
  ciudad: {
    etiqueta: 'Ciudad',
    obligatorio: true,
    minLength: 2,
    maxLength: 50,
    pattern: LETRAS,
    inputMode: 'text',
    mensaje: 'Ingresá entre 2 y 50 letras.',
  },
  provincia: {
    etiqueta: 'Provincia',
    obligatorio: true,
    minLength: 2,
    maxLength: 50,
    pattern: LETRAS,
    inputMode: 'text',
    mensaje: 'Ingresá entre 2 y 50 letras.',
  },
  codigoPostal: {
    etiqueta: 'Código postal',
    obligatorio: true,
    minLength: 4,
    maxLength: 4,
    pattern: CODIGO_POSTAL,
    inputMode: 'numeric',
    mensaje: 'Ingresá un código postal de 4 dígitos.',
  },
};

export const CAMPOS_POR_TIPO: Record<TipoEnvio, CampoEnvio[]> = {
  domicilio: [
    'nombre',
    'telefono',
    'direccion',
    'ciudad',
    'provincia',
    'codigoPostal',
  ],
  retiro: ['nombre', 'telefono'],
};

export const camposVisibles = (tipoEnvio: TipoEnvio): CampoEnvio[] =>
  CAMPOS_POR_TIPO[tipoEnvio];

const CARACTERES_PERMITIDOS: Record<CampoEnvio, RegExp> = {
  nombre: /[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ.'\- ]/g,
  telefono: /[^0-9+()\s-]/g,
  direccion: /[^A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ.,#°º/\-()' ]/g,
  ciudad: /[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ.'\- ]/g,
  provincia: /[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ.'\- ]/g,
  codigoPostal: /[^0-9]/g,
};

export const sanitizarCampo = (campo: CampoEnvio, valor: string): string =>
  valor
    .replace(CARACTERES_PERMITIDOS[campo], '')
    .slice(0, REGLAS_ENVIO[campo].maxLength);

export type ErroresEnvio = Partial<Record<CampoEnvio, string>>;

export const validarDatosEnvio = (
  datos: Partial<DatosEnvio>,
  tipoEnvio: TipoEnvio,
): ErroresEnvio => {
  const errores: ErroresEnvio = {};

  for (const campo of CAMPOS_POR_TIPO[tipoEnvio]) {
    const regla = REGLAS_ENVIO[campo];
    const valor = (datos[campo] ?? '').trim();

    if (regla.obligatorio && valor === '') {
      errores[campo] = 'Este campo es obligatorio.';
      continue;
    }

    if (valor.length < regla.minLength || valor.length > regla.maxLength) {
      errores[campo] = regla.mensaje;
      continue;
    }

    if (!regla.pattern.test(valor)) {
      errores[campo] = regla.mensaje;
      continue;
    }

    if (campo === 'telefono' && (valor.match(/\d/g)?.length ?? 0) < 6) {
      errores[campo] = 'Ingresá al menos 6 dígitos.';
    }
  }

  return errores;
};
