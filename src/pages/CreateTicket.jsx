import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import client from "../api/client";

export default function CreateTicket() {
  const [categorias, setCategorias] = useState([]);
  const [estaciones, setEstaciones] = useState([]);
  const [form, setForm] = useState({
    titulo: "",
    descripcion: "",
    categoria: "",
    estacion: "",
    prioridad: "media",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    client.get("/categorias/").then((res) => setCategorias(res.data));
    client.get("/estaciones/").then((res) => setEstaciones(res.data));
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await client.post("/tickets/", {
        ...form,
        categoria: Number(form.categoria),
        estacion: Number(form.estacion),
      });
      navigate(`/tickets/${res.data.id}`);
    } catch (err) {
      const detail =
        err.response?.data?.detail ||
        Object.values(err.response?.data || {})[0] ||
        "No se pudo crear el ticket. Revisa los campos.";
      setError(Array.isArray(detail) ? detail[0] : detail);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl font-semibold text-ink tracking-wide mb-1">
        Nuevo ticket
      </h1>
      <p className="text-sm text-muted mb-6">
        Se enrutará automáticamente al departamento correcto según la categoría.
      </p>

      <form
        onSubmit={handleSubmit}
        className="bg-surface border border-border rounded-lg p-6 space-y-5"
      >
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-muted mb-2">
            Título
          </label>
          <input
            name="titulo"
            value={form.titulo}
            onChange={handleChange}
            required
            className="w-full bg-surface-alt border border-border rounded-md px-3.5 py-2.5 text-ink focus:outline-none focus:ring-2 focus:ring-ph-red/50"
            placeholder="Ej. No enciende la caja registradora"
          />
        </div>

        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-muted mb-2">
            Descripción
          </label>
          <textarea
            name="descripcion"
            value={form.descripcion}
            onChange={handleChange}
            required
            rows={4}
            className="w-full bg-surface-alt border border-border rounded-md px-3.5 py-2.5 text-ink focus:outline-none focus:ring-2 focus:ring-ph-red/50"
            placeholder="Describe el problema con el mayor detalle posible…"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wide text-muted mb-2">
              Categoría
            </label>
            <select
              name="categoria"
              value={form.categoria}
              onChange={handleChange}
              required
              className="w-full bg-surface-alt border border-border rounded-md px-3.5 py-2.5 text-ink focus:outline-none focus:ring-2 focus:ring-ph-red/50"
            >
              <option value="">Selecciona…</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre} ({c.departamento_nombre})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wide text-muted mb-2">
              Estación
            </label>
            <select
              name="estacion"
              value={form.estacion}
              onChange={handleChange}
              required
              className="w-full bg-surface-alt border border-border rounded-md px-3.5 py-2.5 text-ink focus:outline-none focus:ring-2 focus:ring-ph-red/50"
            >
              <option value="">Selecciona…</option>
              {estaciones.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-muted mb-2">
            Prioridad
          </label>
          <div className="flex gap-2">
            {["baja", "media", "alta"].map((p) => (
              <button
                type="button"
                key={p}
                onClick={() => setForm({ ...form, prioridad: p })}
                className={`flex-1 py-2 rounded-md text-sm font-medium capitalize border transition-colors ${
                  form.prioridad === p
                    ? "bg-ph-red/15 border-ph-red text-ph-red"
                    : "border-border text-muted hover:border-ph-red/40"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="text-ph-red text-sm">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-ph-red text-surface-alt font-semibold rounded-md py-2.5 hover:bg-ph-red/90 transition-colors disabled:opacity-50"
        >
          {loading ? "Creando…" : "Crear ticket"}
        </button>
      </form>
    </div>
  );
}
