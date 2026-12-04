import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { productService } from "../services/productService.js";
import { categoryService } from "../services/categoryService.js";
import Button from "./Button.jsx";

export default function CatalogPage({ refrescarKey, onIrCrear, onIrEditar, onEliminarProducto, onAgregarCarrito }) {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const cargarCatalogo = useCallback(async (catId = categoriaSeleccionada) => {
    setCargando(true);
    setError(null);
    try {
      const [listaProd, listaCat] = await Promise.all([
        productService.getAll(catId),
        categoryService.getAll(),
      ]);
      setProductos(listaProd);
      setCategorias(listaCat);
    } catch (err) {
      setError("No se pudo cargar el catálogo desde la API de Django.");
    } finally {
      setCargando(false);
    }
  }, [categoriaSeleccionada]);

  useEffect(() => {
    let cancelado = false;
    const iniciar = async () => {
      setCargando(true);
      setError(null);
      try {
        const [listaProd, listaCat] = await Promise.all([
          productService.getAll(categoriaSeleccionada),
          categoryService.getAll(),
        ]);
        if (!cancelado) {
          setProductos(listaProd);
          setCategorias(listaCat);
        }
      } catch (err) {
        if (!cancelado) setError("Error al conectar con el servicio de catálogo.");
      } finally {
        if (!cancelado) setCargando(false);
      }
    };
    iniciar();
    return () => { cancelado = true; };
  }, [categoriaSeleccionada, refrescarKey]);

  return (
    <section className="api-section">
      <div className="section-header">
        <div>
          <h2>Tienda Oficial CineCentral (Catálogo & Compras)</h2>
          <p style={{ color: "#94a3b8", fontSize: "0.9rem", marginTop: "0.25rem" }}>
            Explora el catálogo abierto, agrega al carrito y confirma tu pedido con tu cuenta
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <Button variante="secondary" onClick={() => cargarCatalogo()}>↻ Actualizar</Button>
          <Button variante="primary" onClick={onIrCrear}>+ Nuevo Producto</Button>
        </div>
      </div>

      <div className="category-filter-bar">
        <button
          className={`filter-pill ${categoriaSeleccionada === "" ? "active" : ""}`}
          onClick={() => setCategoriaSeleccionada("")}
        >
          Todas las categorías
        </button>
        {categorias.map((cat) => (
          <button
            key={cat.id}
            className={`filter-pill ${String(categoriaSeleccionada) === String(cat.id) ? "active" : ""}`}
            onClick={() => setCategoriaSeleccionada(String(cat.id))}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {cargando && (
        <div className="catalog-grid">
          {[1, 2, 3, 4].map((n) => <div key={n} className="skeleton-card" style={{ height: "380px" }}></div>)}
        </div>
      )}

      {!cargando && error && (
        <div className="error-box">
          <span>❌ {error}</span>
          <Button variante="primary" onClick={() => cargarCatalogo()}>Reintentar carga</Button>
        </div>
      )}

      {!cargando && !error && (
        <div className="catalog-grid">
          {productos.map((prod) => (
            <article key={prod.id} className="product-card">
              <Link to={`/producto/${prod.id}`} className="product-img-box" style={{ display: "block" }}>
                <img src={prod.image} alt={prod.name} className="product-img" />
                <span className="product-cat-badge">{prod.category?.name}</span>
              </Link>

              <div className="product-body">
                <Link to={`/producto/${prod.id}`} style={{ textDecoration: "none" }}>
                  <h3>{prod.name}</h3>
                </Link>
                <p className="product-desc">{prod.description}</p>

                <div className="product-meta">
                  <span className="product-price">S/ {Number(prod.price).toFixed(2)}</span>
                  <span className="product-stock" style={{ color: prod.stock === 0 ? "#f87171" : "#34d399" }}>
                    Stock: {prod.stock} uds.
                  </span>
                </div>

                <Button variante="primary" onClick={() => onAgregarCarrito(prod, 1)}>
                  🛒 Agregar al carrito
                </Button>

                <div className="product-actions">
                  <Link to={`/producto/${prod.id}`} className="btn-edit" style={{ textAlign: "center", textDecoration: "none" }}>
                    👁️ Detalle
                  </Link>
                  <button className="btn-edit" onClick={() => onIrEditar(prod)}>✏️ Editar</button>
                  <button className="btn-delete" onClick={() => onEliminarProducto(prod.id, prod.name)}>🗑️</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
