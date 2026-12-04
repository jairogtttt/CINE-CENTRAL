import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { productService } from "../services/productService.js";
import Button from "./Button.jsx";

export default function ProductDetailPage({ onAgregarCarrito }) {
  const { id } = useParams();
  const [producto, setProducto] = useState(null);
  const [cantidad, setCantidad] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelado = false;
    setCargando(true);
    setError(null);
    productService
      .getById(id)
      .then((data) => {
        if (!cancelado) setProducto(data);
      })
      .catch(() => {
        if (!cancelado) setError("No se encontró el producto solicitado.");
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });
    return () => { cancelado = true; };
  }, [id]);

  if (cargando) return <section className="api-section"><div className="skeleton-card" style={{ height: "320px" }}></div></section>;
  if (error) return <section className="api-section"><div className="error-box"><span>❌ {error}</span><Link to="/" className="btn btn-primary">Volver</Link></div></section>;

  return (
    <section className="api-section">
      <div style={{ marginBottom: "1rem" }}>
        <Link to="/" className="btn btn-secondary" style={{ textDecoration: "none" }}>← Volver al catálogo</Link>
      </div>
      <div className="detail-card">
        <img src={producto.image} alt={producto.name} className="detail-img" />
        <div className="detail-info">
          <span className="badge">{producto.category?.name}</span>
          <h2 style={{ fontSize: "1.8rem", margin: "0.5rem 0" }}>{producto.name}</h2>
          <p style={{ color: "#cbd5e1", lineHeight: "1.6" }}>{producto.description}</p>
          <div style={{ display: "flex", gap: "1.5rem", alignItems: "center", margin: "1rem 0" }}>
            <span className="product-price" style={{ fontSize: "1.6rem" }}>S/ {Number(producto.price).toFixed(2)}</span>
            <span className="product-stock">Stock disponible: {producto.stock} uds.</span>
          </div>

          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
            <input
              type="number"
              min="1"
              max={Math.max(1, producto.stock)}
              value={cantidad}
              onChange={(e) => setCantidad(Math.max(1, Number(e.target.value)))}
              className="search-input"
              style={{ width: "90px" }}
            />
            <Button
              variante="primary"
              onClick={() => onAgregarCarrito(producto, cantidad)}
            >
              🛒 Agregar al carrito
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
