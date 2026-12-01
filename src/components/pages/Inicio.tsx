import { useEffect } from 'react';
import { useLocation } from 'react-router';
import SliderDestacados from './inicio/SliderDestacados';
import CintaCategorias from './inicio/CintaCategorias';
import BannerPublicidad from './inicio/BannerPublicidad';
import CategoriasInicio from './inicio/CategoriasInicio';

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
      {/* P03 · Grilla de productos y paginación */}
      <BannerPublicidad />
      <CategoriasInicio />
    </main>
  );
};

export default Inicio;