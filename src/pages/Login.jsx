import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { setToken } from '../services/auth'

export default function Login(){
  const [email, setEmail] = useState('admin@local')
  const [password, setPassword] = useState('admin')
  const [err, setErr] = useState('')
  const navigate = useNavigate()

  async function submit(e){
    e.preventDefault()
    setErr('')
    try {
      const res = await api('/api/auth/login', { method:'POST', body:{ email, password } })
      setToken(res.token); navigate('/')
    } catch (e){
      setErr(e.message || 'Error')
    }
  }

  return (
    <div className="max-w-md mx-auto mt-12">
      <h2 className="text-xl font-semibold mb-4">Iniciar sesión</h2>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" className="border p-2 rounded" />
        <input value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" type="password" className="border p-2 rounded" />
        {!!err && <div className="text-red-600 text-sm">{err}</div>}
        <button className="border rounded px-4 py-2">Entrar</button>
      </form>
      <p className="text-sm opacity-70 mt-2">Modo demo: cualquier email/password funciona.</p>
    </div>
  )
}
