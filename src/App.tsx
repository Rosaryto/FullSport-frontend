import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router';
import { AppContext } from './context/AppContext';
import Menu from './components/shared/Menu';
import Footer from './components/shared/Footer';
import Inicio from './components/pages/Inicio';
import DetalleProducto from './components/pages/DetalleProducto';
import Carrito from './components/pages/Carrito';
import Favoritos from './components/pages/Favoritos';
import Busqueda from './components/pages/Busqueda';
import RecuperarPassword from './components/pages/RecuperarPassword';
import Contacto from './components/pages/Contacto';
import Ayuda from './components/pages/Ayuda';
import PagoExitoso from './components/pages/PagoExitoso';
import PagoFallido from './components/pages/PagoFallido';
import Administrador from './components/pages/Administrador';
import FormularioProducto from './components/pages/FormularioProducto';
import PanelAdmin from './components/pages/administrador/PanelAdmin';
import AdminCategorias from './components/pages/administrador/AdminCategorias';
import AdminUsuarios from './components/pages/administrador/AdminUsuarios';
import Error404 from './components/pages/Error404';
import ProtectorAdmin from './components/routes/ProtectorAdmin';

function App() {
  const [usuarioLogueado, setUsuarioLogueado] = useState(false);
  const [esAdmin, setEsAdmin] = useState(false);
  const [cantidadFavoritos, setCantidadFavoritos] = useState(0);
  const [cantidadCarrito, setCantidadCarrito] = useState(0);

  return (
    <AppContext.Provider
      value={{
        usuarioLogueado,
        setUsuarioLogueado,
        esAdmin,
        setEsAdmin,
        cantidadFavoritos,
        setCantidadFavoritos,
        cantidadCarrito,
        setCantidadCarrito,
      }}
    >
      <BrowserRouter>
        <Menu />
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/producto/:id" element={<DetalleProducto />} />
          <Route path="/carrito" element={<Carrito />} />
          <Route path="/favoritos" element={<Favoritos />} />
          <Route path="/busqueda" element={<Busqueda />} />
          <Route path="/recuperar-password" element={<RecuperarPassword />} />
          <Route path="/contacto" element={<Contacto />} />
          <Route path="/ayuda" element={<Ayuda />} />
          <Route path="/pago-exitoso" element={<PagoExitoso />} />
          <Route path="/pago-fallido" element={<PagoFallido />} />
          <Route path="/administrador" element={<ProtectorAdmin />}>
            <Route element={<PanelAdmin />}>
              <Route index element={<Administrador />} />
              <Route path="crear" element={<FormularioProducto />} />
              <Route path="editar/:id" element={<FormularioProducto />} />
              <Route path="categorias" element={<AdminCategorias />} />
              <Route path="usuarios" element={<AdminUsuarios />} />
            </Route>
          </Route>
          <Route path="*" element={<Error404 />} />
        </Routes>
        <Footer />
      </BrowserRouter>
    </AppContext.Provider>
  );
}

export default App;
