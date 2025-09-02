// Cliente API con modo DEMO (sin backend).
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'
const DEMO = String(import.meta.env.VITE_DEMO || '') === '1'


const mockdb = (() => {
  const uid = () => Math.random().toString(36).slice(2, 10)

  const products = [
    { _id: uid(), sku: 'SKU-001', name: 'Arroz 1kg', description: 'Bolsa', stock: 5, minStock: 2, active: true },
    { _id: uid(), sku: 'SKU-002', name: 'Aceite 1L', description: 'Botella', stock: 1, minStock: 2, active: true },
    { _id: uid(), sku: 'SKU-003', name: 'Azúcar 1kg', description: 'Bolsa', stock: 10, minStock: 3, active: true },
  ]
  const packages = [
    { _id: uid(), code: 'PKG-100', product: products[0], status: 'in_stock', location: 'Bodega', history: [] },
    { _id: uid(), code: 'PKG-101', product: products[1], status: 'received', location: 'Recepción', history: [] },
  ]
  const notifications = []

  function stockAlertIfNeeded(p) {
    if (typeof p.minStock === 'number' && p.stock <= p.minStock) {
      notifications.unshift({
        _id: uid(),
        type: 'stock_threshold',
        message: `Stock bajo para ${p.name} (SKU ${p.sku}): ${p.stock} ≤ min ${p.minStock}`,
        product: p,
        read: false,
        createdAt: new Date().toISOString(),
      })
    }
  }

  return {
    products,
    packages,
    notifications,
    createProduct(data) {
      const p = { _id: uid(), active: true, stock: 0, minStock: 0, ...data }
      products.unshift(p); stockAlertIfNeeded(p); return p
    },
    updateProduct(id, data) {
      const i = products.findIndex(x => x._id === id); if (i === -1) return null
      products[i] = { ...products[i], ...data }; stockAlertIfNeeded(products[i]); return products[i]
    },
    deleteProduct(id) {
      const i = products.findIndex(x => x._id === id);
      if (i === -1) return false;
      products.splice(i, 1);
      return true;
},
    createPackage({ code, productId, status = 'received', location }) {
      const product = products.find(p => p._id === productId)
      if (!product) throw new Error('Product not found')
      const pkg = { _id: uid(), code, product, status, location: location || null, history: [] }
      if (status === 'in_stock') { product.stock = (product.stock || 0) + 1; stockAlertIfNeeded(product) }
      packages.unshift(pkg); return pkg
    },
    updatePackageStatus(id, status) {
      const pkg = packages.find(x => x._id === id); if (!pkg) throw new Error('Not found')
      const prev = pkg.status; pkg.status = status
      if (prev !== 'in_stock' && status === 'in_stock') { pkg.product.stock++; stockAlertIfNeeded(pkg.product) }
      if (prev === 'in_stock' && status !== 'in_stock') { pkg.product.stock = Math.max(0, pkg.product.stock - 1); stockAlertIfNeeded(pkg.product) }
      return pkg
    },
  }
})()

export async function api(path, { method = 'GET', token, body, file } = {}) {
  if (!DEMO) {
    const headers = { 'Content-Type': 'application/json' }
    if (token) headers['Authorization'] = `Bearer ${token}`

    // subida de archivo
    if (file) {
      const form = new FormData()
      form.append('file', file)
      const res = await fetch(`${API_URL}${path}`, { method: 'POST', headers: token ? { Authorization: `Bearer ${token}` } : {}, body: form })
      if (!res.ok) { let e='Error'; try{const j=await res.json(); e=j.error||e}catch{}; throw new Error(e) }
      return res.json()
    }

    const res = await fetch(`${API_URL}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined })
    if (!res.ok) { let e='Error'; try{const j=await res.json(); e=j.error||e}catch{}; throw new Error(e) }
    return res.json()
  }

  // --- DEMO MOCKS (sin servidor) ---
  await new Promise(r => setTimeout(r, 150))
  const url = new URL(path, 'http://demo.local')
  const q = Object.fromEntries(url.searchParams.entries())

  // AUTH
  if (url.pathname === '/api/auth/login' && method === 'POST') {
    return { token: 'demo-token', user: { id: 'u1', name: 'Demo', email: 'admin@local', role: 'admin' } }
  }

  // PRODUCTS
  if (url.pathname === '/api/products' && method === 'GET') {
    const term = (q.q || '').toLowerCase()
    const items = mockdb.products.filter(p => !term || p.name.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term))
    return { items, total: items.length }
}
  if (url.pathname === '/api/products' && method === 'POST') {
    return mockdb.createProduct(body)
}
// PUT /api/products/:id  (editar por _id)
  if (url.pathname.startsWith('/api/products/') && method === 'PUT') {
  const id = url.pathname.split('/')[3]; // '/api/products/:id' -> índice 3
  return mockdb.updateProduct(id, body);
}
// DELETE /api/products/:id  (eliminar por _id)
if (url.pathname.startsWith('/api/products/') && method === 'DELETE') {
  const id = url.pathname.split('/')[3];
  mockdb.deleteProduct(id);
  return { ok: true };
}

  // PACKAGES
  if (url.pathname === '/api/packages' && method === 'GET') {
    const term = (q.q || '').toLowerCase()
    const status = q.status
    const items = mockdb.packages.filter(p => (!term || p.code.toLowerCase().includes(term)) && (!status || p.status === status))
    return { items, total: items.length }
  }
  if (url.pathname === '/api/packages' && method === 'POST') {
    return mockdb.createPackage(body)
  }
  if (url.pathname.startsWith('/api/packages/') && url.pathname.endsWith('/status') && method === 'PATCH') {
    const id = url.pathname.split('/')[3]
    return mockdb.updatePackageStatus(id, body?.status || 'received')
  }

  // SEARCH
  if (url.pathname === '/api/search' && method === 'GET') {
    const term = (q.term || '').toLowerCase()
    const products = mockdb.products.filter(p => !term || p.name.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term))
    const packages = mockdb.packages.filter(p => !term || p.code.toLowerCase().includes(term) || p.product?.name?.toLowerCase().includes(term))
    return { products, packages }
  }

  // NOTIFICATIONS
  if (url.pathname === '/api/notifications' && method === 'GET') {
    return { items: mockdb.notifications }
  }
  if (url.pathname.startsWith('/api/notifications/') && url.pathname.endsWith('/read') && method === 'PATCH') {
    const id = url.pathname.split('/')[3]
    const n = mockdb.notifications.find(x=>x._id===id); if (n) n.read = true; return { ok:true }
  }

  // IMPORT
  if (url.pathname === '/api/import' && method === 'POST') {
    const text = body?.text || ''
    const rows = text.trim().split(/\r?\n/).map(line => line.split(','))
    // CSV esperado: sku,name,stock,minStock
    for (const [sku,name,stock,minStock] of rows) {
      mockdb.createProduct({ sku, name, stock: Number(stock||0), minStock: Number(minStock||0) })
    }
    return { imported: rows.length }
  }

  return { ok: true }
}
