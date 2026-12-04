import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { authService } from "../services/authService.js";
import Button from "./Button.jsx";

export default function LoginPage({ onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [cargando, setCargando] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const navigate = useNavigate();
  const location = useLocation();
  const destino = location.state?.from || "/";

  const manejarSubmit = async (e) => {
    e.preventDefault();
    setCargando(true);
    setErrorMsg("");

    try {
      const data = await authService.login(username, password);
      onLoginSuccess(data.user, data.token);
      navigate(destino, { replace: true });
    } catch (err) {
      const serverData = err.response?.data;
      if (serverData?.non_field_errors) {
        setErrorMsg(serverData.non_field_errors.join(" "));
      } else if (serverData) {
        setErrorMsg("Completa usuario y contraseña válidos.");
      } else {
        setErrorMsg("No se pudo conectar con el servidor de autenticación.");
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <section className="api-section">
      <div className="form-card" style={{ maxWidth: "460px" }}>
        <div className="section-header">
          <h2>Iniciar Sesión en CineCentral</h2>
        </div>

        {location.state?.from && (
          <div className="info-banner">
            🔒 Inicia sesión para acceder a <strong>{location.state.from}</strong>.
          </div>
        )}

        {errorMsg && (
          <div className="validation-box" style={{ borderColor: "#ef4444", color: "#fecaca", background: "rgba(239,68,68,0.15)" }}>
            ❌ {errorMsg}
          </div>
        )}

        <form onSubmit={manejarSubmit} className="api-form">
          <div className="form-group">
            <label>Usuario:</label>
            <input
              type="text"
              className="search-input"
              placeholder="Ej. cliente_ana"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Contraseña:</label>
            <input
              type="password"
              className="search-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <Button type="submit" variante="primary">
            {cargando ? "Verificando credenciales..." : "Ingresar a mi cuenta"}
          </Button>
        </form>
      </div>
    </section>
  );
}
