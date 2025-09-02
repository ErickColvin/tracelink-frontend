import { useEffect, useState } from "react";
import { Card, Button, TextInput, Badge, Spinner } from "flowbite-react";
import { api } from "../services/api";
import { getToken } from "../services/auth";

export default function Dashboard() {
  const [query, setQuery] = useState("");
  const [data, setData] = useState({ products: [], packages: [] });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const token = getToken();

  async function go() {
    try {
      setLoading(true);
      setErr("");
      const res = await api(`/api/search?term=${encodeURIComponent(query)}`, { token });
      setData(res);
    } catch {
      setErr("No se pudo obtener resultados.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { go(); }, []);

  const statusColor = (s = "") =>
    ({ received: "info", in_stock: "success", dispatched: "warning",
       delivered: "purple", returned: "failure" }[s] || "gray");

  return (
    <div className="space-y-6">
      {/* Barra de búsqueda */}
      <Card>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-semibold">Búsqueda rápida</h2>
            <p className="text-sm text-muted-foreground">
              Encuentra productos o paquetes por código, SKU o nombre
            </p>
          </div>
          <div className="flex gap-2">
            <TextInput
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && go()}
              placeholder="Producto/paquete…"
            />
            <Button onClick={go} disabled={loading}>
              {loading ? <Spinner size="sm" /> : "Buscar"}
            </Button>
          </div>
        </div>
        {err && <p className="text-sm text-red-600 mt-2">{err}</p>}
      </Card>

      {/* Listados */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Productos */}
        <Card>
          <h3 className="font-semibold mb-2">Productos</h3>

          {loading ? (
            <div className="py-6 flex justify-center"><Spinner /></div>
          ) : data.products.length ? (
            <ul className="space-y-2">
              {data.products.map((p) => (
                <li key={p._id} className="flex items-center justify-between">
                  <span className="truncate">{p.sku} — {p.name}</span>
                  <Badge color={p.stock <= p.minStock ? "failure" : "gray"}>
                    {p.stock}/{p.minStock}
                  </Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">Sin resultados</p>
          )}
        </Card>

        {/* Paquetes */}
        <Card>
          <h3 className="font-semibold mb-2">Paquetes</h3>

          {loading ? (
            <div className="py-6 flex justify-center"><Spinner /></div>
          ) : data.packages.length ? (
            <ul className="space-y-2">
              {data.packages.map((x) => (
                <li key={x._id} className="flex items-center justify-between">
                  <span className="truncate">{x.code} — {x.product?.name || "—"}</span>
                  <Badge color={statusColor(x.status)} className="capitalize">
                    {x.status?.replace("_", " ") || "—"}
                  </Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">Sin resultados</p>
          )}
        </Card>
      </div>
    </div>
  );
}