import React, { useEffect, useState } from 'react'
import { api } from '../services/api'
import { getToken } from '../services/auth'

export default function Products() {
  const token = getToken()
  const [items, setItems] = useState([])
  const [form, setForm] = useState({ sku:'', name:'', stock:0, minStock:0 })
  const [q, setQ] = useState('')

  async function load() {
    const res = await api(`/api/products?q=${encodeURIComponent(q)}`, { token })
    setItems(res.items)
  }
  useEffect(()=>{ load() }, [q])

  async function create(e) {
    e.preventDefault()
    const body = { ...form, stock: Number(form.stock), minStock: Number(form.minStock) }
    await api('/api/products', { method:'POST', body, token })
    setForm({ sku:'', name:'', stock:0, minStock:0 })
    load()
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-2">Productos</h2>
      <div className="mb-2">
        <input className="border p-2 rounded" placeholder="Buscar..." value={q} onChange={e=>setQ(e.target.value)} />
      </div>
      <form onSubmit={create} className="flex gap-2 mb-4">
        <input className="border p-2 rounded" placeholder="SKU" value={form.sku} onChange={e=>setForm({...form, sku:e.target.value})} />
        <input className="border p-2 rounded" placeholder="Nombre" value={form.name} onChange={e=>setForm({...form, name:e.target.value})} />
        <input className="border p-2 rounded" placeholder="Stock" type="number" value={form.stock} onChange={e=>setForm({...form, stock:e.target.value})} />
        <input className="border p-2 rounded" placeholder="MinStock" type="number" value={form.minStock} onChange={e=>setForm({...form, minStock:e.target.value})} />
        <button className="border rounded px-4">Crear</button>
      </form>
      <table className="border" cellPadding="6">
        <thead><tr><th>SKU</th><th>Nombre</th><th>Stock</th><th>Min</th></tr></thead>
        <tbody>
          {items.map(p=>(<tr key={p._id}><td>{p.sku}</td><td>{p.name}</td><td>{p.stock}</td><td>{p.minStock}</td></tr>))}
        </tbody>
      </table>
    </div>
  )
}
