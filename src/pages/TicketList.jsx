import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/client";
import { PriorityBar, EstadoBadge, PrioridadBadge } from "../components/Badges";

export default function TicketList() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    cargarTickets();
  }, []);

  function cargarTickets() {
    setLoading(true);
    client
      .get("/tickets/")
      .then((res) => setTickets(res.data))
      .catch(() => setError("No se pudieron cargar los tickets."))
      .finally(() => setLoading(false));
  }

  const filtrados = tickets.filter(
    (t) =>
      t.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
      t.estacion_nombre?.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink tracking-wide">
            Tickets
          </h1>
          <p className="text-sm text-muted mt-1">
            {loading ? "Cargando…" : `${filtrados.length} ticket(s) visibles para tu rol`}
          </p>
        </div>
        <Link
          to="/tickets/nuevo"
          className="bg-ph-red text-surface-alt font-semibold text-sm px-4 py-2.5 rounded-md hover:bg-ph-red/90 transition-colors"
        >
          + Nuevo ticket
        </Link>
      </div>

      <input
        type="text"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        placeholder="Buscar por título o estación…"
        className="w-full bg-surface border border-border rounded-md px-3.5 py-2.5 text-sm text-ink placeholder-muted/50 mb-5 focus:outline-none focus:ring-2 focus:ring-ph-red/50"
      />

      {error && <p className="text-ph-red text-sm mb-4">{error}</p>}

      {!loading && filtrados.length === 0 && (
        <div className="bg-surface border border-border rounded-lg p-10 text-center">
          <p className="text-ink-soft font-medium">No hay tickets que mostrar.</p>
          <p className="text-muted text-sm mt-1">
            Crea uno nuevo o ajusta tu búsqueda.
          </p>
        </div>
      )}

      <div className="space-y-2">
        {filtrados.map((ticket) => (
          <Link
            key={ticket.id}
            to={`/tickets/${ticket.id}`}
            className="flex items-stretch gap-4 bg-surface border border-border rounded-lg px-4 py-3.5 hover:border-border hover:bg-surface-alt transition-colors"
          >
            <PriorityBar prioridad={ticket.prioridad} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-muted">
                  #{ticket.id}
                </span>
                <h3 className="font-medium text-ink truncate">
                  {ticket.titulo}
                </h3>
              </div>
              <p className="text-xs text-muted mt-1">
                {ticket.estacion_nombre} · {ticket.departamento_nombre} · creado por{" "}
                {ticket.creado_por_nombre}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <PrioridadBadge prioridad={ticket.prioridad} />
              <EstadoBadge estado={ticket.estado} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
