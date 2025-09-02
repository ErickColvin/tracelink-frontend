import React, { useEffect, useState } from 'react'
import { api } from '../services/api'
import { getToken } from '../services/auth'

export default function Packages() {
  const token = getToken()
  const [items, setItems] = useState([])
  const [q, setQ] = useState('')
  const [form, setForm] = useState({ code:'', productId:'', status:'received' })
  const [products, setProducts] = useState([])

  async function load() {
    const res = await api(`/api/packages?q=${encodeURIComponent(q)}`, { token })
    setItems(res.items)
  }
  async function loadProducts() {
    const res = await api('/api/products', { token })
    setProducts(res.items)
  }
  useEffect(()=>{ load(); loadProducts(); }, [q])

  async function create(e) {
    e.preventDefault()
    await api('/api/packages', { method:'POST', body: form, token })
    setForm({ code:'', productId:'', status:'received' })
    load()
  }

  async function updateStatus(id, status) {
    await api(`/api/packages/${id}/status`, { method:'PATCH', body:{ status }, token })
    load()
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-2">Paquetes</h2>
      <div className="mb-2">
        <input className="border p-2 rounded" placeholder="Buscar por código..." value={q} onChange={e=>setQ(e.target.value)} />
      </div>
      <form onSubmit={create} className="flex gap-2 mb-4">
        <input className="border p-2 rounded" placeholder="Código" value={form.code} onChange={e=>setForm({...form, code:e.target.value})} />
        <select className="border p-2 rounded" value={form.productId} onChange={e=>setForm({...form, productId:e.target.value})}>
          <option value="">Producto…</option>
          {products.map(p=>(<option key={p._id} value={p._id}>{p.name}</option>))}
        </select>
        <select className="border p-2 rounded" value={form.status} onChange={e=>setForm({...form, status:e.target.value})}>
          {['received','in_stock','dispatched','delivered','returned'].map(s=>(<option key={s} value={s}>{s}</option>))}
        </select>
        <button className="border rounded px-4">Crear</button>
      </form>

      <table className="border" cellPadding="6">
        <thead><tr><th>Código</th><th>Producto</th><th>Estado</th><th>Acciones</th></tr></thead>
        <tbody>
          {items.map(x=>(
            <tr key={x._id}>
              <td>{x.code}</td>
              <td>{x.product?.name}</td>
              <td>{x.status}</td>
              <td>
                {['received','in_stock','dispatched','delivered','returned'].map(s=>(
                  <button key={s} onClick={()=>updateStatus(x._id, s)} className="border rounded px-2 py-1 mr-1">{s}</button>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
