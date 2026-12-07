
import { useState } from 'react';
import { ENVIO_GRATIS_DESDE } from '../datosProductosCarrito/ProductoCarrito';
import type { CampoEnvio, DatosEnvio as Datos, TipoEnvio } from '../datosProductosCarrito/TiposProductoCarrito';
import {
  REGLAS_ENVIO,
  sanitizarCampo,
  validarDatosEnvio,
} from '../helpers/validarDatosEnvio';

interface DefinicionCampo {
  id: CampoEnvio;
  etiqueta: string;
  placeholder: string;
  autoComplete: string;
  tipo?: 'text' | 'tel';
  soloDomicilio?: boolean;
}

const CAMPOS: DefinicionCampo[] = [
  { id: 'nombre', etiqueta: 'Nombre y apellido', placeholder: 'Ej.: Ana Pérez', autoComplete: 'name' },
  { id: 'telefono', etiqueta: 'Teléfono', placeholder: 'Ej.: 387 555 1234', autoComplete: 'tel', tipo: 'tel' },
  { id: 'direccion', etiqueta: 'Dirección', placeholder: 'Calle y número', autoComplete: 'street-address', soloDomicilio: true },
  { id: 'ciudad', etiqueta: 'Ciudad', placeholder: 'Ej.: Salta', autoComplete: 'address-level2', soloDomicilio: true },
  { id: 'provincia', etiqueta: 'Provincia', placeholder: 'Ej.: Salta', autoComplete: 'address-level1', soloDomicilio: true },
  { id: 'codigoPostal', etiqueta: 'Código postal', placeholder: 'Ej.: 4400', autoComplete: 'postal-code', soloDomicilio: true },
];

interface OpcionEnvio {
  valor: TipoEnvio;
  titulo: string;
  detalle: string;
}

const OPCIONES: OpcionEnvio[] = [
  { valor: 'domicilio', titulo: 'Envío a domicilio', detalle: `Gratis desde $ ${ENVIO_GRATIS_DESDE.toLocaleString('es-AR')}` },
  { valor: 'retiro', titulo: 'Retiro en el local', detalle: 'Sin costo' },
];

interface DatosEnvioProps {
  tipoEnvio: TipoEnvio;
  onCambiarTipo: (tipo: TipoEnvio) => void;
  datos: Partial<Datos>;
  onCambiarDato: (campo: CampoEnvio, valor: string) => void;
}

export default function DatosEnvio({ tipoEnvio, onCambiarTipo, datos, onCambiarDato }: DatosEnvioProps) {
  const [tocados, setTocados] = useState<Partial<Record<CampoEnvio, boolean>>>({});
  const camposVisibles = CAMPOS.filter((c) => tipoEnvio === 'domicilio' || !c.soloDomicilio);
  const errores = validarDatosEnvio(datos, tipoEnvio);

  const marcarTocado = (campo: CampoEnvio): void => {
    setTocados((actuales) => ({ ...actuales, [campo]: true }));
  };

  return (
    <div className={`rounded-[20px] bg-white px-4 py-4.5 md:px-5 md:pt-5`}>
      <h2 className={`mb-3.5 font-titulo text-[1.85rem] font-normal uppercase`}>Datos de envío</h2>

      <div className="mb-4 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Tipo de envío">
        {OPCIONES.map((opcion) => {
          const activa = tipoEnvio === opcion.valor;
          return (
            <button
              key={opcion.valor}
              type="button"
              role="radio"
              aria-checked={activa}
              onClick={() => onCambiarTipo(opcion.valor)}
              className={`flex w-full items-center gap-3 rounded-xl border border-negro px-4.5 py-3 text-left transition-colors ${
                activa ? 'bg-negro text-white' : 'bg-blanco text-negro'
              }`}
            >
              <span
                className={`relative size-4 shrink-0 rounded-full border-[1.5px] ${
                  activa
                    ? 'border-lima after:absolute after:inset-[3px] after:rounded-full after:bg-lima'
                    : 'border-current'
                }`}
              />
              <span>
                <span className="block text-[0.72rem] font-semibold">{opcion.titulo}</span>
                <span className="block text-[0.64rem] opacity-70">{opcion.detalle}</span>
              </span>
            </button>
          );
        })}
      </div>

      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
        {camposVisibles.map((campo) => {
          const regla = REGLAS_ENVIO[campo.id];
          const error = tocados[campo.id] ? errores[campo.id] : undefined;

          return (
            <div key={campo.id}>
              <label htmlFor={campo.id} className="mb-1.5 block text-[0.7rem] font-semibold">
                {campo.etiqueta}
                <span className="text-coral" aria-hidden="true"> *</span>
              </label>
              <input
                id={campo.id}
                type={campo.tipo ?? 'text'}
                placeholder={campo.placeholder}
                autoComplete={campo.autoComplete}
                value={datos[campo.id] ?? ''}
                onChange={(e) => onCambiarDato(campo.id, sanitizarCampo(campo.id, e.target.value))}
                onBlur={() => marcarTocado(campo.id)}
                required={regla.obligatorio}
                maxLength={regla.maxLength}
                minLength={regla.minLength}
                inputMode={regla.inputMode}
                pattern={regla.pattern.source}
                aria-required={regla.obligatorio}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${campo.id}-error` : undefined}
                className={`w-full rounded-lg border bg-blanco px-3 py-2 text-base outline-none transition placeholder:text-[#8d8d92] focus:ring-3 focus:ring-lima/55 md:text-[0.78rem] ${
                  error ? 'border-coral focus:border-coral' : 'border-borde focus:border-negro'
                }`}
              />
              {error && (
                <p id={`${campo.id}-error`} role="alert" className="mt-1 text-[0.64rem] font-semibold text-coral">
                  {error}
                </p>
              )}
            </div>
          );
        })}
      </form>
    </div>
  );
}