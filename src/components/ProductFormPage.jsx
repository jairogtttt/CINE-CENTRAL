import { useState, useEffect } from "react";
import { productService } from "../services/productService.js";
import { categoryService } from "../services/categoryService.js";
import Button from "./Button.jsx";

export default function ProductFormPage({ productoEditar, onGuardadoExitoso, onCancelar }) {
  const esEdicion = Boolean(productoEditar);

  const [name, setName] = useState(productoEditar ? productoEditar.name : "");
  const [description, setDescription] = useState(productoEditar ? productoEditar.description : "");
  const [price, setPrice] = useState(productoEditar ? productoEditar.price : "");
  const [stock, setStock] = useState(productoEditar ? productoEditar.stock : 10);
  const [image, setImage] = useState(productoEditar ? productoEditar.image : "");
  const [categoryId, setCategoryId] = useState(
    productoEditar && productoEditar.category ? String(productoEditar.category.id) : ""
  );

  const [categorias, setCategorias] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const [erroresApi, setErroresApi] = useState(null);

  useEffect(() => {
    let cancelado = false;
    categoryService.getAll().then((lista) => {
      if (!cancelado) {
        setCategorias(lista);
        if (!esEdicion && lista.length > 0 && !categoryId) {
          setCategoryId(String(lista[0].id));
        }
      }
    });
    return () => { cancelado = true; };
  }, [esEdicion]);

  const manejarSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setErroresApi(null);

    const payload = {
      name,
      description,
      price: price || null,
      stock: Number(stock),
      image,
      category_id: categoryId ? Number(categoryId) : null,
    };

    try {
      if (esEdicion) {
        await productService.update(productoEditar.id, payload);
        onGuardadoExitoso(`✏️ Producto "${name}" actualizado correctamente`);
      } else {
        await productService.create(payload);
        onGuardadoExitoso(`✅ Producto "${name}" agregado al catálogo`);
      }
    } catch (err) {
      if (err.response && err.response.data) {
        setErroresApi(err.response.data);
      } else {
        setErroresApi({ general: ["Error de red al guardar el producto."] });
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="api-section">
      <div className="form-card">
        <div className="section-header">
          <h2>{esEdicion ? `Editar Producto #${productoEditar.id}` : "Registrar Nuevo Producto"}</h2>
          <Button variante="secondary" onClick={onCancelar}>
            ← Volver al catálogo
          </Button>
        </div>

        {erroresApi && (
          <div className="validation-box">
            <strong>⚠️ Revisa los campos del formulario:</strong>
            <ul>
              {Object.entries(erroresApi).map(([campo, msgs]) => (
                <li key={campo}>
                  <strong>{campo}:</strong> {Array.isArray(msgs) ? msgs.join(", ") : String(msgs)}
                </li>
              ))}
            </ul>
          </div>
        )}

        <form onSubmit={manejarSubmit} className="api-form">
          <div className="form-group">
            <label>Nombre del producto:</label>
            <input
              type="text"
              className="search-input"
              placeholder="Ej. Casco Coleccionable Star Wars"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Categoría (cargada desde API):</label>
            <select
              className="search-input"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">-- Seleccionar categoría --</option>
              {categorias.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Descripción:</label>
            <input
              type="text"
              className="search-input"
              placeholder="Detalle breve del producto..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Precio (S/):</label>
              <input
                type="number"
                step="0.01"
                className="search-input"
                placeholder="99.90"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Existencias (Stock):</label>
              <input
                type="number"
                className="search-input"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label>URL de la imagen:</label>
            <input
              type="url"
              className="search-input"
              placeholder="https://images.unsplash.com/..."
              value={image}
              onChange={(e) => setImage(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
            <Button type="submit" variante="primary">
              {enviando ? "Guardando..." : esEdicion ? "Guardar Cambios" : "Publicar en Catálogo"}
            </Button>
            <Button type="button" variante="secondary" onClick={onCancelar}>
              Cancelar
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
