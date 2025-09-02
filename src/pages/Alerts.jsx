import React, { useEffect, useState } from 'react'
import { api } from '../services/api'
import { getToken } from '../services/auth'

export default function Alerts() {
  const token = getToken()
  const [items, setItems] = useState([])

  async function load() {
    const res = await api('/api/notifications', { token })
    setItems(res.items)
  }
  useEffect(()=>{ load() }, [])

  async function markRead(id) {
    await api(`/api/notifications/${id}/read`, { method:'PATCH', token })
    load()
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-2">Alertas</h2>
      <ul className="list-disc pl-5">
        {items.map(n=>(
          <li key={n._id} className={n.read ? 'opacity-60' : ''}>
            [{n.type}] {n.message} — {new Date(n.createdAt).toLocaleString()}
            {!n.read && <button onClick={()=>markRead(n._id)} className="border rounded px-2 py-1 ml-2">Marcar leída</button>}
          </li>
        ))}
      </ul>
    </div>
  )
}
