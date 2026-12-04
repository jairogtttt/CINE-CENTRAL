import { useState, useEffect, useCallback } from "react";
import { productService } from "../services/productService.js";
import { categoryService } from "../services/categoryService.js";
import Button from "./Button.jsx";

export default function CatalogPage({ refrescarKey, onIrCrear, onIrEditar, onNotificar }) {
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
      setError("No se pudo cargar el catálogo desde la API de Django (localhost:8000).");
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
        if (!cancelado) {
          setError("Error al conectar con el servicio de catálogo.");
        }
      } finally {
        if (!cancelado) setCargando(false);
      }
    };
    iniciar();
    return () => {
      cancelado = true;
    };
  }, [categoriaSeleccionada, refrescarKey]);

  const manejarEliminar = async (id, nombre) => {
    try {
      await productService.remove(id);
      if (onNotificar) onNotificar(`🗑️ Producto eliminado: ${nombre}`);
      await cargarCatalogo();
    } catch (err) {
      setError("No se pudo eliminar el producto en el servidor.");
    }
  };

  return (
    <section className="api-section">
      <div className="section-header">
        <div>
          <h2>Tienda Oficial CineCentral (Catálogo E-Commerce)</h2>
          <p style={{ color: "#94a3b8", fontSize: "0.9rem", marginTop: "0.25rem" }}>
            Coleccionables, combos gourmet y ediciones 4K conectados a Django REST Framework
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <Button variante="secondary" onClick={() => cargarCatalogo()}>
            ↻ Actualizar
          </Button>
          <Button variante="primary" onClick={onIrCrear}>
            + Nuevo Producto
          </Button>
        </div>
      </div>

      {/* Paso 8: Barra de filtrado por categorías cargadas dinámicamente desde la API */}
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
            title={cat.description}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Estado 1: Cargando (Esqueleto) */}
      {cargando && (
        <div className="catalog-grid">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="skeleton-card" style={{ height: "370px" }}></div>
          ))}
        </div>
      )}

      {/* Estado 2: Error con botón de reintento */}
      {!cargando && error && (
        <div className="error-box">
          <span>❌ {error}</span>
          <Button variante="primary" onClick={() => cargarCatalogo()}>
            Reintentar carga
          </Button>
        </div>
      )}

      {/* Estado 3: Tarjetas de productos con imagen, precio, categoría anidada, editar y eliminar */}
      {!cargando && !error && (
        <div className="catalog-grid">
          {productos.length === 0 ? (
            <p style={{ color: "#94a3b8", gridColumn: "1 / -1", textAlign: "center", padding: "2rem" }}>
              No hay productos registrados en esta categoría.
            </p>
          ) : (
            productos.map((prod) => (
              <article key={prod.id} className="product-card">
                <div className="product-img-box">
                  <img
                    src={prod.image || "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600"}
                    alt={prod.name}
                    className="product-img"
                  />
                  <span className="product-cat-badge">
                    {prod.category ? prod.category.name : "Sin categoría"}
                  </span>
                </div>

                <div className="product-body">
                  <h3>{prod.name}</h3>
                  <p className="product-desc">{prod.description}</p>

                  <div className="product-meta">
                    <span className="product-price">S/ {Number(prod.price).toFixed(2)}</span>
                    <span className="product-stock">Stock: {prod.stock} uds.</span>
                  </div>

                  <div className="product-actions">
                    <button className="btn-edit" onClick={() => onIrEditar(prod)}>
                      ✏️ Editar
                    </button>
                    <button className="btn-delete" onClick={() => manejarEliminar(prod.id, prod.name)}>
                      🗑️ Eliminar
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      )}
    </section>
  );
}
