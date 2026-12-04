import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { orderService } from "../services/orderService.js";
import Button from "./Button.jsx";

export default function CartPage({ carrito, usuario, onCambiarCantidad, onQuitarItem, onVaciarCarrito, onPedidoCreado }) {
  const [confirmando, setConfirmando] = useState(false);
  const [errorPedido, setErrorPedido] = useState("");
  const navigate = useNavigate();

  const totalProvisional = carrito.reduce(
    (acc, item) => acc + Number(item.price) * item.quantity,
    0
  );

  const manejarConfirmarPedido = async () => {
    if (!usuario) {
      navigate("/ingreso", { state: { from: "/carrito" } });
      return;
    }

    setConfirmando(true);
    setErrorPedido("");

    try {
      const lineas = carrito.map((item) => ({
        product_id: item.id,
        quantity: item.quantity,
      }));
      const pedidoCreado = await orderService.createOrder(lineas);
      onVaciarCarrito();
      onPedidoCreado(pedidoCreado);
      navigate("/mis-pedidos");
    } catch (err) {
      const detalle = err.response?.data?.detail || "No se pudo procesar el pedido en el servidor.";
      setErrorPedido(detalle);
    } finally {
      setConfirmando(false);
    }
  };

  return (
    <section className="api-section">
      <div className="section-header">
        <h2>🛒 Tu Carrito de Compras</h2>
        <Link to="/" className="btn btn-secondary" style={{ textDecoration: "none" }}>
          ← Seguir comprando
        </Link>
      </div>

      {errorPedido && (
        <div className="error-box" style={{ marginBottom: "1.25rem" }}>
          <span>❌ {errorPedido}</span>
        </div>
      )}

      {carrito.length === 0 ? (
        <div className="form-card" style={{ textAlign: "center" }}>
          <p style={{ color: "#94a3b8", marginBottom: "1rem" }}>Tu carrito está vacío actualmente.</p>
          <Link to="/" className="btn btn-primary" style={{ textDecoration: "none" }}>
            Explorar productos
          </Link>
        </div>
      ) : (
        <div className="table-wrapper" style={{ padding: "1.5rem" }}>
          <table className="api-table">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Precio Unit.</th>
                <th>Cantidad</th>
                <th>Subtotal</th>
                <th>Quitar</th>
              </tr>
            </thead>
            <tbody>
              {carrito.map((item) => (
                <tr key={item.id}>
                  <td style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <img src={item.image} alt={item.name} style={{ width: "48px", height: "48px", borderRadius: "8px", objectFit: "cover" }} />
                    <strong>{item.name}</strong>
                  </td>
                  <td>S/ {Number(item.price).toFixed(2)}</td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                      <button className="btn-qty" onClick={() => onCambiarCantidad(item.id, item.quantity - 1)}>-</button>
                      <span style={{ minWidth: "24px", textAlign: "center", fontWeight: "700" }}>{item.quantity}</span>
                      <button className="btn-qty" onClick={() => onCambiarCantidad(item.id, item.quantity + 1)}>+</button>
                    </div>
                  </td>
                  <td><strong>S/ {(Number(item.price) * item.quantity).toFixed(2)}</strong></td>
                  <td>
                    <button className="btn-delete" onClick={() => onQuitarItem(item.id)}>Quitar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="cart-summary-box">
            <div>
              <p style={{ fontSize: "1.35rem", fontWeight: "800", color: "#fbbf24" }}>
                Total provisional: S/ {totalProvisional.toFixed(2)}
              </p>
              <p style={{ fontSize: "0.85rem", color: "#94a3b8", marginTop: "0.25rem" }}>
                ℹ️ Este monto es <strong>provisional</strong> en el navegador; el servidor recalculará el total oficial y validará las existencias al confirmar.
              </p>
            </div>

            <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
              <Button variante="secondary" onClick={onVaciarCarrito}>Vaciar carrito</Button>
              <Button variante="primary" onClick={manejarConfirmarPedido}>
                {confirmando
                  ? "Confirmando en servidor..."
                  : usuario
                  ? "✅ Confirmar Pedido"
                  : "🔒 Ingresar para confirmar"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
