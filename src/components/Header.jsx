import { Link, NavLink } from "react-router-dom";

export default function Header({ totalCarrito, usuario, onLogout }) {
  return (
    <header className="main-header">
      <div className="logo">
        <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <span role="img" aria-label="claqueta">🎬</span>
          <h1>CineCentral</h1>
        </Link>
      </div>

      <nav className="main-nav" style={{ flexWrap: "wrap" }}>
        <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? "nav-active" : ""}`}>
          Catálogo
        </NavLink>

        <NavLink to="/mis-pedidos" className={({ isActive }) => `nav-link ${isActive ? "nav-active" : ""}`}>
          Mis pedidos {usuario ? "" : "🔒"}
        </NavLink>

        <Link to="/carrito" className="fav-badge" style={{ textDecoration: "none" }}>
          🛒 Carrito: {totalCarrito}
        </Link>

        {usuario ? (
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <span className="user-pill">👤 Hola, {usuario.first_name || usuario.username}</span>
            <button onClick={onLogout} className="btn-logout">
              Salir
            </button>
          </div>
        ) : (
          <Link to="/ingreso" className="btn-login-nav">
            Ingresar
          </Link>
        )}
      </nav>
    </header>
  );
}
