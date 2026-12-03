import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { confirmarCambioProducto } from '../../helpers/confirmarCambioProducto';
import { crearProducto } from '../../helpers/queries';

const claseCampo = 'mt-1 w-full rounded border border-gris bg-white px-3 py-2';

const AltaProducto = () => {
  const navegar = useNavigate();
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const guardar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (guardando) return;
    setError('');

    const formulario = new FormData(evento.currentTarget);
    const leer = (campo: string) => String(formulario.get(campo) ?? '').trim();
    const datos = {
      nombre: leer('nombre'),
      categoria: leer('categoria'),
      descripcion: leer('descripcion'),
      precio: Number(leer('precio')),
      stock: Number(leer('stock')),
      imagen: leer('imagen'),
    };

    if (!datos.nombre || !datos.categoria) {
      setError('Ingresá un nombre y una categoría.');
      return;
    }
    if (!Number.isFinite(datos.precio) || datos.precio < 0 || !Number.isSafeInteger(datos.stock) || datos.stock < 0) {
      setError('Ingresá un precio válido y un stock entero mayor o igual a cero.');
      return;
    }
    if (datos.imagen && (!/^https?:\/\//i.test(datos.imagen) || !URL.canParse(datos.imagen))) {
      setError('Ingresá una URL de imagen HTTP o HTTPS.');
      return;
    }

    setGuardando(true);
    try {
      const token = await confirmarCambioProducto('Dar de alta el producto', 'Crear producto');
      if (!token) return;
      await crearProducto(datos, token);
      navegar('/administrador', { replace: true, state: { productoCreado: true } });
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : 'No se pudo crear el producto.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 py-8 sm:px-8">
      <Link to="/administrador" className="font-semibold underline">Volver al panel</Link>
      <h1 className="mt-4 font-titulo text-4xl uppercase sm:text-5xl">Alta de producto</h1>
      <form onSubmit={guardar} className="mt-6">
        <fieldset disabled={guardando} className="grid gap-4 rounded-xl bg-white p-4 sm:grid-cols-2 sm:p-6">
          <label>Nombre
            <input name="nombre" required maxLength={120} className={claseCampo} />
          </label>
          <label>Categoría
            <input name="categoria" required maxLength={80} className={claseCampo} />
          </label>
          <label>Precio
            <input name="precio" type="number" required min="0" step="any" className={claseCampo} />
          </label>
          <label>Stock
            <input name="stock" type="number" required min="0" step="1" className={claseCampo} />
          </label>
          <label className="sm:col-span-2">Descripción (opcional)
            <textarea name="descripcion" rows={4} maxLength={1000} className={claseCampo} />
          </label>
          <label className="sm:col-span-2">Link de la imagen (opcional)
            <input
              name="imagen"
              type="url"
              placeholder="https://ejemplo.com/imagen.jpg"
              maxLength={2048}
              className={claseCampo}
            />
          </label>
          {error && <p role="alert" className="text-red-800 sm:col-span-2">{error}</p>}
          <button type="submit" className="rounded bg-lima px-4 py-2 font-bold disabled:opacity-60 sm:col-span-2">
            {guardando ? 'Alta en curso…' : 'Crear producto'}
          </button>
        </fieldset>
      </form>
    </main>
  );
};

const FormularioProducto = () => {
  const { id } = useParams();
  if (!id) return <AltaProducto />;

  return (
    <main className="min-h-screen p-8">
      <h1 className="font-titulo text-5xl uppercase">Formulario de producto</h1>
      <p className="mt-2 text-gris">F02 · Rosario</p>
    </main>
  );
};

export default FormularioProducto;
