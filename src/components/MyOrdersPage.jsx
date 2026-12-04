import { useState, useEffect } from "react";
import { Navigate, Link } from "react-router-dom";
import { orderService } from "../services/orderService.js";
import Button from "./Button.jsx";

export default function MyOrdersPage({ usuario }) {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!usuario) return;
    let cancelado = false;
    setCargando(true);
    orderService
      .getMyOrders()
      .then((lista) => {
        if (!cancelado) setPedidos(lista);
      })
      .catch((err) => {
        if (!cancelado) {
          setError(err.response?.status === 401
            ? "Sesión expirada o no autorizada (401). Vuelve a ingresar."
            : "Error al cargar tus pedidos.");
        }
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });
    return () => { cancelado = true; };
  }, [usuario]);

  if (!usuario) {
    return <Navigate to="/ingreso" state={{ from: "/mis-pedidos" }} replace />;
  }

  return (
    <section className="api-section">
      <div className="section-header">
        <div>
          <h2>📦 Mis Pedidos ({usuario.username})</h2>
          <p style={{ color: "#94a3b8", fontSize: "0.9rem" }}>
            Historial de compras confirmadas y precios congelados al momento de la compra
          </p>
        </div>
        <Link to="/" className="btn btn-primary" style={{ textDecoration: "none" }}>
          + Nueva compra
        </Link>
      </div>

      {cargando && <div className="skeleton-card" style={{ height: "220px" }}></div>}
      {!cargando && error && <div className="error-box"><span>❌ {error}</span></div>}

      {!cargando && !error && (
        pedidos.length === 0 ? (
          <div className="form-card" style={{ textAlign: "center" }}>
            <p style={{ color: "#94a3b8", marginBottom: "1rem" }}>Aún no has realizado ningún pedido con esta cuenta.</p>
            <Link to="/" className="btn btn-primary" style={{ textDecoration: "none" }}>Ir al catálogo</Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            {pedidos.map((ped) => (
              <div key={ped.id} className="order-card">
                <div className="order-header">
                  <div>
                    <strong>Pedido #{ped.id}</strong>
                    <span style={{ color: "#94a3b8", marginLeft: "0.75rem", fontSize: "0.85rem" }}>
                      {new Date(ped.created_at).toLocaleString("es-PE")}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <span className="status-badge">{ped.status.toUpperCase()}</span>
                    <strong style={{ color: "#fbbf24", fontSize: "1.15rem" }}>Total oficial: S/ {Number(ped.total).toFixed(2)}</strong>
                  </div>
                </div>

                <div className="order-items-list">
                  {ped.items.map((it) => (
                    <div key={it.id} className="order-line">
                      <span>{it.quantity}x <strong>{it.product_name}</strong> (Precio congelado: S/ {Number(it.unit_price).toFixed(2)})</span>
                      <span>S/ {it.subtotal}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </section>
  );
}
