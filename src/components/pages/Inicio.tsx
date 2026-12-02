import { useEffect } from 'react';
import { useLocation } from 'react-router';
import GrillaProductos from '../products/GrillaProductos';
import SliderDestacados from './inicio/SliderDestacados';
import CintaCategorias from './inicio/CintaCategorias';
import BannerPublicidad from './inicio/BannerPublicidad';
import CategoriasInicio from './inicio/CategoriasInicio';

const Inicio = () => {
  const { hash, key } = useLocation();

  useEffect(() => {
    if (hash === '#destacados' || hash === '#productos') {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    }
  }, [hash, key]);

  return (
    <main className="min-h-screen">
      <SliderDestacados />
      <CintaCategorias />
      <GrillaProductos />
      <BannerPublicidad />
      <CategoriasInicio />
    </main>
  );
};

export default Inicio;
