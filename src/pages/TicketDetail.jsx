import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import client from "../api/client";
import { EstadoBadge, PrioridadBadge } from "../components/Badges";

const ESTADOS = ["abierto", "en_proceso", "cerrado"];

export default function TicketDetail() {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [comentario, setComentario] = useState("");
  const [error, setError] = useState("");
  const [estadoError, setEstadoError] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    cargar();
  }, [id]);

  function cargar() {
    client
      .get(`/tickets/${id}/`)
      .then((res) => setTicket(res.data))
      .catch(() => setError("No se pudo cargar este ticket, o no tienes acceso a él."));
  }

  async function cambiarEstado(nuevoEstado) {
    setEstadoError("");
    try {
      await client.patch(`/tickets/${id}/`, { estado: nuevoEstado });
      cargar();
    } catch (err) {
      const detail =
        err.response?.data?.non_field_errors?.[0] ||
        err.response?.data?.detail ||
        "No se pudo cambiar el estado.";
      setEstadoError(detail);
    }
  }

  async function enviarComentario(e) {
    e.preventDefault();
    if (!comentario.trim()) return;
    setEnviando(true);
    try {
      await client.post("/comentarios/", { ticket: id, comentario });
      setComentario("");
      cargar();
    } catch {
      setError("No se pudo agregar el comentario.");
    } finally {
      setEnviando(false);
    }
  }

  if (error) {
    return (
      <div className="bg-surface border border-border rounded-lg p-8 text-center">
        <p className="text-ph-red font-medium">{error}</p>
        <Link to="/" className="text-ph-red text-sm mt-3 inline-block hover:underline">
          ← Volver a la lista
        </Link>
      </div>
    );
  }

  if (!ticket) {
    return <p className="text-muted">Cargando…</p>;
  }

  return (
    <div className="max-w-3xl">
      <Link
        to="/"
        className="text-xs text-muted hover:text-ph-red font-mono uppercase tracking-wide"
      >
        ← Volver
      </Link>

      <div className="flex items-start justify-between mt-3 mb-1">
        <h1 className="font-display text-2xl font-semibold text-ink">
          #{ticket.id} — {ticket.titulo}
        </h1>
      </div>

      <div className="flex items-center gap-2 mb-6">
        <PrioridadBadge prioridad={ticket.prioridad} />
        <EstadoBadge estado={ticket.estado} />
        <span className="text-xs text-muted font-mono">
          {ticket.estacion_nombre} · {ticket.departamento_nombre}
        </span>
      </div>

      <div className="bg-surface border border-border rounded-lg p-5 mb-6">
        <p className="text-ink-soft leading-relaxed">{ticket.descripcion}</p>
        <p className="text-xs text-muted mt-4 font-mono">
          Creado por {ticket.creado_por_nombre} el{" "}
          {new Date(ticket.fecha_registro).toLocaleString("es-MX")}
        </p>
      </div>

      {/* Cambiar estado */}
      <div className="mb-6">
        <p className="text-xs font-mono uppercase tracking-wide text-muted mb-2">
          Cambiar estado
        </p>
        <div className="flex gap-2">
          {ESTADOS.map((estado) => (
            <button
              key={estado}
              onClick={() => cambiarEstado(estado)}
              disabled={ticket.estado === estado}
              className={`px-3.5 py-2 rounded-md text-sm font-medium capitalize border transition-colors ${
                ticket.estado === estado
                  ? "bg-border border-border text-muted cursor-default"
                  : "border-ph-red-dark/40 text-ph-red-dark hover:bg-ph-red-dark/10"
              }`}
            >
              {estado.replace("_", " ")}
            </button>
          ))}
        </div>
        {estadoError && (
          <p className="text-ph-red text-sm mt-2">{estadoError}</p>
        )}
      </div>

      {/* Comentarios */}
      <div className="mb-6">
        <p className="text-xs font-mono uppercase tracking-wide text-muted mb-3">
          Seguimiento ({ticket.comentarios?.length || 0})
        </p>
        <div className="space-y-3 mb-4">
          {ticket.comentarios?.length === 0 && (
            <p className="text-sm text-muted italic">
              Aún no hay comentarios de seguimiento.
            </p>
          )}
          {ticket.comentarios?.map((c) => (
            <div
              key={c.id}
              className="bg-surface border border-border rounded-md p-3.5"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-ink">
                  {c.usuario_nombre}
                </span>
                <span className="text-xs text-muted font-mono">
                  {new Date(c.fecha).toLocaleString("es-MX")}
                </span>
              </div>
              <p className="text-sm text-ink-soft">{c.comentario}</p>
            </div>
          ))}
        </div>
        <form onSubmit={enviarComentario} className="flex gap-2">
          <input
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
            placeholder="Escribe un comentario de seguimiento…"
            className="flex-1 bg-surface-alt border border-border rounded-md px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-ph-red/50"
          />
          <button
            disabled={enviando}
            className="bg-ph-red text-surface-alt font-semibold text-sm px-4 rounded-md hover:bg-ph-red/90 transition-colors disabled:opacity-50"
          >
            Enviar
          </button>
        </form>
      </div>

      {/* Historial */}
      <div>
        <p className="text-xs font-mono uppercase tracking-wide text-muted mb-3">
          Historial de cambios
        </p>
        {ticket.historial?.length === 0 && (
          <p className="text-sm text-muted italic">Sin cambios de estado todavía.</p>
        )}
        <div className="space-y-2">
          {ticket.historial?.map((h) => (
            <div key={h.id} className="flex items-center gap-2 text-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-ph-red-dark shrink-0" />
              <span className="text-ink-soft">
                <span className="capitalize">{h.estado_anterior.replace("_", " ")}</span>
                {" → "}
                <span className="capitalize font-medium">
                  {h.estado_nuevo.replace("_", " ")}
                </span>
              </span>
              <span className="text-xs text-muted font-mono ml-auto">
                {new Date(h.fecha).toLocaleString("es-MX")}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
