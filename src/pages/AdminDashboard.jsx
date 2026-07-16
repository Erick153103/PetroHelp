import { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import client from "../api/client";
import { useAuth } from "../context/AuthContext";

const ESTADO_COLORS = { abierto: "#fb2e2f", en_proceso: "#e08a1e", cerrado: "#1f9d63" };
const PRIORIDAD_COLORS = { alta: "#fb2e2f", media: "#e08a1e", baja: "#b4b4ba" };

function StatCard({ label, value, accent }) {
  return (
    <div className="bg-surface border border-border rounded-lg p-5">
      <p className="text-xs font-mono uppercase tracking-wide text-muted mb-2">
        {label}
      </p>
      <p
        className="font-display text-4xl font-semibold"
        style={{ color: accent || "#1a1a1a" }}
      >
        {value}
      </p>
    </div>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client
      .get("/tickets/")
      .then((res) => setTickets(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-muted">Cargando…</p>;

  const total = tickets.length;
  const abiertos = tickets.filter((t) => t.estado === "abierto").length;
  const enProceso = tickets.filter((t) => t.estado === "en_proceso").length;
  const cerrados = tickets.filter((t) => t.estado === "cerrado").length;

  const porEstado = [
    { name: "Abierto", value: abiertos, key: "abierto" },
    { name: "En proceso", value: enProceso, key: "en_proceso" },
    { name: "Cerrado", value: cerrados, key: "cerrado" },
  ].filter((d) => d.value > 0);

  const porDepartamento = Object.values(
    tickets.reduce((acc, t) => {
      const key = t.departamento_nombre || "Sin depto";
      acc[key] = acc[key] || { departamento: key, cantidad: 0 };
      acc[key].cantidad += 1;
      return acc;
    }, {})
  );

  const porPrioridad = [
    { name: "Alta", value: tickets.filter((t) => t.prioridad === "alta").length, key: "alta" },
    { name: "Media", value: tickets.filter((t) => t.prioridad === "media").length, key: "media" },
    { name: "Baja", value: tickets.filter((t) => t.prioridad === "baja").length, key: "baja" },
  ].filter((d) => d.value > 0);

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-ink tracking-wide mb-1">
        Dashboard
      </h1>
      <p className="text-sm text-muted mb-6">
        {user?.rol === "admin_global"
          ? "Vista global de todos los departamentos"
          : `Vista de ${user?.departamento_nombre || "tu departamento"}`}
      </p>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <StatCard label="Total" value={total} />
        <StatCard label="Abiertos" value={abiertos} accent="#fb2e2f" />
        <StatCard label="En proceso" value={enProceso} accent="#e08a1e" />
        <StatCard label="Cerrados" value={cerrados} accent="#1f9d63" />
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-surface border border-border rounded-lg p-5">
          <p className="text-xs font-mono uppercase tracking-wide text-muted mb-4">
            Tickets por estado
          </p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={porEstado}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
              >
                {porEstado.map((d) => (
                  <Cell key={d.key} fill={ESTADO_COLORS[d.key]} stroke="none" />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "#ffffff",
                  border: "1px solid #e7e7ea",
                  borderRadius: 8,
                  color: "#1a1a1a",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-surface border border-border rounded-lg p-5">
          <p className="text-xs font-mono uppercase tracking-wide text-muted mb-4">
            Tickets por prioridad
          </p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={porPrioridad}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
              >
                {porPrioridad.map((d) => (
                  <Cell key={d.key} fill={PRIORIDAD_COLORS[d.key]} stroke="none" />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "#ffffff",
                  border: "1px solid #e7e7ea",
                  borderRadius: 8,
                  color: "#1a1a1a",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {user?.rol === "admin_global" && (
        <div className="bg-surface border border-border rounded-lg p-5">
          <p className="text-xs font-mono uppercase tracking-wide text-muted mb-4">
            Tickets por departamento
          </p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={porDepartamento}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e7e7ea" />
              <XAxis dataKey="departamento" stroke="#8a8a90" fontSize={12} />
              <YAxis stroke="#8a8a90" fontSize={12} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  background: "#ffffff",
                  border: "1px solid #e7e7ea",
                  borderRadius: 8,
                  color: "#1a1a1a",
                }}
              />
              <Bar dataKey="cantidad" fill="#fb2e2f" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
