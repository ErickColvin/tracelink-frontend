import { useEffect, useMemo, useState } from "react";
import {
  Card,
  Button,
  Table,
  Badge,
  TextInput,
  Modal,
  Label,
  Select,
  Pagination,
  Toast,
  Spinner,
} from "flowbite-react";
import { Plus, Pencil, Trash2, Filter, Check, AlertTriangle, Info } from "lucide-react";
import { api } from "../services/api";
import { getToken } from "../services/auth";

// usa _id -> id -> sku (sirve para DEMO y backend real)
const pid = (p) => p?._id ?? p?.id ?? p?.sku;

export default function Products() {
  const token = getToken();

  // Datos
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // UI: búsqueda/filtros/orden
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all"); // all | low | ok
  const [sort, setSort] = useState({ key: "sku", dir: "asc" }); // sku|name|stock|minStock

  // Paginación
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modales
  const [openForm, setOpenForm] = useState(false);
  thead:[]
  const [openConfirm, setOpenConfirm] = useState(false);
  const [current, setCurrent] = useState(null); // para editar/eliminar

  // Formulario
  const emptyForm = { sku: "", name: "", stock: 0, minStock: 0 };
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");

  // Toasts
  const [toasts, setToasts] = useState([]); // {id, type, text}
  const pushToast = (type, text) =>
    setToasts((t) => [...t, { id: Date.now() + Math.random(), type, text }]);
  const removeToast = (id) => setToasts((t) => t.filter((x) => x.id !== id));

  // ------- API -------
  async function load() {
    try {
      setLoading(true);
      setErr("");
      const res = await api(`/api/products?q=${encodeURIComponent(q)}`, { token });
      setItems(res?.items ?? []);
    } catch (e) {
      setErr("No se pudieron cargar los productos");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);         // al montar
  useEffect(() => { setPage(1); load(); }, [q]); // cuando cambia búsqueda

  async function createOrUpdate() {
    const sku = form.sku.trim();
    const name = form.name.trim();
    const stock = Number(form.stock);
    const minStock = Number(form.minStock);

    if (!sku || !name) return setFormError("SKU y Nombre son obligatorios.");
    if ([stock, minStock].some((n) => Number.isNaN(n) || n < 0))
      return setFormError("Stock y Mín. stock deben ser números ≥ 0.");

    try {
      if (!current) {
        // CREAR
        await api("/api/products", { method: "POST", body: { sku, name, stock, minStock }, token });
        pushToast("success", "Producto creado");
      } else {
        // EDITAR por id (_id/id/sku)
        await api(`/api/products/${encodeURIComponent(pid(current))}`, {
          method: "PUT",
          body: { name, stock, minStock },
          token,
        });
        pushToast("success", "Producto actualizado");
      }
      setOpenForm(false);
      setForm(emptyForm);
      await load();
    } catch (e) {
      setFormError("No se pudo guardar. Revisa SKU duplicado o conexión.");
    }
  }

  async function removeCurrent() {
    try {
      // ELIMINAR por id (_id/id/sku)
      await api(`/api/products/${encodeURIComponent(pid(current))}`, {
        method: "DELETE",
        token,
      });
      pushToast("info", `Eliminado ${current.sku}`);
      setOpenConfirm(false);
      await load();
    } catch (e) {
      pushToast("failure", "No se pudo eliminar");
    }
  }

  // ------- Derivados -------
  const lowStock = (p) => Number(p.stock) <= Number(p.minStock);

  const filtered = useMemo(() => {
    let data = [...items];

    // Filtro status
    if (status === "low") data = data.filter((p) => lowStock(p));
    if (status === "ok") data = data.filter((p) => !lowStock(p));

    // Orden
    data.sort((a, b) => {
      const { key, dir } = sort;
      const va = typeof a[key] === "string" ? a[key].toLowerCase() : a[key];
      const vb = typeof b[key] === "string" ? b[key].toLowerCase() : b[key];
      if (va < vb) return dir === "asc" ? -1 : 1;
      if (va > vb) return dir === "asc" ? 1 : -1;
      return 0;
    });

    return data;
  }, [items, status, sort]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const pageData = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const toggleSort = (key) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }));

  // ------- UI helpers -------
  const HeaderCell = ({ field, children, className = "" }) => (
    <Table.HeadCell
      onClick={() => toggleSort(field)}
      className={`cursor-pointer select-none ${className}`}
      title="Ordenar"
    >
      <div className="flex items-center gap-1">
        {children}
        <span className="text-xs text-gray-400">
          {sort.key === field ? (sort.dir === "asc" ? "▲" : "▼") : ""}
        </span>
      </div>
    </Table.HeadCell>
  );

  const SkeletonRow = () => (
    <tr>
      <td colSpan={5}>
        <div className="animate-pulse h-6 my-2 rounded bg-gray-200 dark:bg-gray-800" />
      </td>
    </tr>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-xl font-semibold">Productos</h2>
            <p className="text-sm text-muted-foreground">
              Catálogo, control de stock y reposiciones
            </p>
          </div>

          <div className="flex flex-col gap-2 md:flex-row md:items-center">
            <div className="flex gap-2">
              <TextInput
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar por SKU o nombre…"
                className="min-w-[240px]"
              />
              <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} icon={Filter}>
                <option value="all">Todos</option>
                <option value="low">Stock bajo</option>
                <option value="ok">Stock OK</option>
              </Select>
            </div>

            <div className="flex gap-2">
              <Select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}>
                {[5, 10, 20, 50].map((n) => <option key={n} value={n}>{n} / pág.</option>)}
              </Select>
              <Button onClick={() => { setCurrent(null); setForm(emptyForm); setFormError(""); setOpenForm(true); }}>
                <Plus size={16} className="mr-1" /> Agregar
              </Button>
            </div>
          </div>
        </div>
        {err && <p className="text-sm text-red-600 mt-2">{err}</p>}
      </Card>

      {/* Tabla */}
      <Card>
        <div className="overflow-x-auto">
          <Table>
            <Table.Head>
              <HeaderCell field="sku">SKU</HeaderCell>
              <HeaderCell field="name">Nombre</HeaderCell>
              <HeaderCell field="stock" className="text-right">Stock</HeaderCell>
              <HeaderCell field="minStock" className="text-right">Mín.</HeaderCell>
              <Table.HeadCell className="text-right">Acciones</Table.HeadCell>
            </Table.Head>

            <Table.Body className="divide-y">
              {loading && (<><SkeletonRow /><SkeletonRow /><SkeletonRow /></>)}

              {!loading && pageData.map((p) => {
                const low = lowStock(p);
                return (
                  <Table.Row key={pid(p)} className="bg-white dark:bg-gray-900">
                    <Table.Cell className="font-medium">{p.sku}</Table.Cell>
                    <Table.Cell>{p.name}</Table.Cell>
                    <Table.Cell className="text-right">
                      <div className="inline-flex items-center gap-2">
                        {p.stock}
                        {low && <Badge color="failure">Bajo</Badge>}
                      </div>
                    </Table.Cell>
                    <Table.Cell className="text-right">{p.minStock}</Table.Cell>
                    <Table.Cell className="text-right space-x-2">
                      <Button size="xs" color="light" onClick={() => { setCurrent(p); setForm(p); setFormError(""); setOpenForm(true); }}>
                        <Pencil size={14} />
                      </Button>
                      <Button size="xs" color="failure" onClick={() => { setCurrent(p); setOpenConfirm(true); }}>
                        <Trash2 size={14} />
                      </Button>
                    </Table.Cell>
                  </Table.Row>
                );
              })}

              {!loading && pageData.length === 0 && (
                <Table.Row>
                  <Table.Cell colSpan={5} className="text-center py-10 text-muted-foreground">
                    No hay resultados
                  </Table.Cell>
                </Table.Row>
              )}
            </Table.Body>
          </Table>
        </div>

        {!loading && Math.ceil(total / pageSize) > 1 && (
          <div className="flex justify-end mt-4">
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        )}
      </Card>

      {/* Modal crear/editar */}
      <Modal show={openForm} onClose={() => setOpenForm(false)}>
        <Modal.Header>{current ? "Editar producto" : "Nuevo producto"}</Modal.Header>
        <Modal.Body>
          {formError && (
            <p className="text-sm text-red-600 bg-red-50 dark:bg-red-950/40 p-2 rounded mb-2">
              {formError}
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="sku" value="SKU" />
              <TextInput
                id="sku"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                placeholder="SKU-123"
                disabled={!!current} // no cambiar SKU al editar
              />
            </div>
            <div>
              <Label htmlFor="name" value="Nombre" />
              <TextInput
                id="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Nombre del producto"
              />
            </div>
            <div>
              <Label htmlFor="stock" value="Stock" />
              <TextInput
                id="stock"
                type="number"
                min={0}
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="minStock" value="Mín. stock" />
              <TextInput
                id="minStock"
                type="number"
                min={0}
                value={form.minStock}
                onChange={(e) => setForm({ ...form, minStock: e.target.value })}
              />
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button onClick={createOrUpdate}>Guardar</Button>
          <Button color="light" onClick={() => setOpenForm(false)}>Cancelar</Button>
        </Modal.Footer>
      </Modal>

      {/* Confirmación eliminar */}
      <Modal show={openConfirm} onClose={() => setOpenConfirm(false)}>
        <Modal.Header>Eliminar producto</Modal.Header>
        <Modal.Body>
          ¿Seguro que deseas eliminar <strong>{current?.sku}</strong>?
        </Modal.Body>
        <Modal.Footer>
          <Button color="failure" onClick={removeCurrent}>Eliminar</Button>
          <Button color="light" onClick={() => setOpenConfirm(false)}>Cancelar</Button>
        </Modal.Footer>
      </Modal>

      {/* Toasts */}
      <div className="fixed right-4 top-4 z-50 space-y-2">
        {toasts.map((t) => (
          <Toast key={t.id} onDismiss={() => removeToast(t.id)}>
            <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg
                            bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-300">
              {t.type === "success" ? <Check size={16} /> :
               t.type === "info"    ? <Info size={16} />  :
                                      <AlertTriangle size={16} />}
            </div>
            <div className="ml-3 text-sm font-normal">{t.text}</div>
            <Toast.Toggle />
          </Toast>
        ))}
      </div>
    </div>
  );
}