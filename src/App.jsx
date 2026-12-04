import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import Header from "./components/Header.jsx";
import CatalogPage from "./components/CatalogPage.jsx";
import ProductDetailPage from "./components/ProductDetailPage.jsx";
import ProductFormPage from "./components/ProductFormPage.jsx";
import CartPage from "./components/CartPage.jsx";
import LoginPage from "./components/LoginPage.jsx";
import MyOrdersPage from "./components/MyOrdersPage.jsx";
import Footer from "./components/Footer.jsx";
import Toast from "./components/Toast.jsx";
import { productService } from "./services/productService.js";

function TiendaApp() {
  const navigate = useNavigate();

  const [usuario, setUsuario] = useState(() => {
    const u = localStorage.getItem("cine_user");
    return u ? JSON.parse(u) : null;
  });

  const [carrito, setCarrito] = useState(() => {
    const c = localStorage.getItem("cine_carrito");
    return c ? JSON.parse(c) : [];
  });

  const [productoEnEdicion, setProductoEnEdicion] = useState(null);
  const [refrescarCatalogo, setRefrescarCatalogo] = useState(0);
  const [avisoToast, setAvisoToast] = useState("");

  useEffect(() => {
    localStorage.setItem("cine_carrito", JSON.stringify(carrito));
  }, [carrito]);

  const mostrarAviso = (msg) => {
    setAvisoToast(msg);
    setTimeout(() => setAvisoToast(""), 3200);
  };

  const manejarLoginSuccess = (user, token) => {
    localStorage.setItem("cine_user", JSON.stringify(user));
    localStorage.setItem("cine_token", token);
    setUsuario(user);
    mostrarAviso(`👋 Bienvenido, ${user.first_name || user.username}`);
  };

  const manejarLogout = () => {
    localStorage.removeItem("cine_user");
    localStorage.removeItem("cine_token");
    setUsuario(null);
    mostrarAviso("👋 Sesión cerrada correctamente");
    navigate("/");
  };

  const agregarAlCarrito = (producto, cantidad = 1) => {
    setCarrito((prev) => {
      const existe = prev.find((i) => i.id === producto.id);
      if (existe) {
        return prev.map((i) =>
          i.id === producto.id ? { ...i, quantity: i.quantity + cantidad } : i
        );
      }
      return [
        ...prev,
        {
          id: producto.id,
          name: producto.name,
          price: producto.price,
          image: producto.image,
          quantity: cantidad,
        },
      ];
    });
    mostrarAviso(`🛒 Agregado: ${producto.name} (${cantidad})`);
  };

  const cambiarCantidadCarrito = (id, nuevaCantidad) => {
    if (nuevaCantidad <= 0) {
      quitarDelCarrito(id);
      return;
    }
    setCarrito((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity: nuevaCantidad } : i))
    );
  };

  const quitarDelCarrito = (id) => {
    setCarrito((prev) => prev.filter((i) => i.id !== id));
    mostrarAviso("🗑️ Producto quitado del carrito");
  };

  const vaciarCarrito = () => setCarrito([]);

  const eliminarProductoCatalogo = async (id, nombre) => {
    try {
      await productService.remove(id);
      mostrarAviso(`🗑️ Producto eliminado: ${nombre}`);
      setRefrescarCatalogo((n) => n + 1);
    } catch {
      mostrarAviso("❌ No se pudo eliminar el producto");
    }
  };

  const totalUnidadesCarrito = carrito.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <div>
      <Header
        totalCarrito={totalUnidadesCarrito}
        usuario={usuario}
        onLogout={manejarLogout}
      />

      <Routes>
        <Route
          path="/"
          element={
            <CatalogPage
              refrescarKey={refrescarCatalogo}
              onIrCrear={() => {
                setProductoEnEdicion(null);
                navigate("/producto/nuevo");
              }}
              onIrEditar={(prod) => {
                setProductoEnEdicion(prod);
                navigate("/producto/nuevo");
              }}
              onEliminarProducto={eliminarProductoCatalogo}
              onAgregarCarrito={agregarAlCarrito}
            />
          }
        />
        <Route
          path="/producto/:id"
          element={<ProductDetailPage onAgregarCarrito={agregarAlCarrito} />}
        />
        <Route
          path="/producto/nuevo"
          element={
            <ProductFormPage
              productoEditar={productoEnEdicion}
              onCancelar={() => navigate("/")}
              onGuardadoExitoso={(msg) => {
                mostrarAviso(msg);
                setRefrescarCatalogo((n) => n + 1);
                navigate("/");
              }}
            />
          }
        />
        <Route
          path="/carrito"
          element={
            <CartPage
              carrito={carrito}
              usuario={usuario}
              onCambiarCantidad={cambiarCantidadCarrito}
              onQuitarItem={quitarDelCarrito}
              onVaciarCarrito={vaciarCarrito}
              onPedidoCreado={(ped) => {
                mostrarAviso(`🎉 Pedido #${ped.id} confirmado por S/ ${Number(ped.total).toFixed(2)}`);
                setRefrescarCatalogo((n) => n + 1);
              }}
            />
          }
        />
        <Route
          path="/ingreso"
          element={<LoginPage onLoginSuccess={manejarLoginSuccess} />}
        />
        <Route
          path="/mis-pedidos"
          element={<MyOrdersPage usuario={usuario} />}
        />
      </Routes>

      <Footer />
      <Toast mensaje={avisoToast} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <TiendaApp />
    </BrowserRouter>
  );
}
