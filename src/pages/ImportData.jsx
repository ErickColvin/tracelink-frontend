import React, { useState } from 'react'
import { api } from '../services/api'
import { getToken } from '../services/auth'

export default function ImportData(){
  const token = getToken()
  const [text, setText] = useState('sku,name,stock,minStock\nSKU-004,Harina 1kg,4,2\nSKU-005,Leche,2,2')
  const [msg, setMsg] = useState('')

  async function send(){
    const res = await api('/api/import', { method:'POST', body:{ text }, token })
    setMsg(`Importados: ${res.imported}`)
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-2">Importar CSV</h2>
      <p className="text-sm opacity-80 mb-2">Formato esperado: <code>sku,name,stock,minStock</code></p>
      <textarea className="border p-2 rounded w-full h-40" value={text} onChange={e=>setText(e.target.value)} />
      <div className="mt-2"><button className="border rounded px-4 py-2" onClick={send}>Importar</button></div>
      {!!msg && <div className="mt-2 text-green-700">{msg}</div>}
    </div>
  )
}
