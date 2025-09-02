import { useEffect, useState, useMemo } from "react";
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
      setLoading(true); setErr("");
      const res = await api(`/api/search?term=${encodeURIComponent(query)}`, { token });
      setData(res);
    } catch {
      setErr("No se pudo obtener resultados.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { go(); }, []);

  const lowStock = (p) => Number(p.stock) <= Number(p.minStock);
  const lowCount = useMemo(() => data.products.filter(lowStock).length, [data.products]);

  return (
    <div className="min-h-[calc(100vh-56px)] bg-gradient-to-b from-muted/40 to-transparent rounded-2xl p-1">
      <div className="space-y-6">
        {/* Buscador */}
        <Card>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-semibold">Búsqueda rápida</h2>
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
                className="min-w-[280px]"
              />
              <Button onClick={go} disabled={loading}>
                {loading ? <Spinner size="sm" /> : "Buscar"}
              </Button>
            </div>
          </div>
          {err && <p className="text-sm text-red-600 mt-2">{err}</p>}
        </Card>

        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <p className="text-sm text-muted-foreground">Productos totales</p>
            <p className="text-2xl font-semibold">{data.products.length}</p>
          </Card>
          <Card>
            <p className="text-sm text-muted-foreground">Stock bajo</p>
            <p className="text-2xl font-semibold">{lowCount}</p>
          </Card>
          <Card>
            <p className="text-sm text-muted-foreground">Paquetes</p>
            <p className="text-2xl font-semibold">{data.packages.length}</p>
          </Card>
        </div>

        {/* Listados */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <h3 className="font-semibold mb-2">Productos</h3>
            {loading ? (
              <div className="py-6 flex justify-center"><Spinner /></div>
            ) : data.products.length ? (
              <ul className="divide-y">
                {data.products.map((p) => (
                  <li key={p._id ?? p.sku} className="py-3 flex items-center justify-between">
                    <div className="truncate">
                      <span className="font-medium">{p.sku}</span>
                      <span className="mx-2 text-muted-foreground">—</span>
                      <span className="truncate">{p.name}</span>
                    </div>
                    <Badge color={lowStock(p) ? "failure" : "gray"}>
                      {p.stock}/{p.minStock}
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">Sin resultados</p>
            )}
          </Card>

          <Card>
            <h3 className="font-semibold mb-2">Paquetes</h3>
            {loading ? (
              <div className="py-6 flex justify-center"><Spinner /></div>
            ) : data.packages.length ? (
              <ul className="divide-y">
                {data.packages.map((x) => (
                  <li key={x._id ?? x.code} className="py-3 flex items-center justify-between">
                    <div className="truncate">
                      <span className="font-medium">{x.code}</span>
                      <span className="mx-2 text-muted-foreground">—</span>
                      <span className="truncate">{x.product?.name ?? "—"}</span>
                    </div>
                    <Badge className="capitalize">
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
    </div>
  );
}