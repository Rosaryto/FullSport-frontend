import { useEffect } from 'react';
import { useLocation } from 'react-router';
import GrillaProductos from '../products/GrillaProductos';
import SliderDestacados from './inicio/SliderDestacados';
import CintaCategorias from './inicio/CintaCategorias';

const Inicio = () => {
  const { hash, key } = useLocation();

  // El link "Destacado" del menú y del footer baja hasta el slider
  useEffect(() => {
    if (hash === '#destacados') document.getElementById('destacados')?.scrollIntoView();
  }, [hash, key]);

  return (
    <main className="min-h-screen">
      <SliderDestacados />
      <CintaCategorias />
      <GrillaProductos />
      {/* P04 · Categorías y publicidad */}
    </main>
  );
};

export default Inicio;
