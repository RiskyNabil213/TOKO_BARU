'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { getBarang, postTransaction, getHistory } from '@/lib/api'
import { Barang, Transaction } from '@/types'
import { ShoppingCart, History, Plus, Minus, Trash2, ShoppingBag, Package } from 'lucide-react'

type CartItem = { barang: Barang; qty: number }

export default function UserDashboard() {
  const [tab, setTab] = useState<'shop' | 'history'>('shop')
  const [barangList, setBarangList] = useState<Barang[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [userName, setUserName] = useState('Pengguna')
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) { router.push('/login'); return }

    const role = localStorage.getItem('userRole') || ''
    // Kalau admin nyasar ke sini, redirect ke dashboard admin
    if (role.toLowerCase() === 'admin') {
      router.replace('/dashboard/admin')
      return
    }

    const user = JSON.parse(localStorage.getItem('user') || '{}')
    setUserName(user?.name || user?.nama_user || 'Pengguna')
    fetchData()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const fetchData = async () => {
    setLoading(true)
    const [b, h] = await Promise.all([getBarang(), getHistory()])
    if (b.status) setBarangList(b.data || [])
    if (h.status) setTransactions(h.data || [])
    setLoading(false)
  }

  const showMsg = (type: 'success' | 'error', text: string) => {
    setMsg({ type, text })
    setTimeout(() => setMsg(null), 3000)
  }

  const addToCart = (barang: Barang) => {
    const existing = cart.find(i => i.barang.id === barang.id)
    if (existing) {
      if (existing.qty >= barang.stok) { showMsg('error', 'Stok tidak mencukupi'); return }
      setCart(cart.map(i => i.barang.id === barang.id ? { ...i, qty: i.qty + 1 } : i))
    } else {
      if (barang.stok === 0) { showMsg('error', 'Stok habis'); return }
      setCart([...cart, { barang, qty: 1 }])
    }
  }

  const updateQty = (id: string, qty: number) => {
    if (qty < 1) { setCart(cart.filter(i => i.barang.id !== id)); return }
    const b = barangList.find(b => b.id === id)
    if (b && qty > b.stok) { showMsg('error', `Stok hanya ${b.stok} unit`); return }
    setCart(cart.map(i => i.barang.id === id ? { ...i, qty } : i))
  }

  const handleCheckout = async () => {
    if (cart.length === 0) return
    setCheckoutLoading(true)
    try {
      const res = await postTransaction({
        items: cart.map(i => ({ barang_id: i.barang.id, quantity: i.qty, harga: i.barang.harga })),
        total: cart.reduce((s, i) => s + i.barang.harga * i.qty, 0)
      } as any)
      if (res.status) {
        showMsg('success', 'Transaksi berhasil!')
        setCart([])
        fetchData()
      } else {
        showMsg('error', 'Transaksi gagal')
      }
    } catch {
      showMsg('error', 'Terjadi kesalahan')
    } finally {
      setCheckoutLoading(false)
    }
  }

  const total = cart.reduce((s, i) => s + i.barang.harga * i.qty, 0)
  const cartCount = cart.reduce((s, i) => s + i.qty, 0)

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full" />
    </div>
  )

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Selamat Datang, {userName} 👋</h1>
        <p className="text-gray-500 text-sm mt-0.5">Temukan produk terbaik untuk Anda</p>
      </div>

      {/* Toast */}
      {msg && (
        <div className={`mb-4 px-4 py-3 rounded-lg text-sm ${msg.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {msg.text}
        </div>
      )}

      <div className="flex gap-8">
        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* Tabs */}
          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl mb-6 w-fit">
            <button onClick={() => setTab('shop')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition ${tab === 'shop' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
              <ShoppingBag className="w-4 h-4" /> Belanja
            </button>
            <button onClick={() => setTab('history')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition ${tab === 'history' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
              <History className="w-4 h-4" /> Riwayat
            </button>
          </div>

          {/* Shop */}
          {tab === 'shop' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {barangList.map((b: any) => {
                const inCart = cart.find(i => i.barang.id === b.id)
                return (
                  <div key={b.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-md transition">
                    {b.image ? (
                      <img src={`https://learn.smktelkom-mlg.sch.id/toko/${b.image}`} alt={b.nama_barang} className="w-full h-40 object-cover" />
                    ) : (
                      <div className="w-full h-40 bg-gray-50 flex items-center justify-center">
                        <Package className="w-10 h-10 text-gray-300" />
                      </div>
                    )}
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-1">{b.nama_barang}</h3>
                      <p className="text-xs text-gray-400 mb-3 line-clamp-2">{b.deskripsi || 'Tidak ada deskripsi'}</p>
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-bold text-blue-600">Rp {Number(b.harga).toLocaleString('id-ID')}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${Number(b.stok) > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {Number(b.stok) > 0 ? `Stok: ${b.stok}` : 'Habis'}
                        </span>
                      </div>
                      {inCart ? (
                        <div className="flex items-center gap-2">
                          <button onClick={() => updateQty(b.id, inCart.qty - 1)} className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-lg hover:bg-gray-200 transition">
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="flex-1 text-center text-sm font-medium">{inCart.qty}</span>
                          <button onClick={() => updateQty(b.id, inCart.qty + 1)} className="w-8 h-8 flex items-center justify-center bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button onClick={() => addToCart(b)} disabled={Number(b.stok) === 0}
                          className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition">
                          + Keranjang
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
              {barangList.length === 0 && (
                <div className="col-span-3 text-center py-16 text-gray-400 text-sm">Belum ada produk tersedia</div>
              )}
            </div>
          )}

          {/* History */}
          {tab === 'history' && (
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900">Riwayat Transaksi</h2>
              </div>
              {transactions.length === 0 ? (
                <div className="text-center py-16 text-gray-400 text-sm">Belum ada transaksi</div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {transactions.map((t: any) => (
                    <div key={t.id} className="px-6 py-4">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-900">#{t.id}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          t.status === 'completed' ? 'bg-green-100 text-green-700' :
                          t.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>{t.status}</span>
                      </div>
                      <div className="text-sm text-gray-500">{new Date(t.createdAt || t.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                      <div className="text-sm font-semibold text-blue-600 mt-1">Rp {Number(t.total).toLocaleString('id-ID')}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Cart sidebar */}
        <div className="w-72 flex-shrink-0 hidden lg:block">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 sticky top-24">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <ShoppingCart className="w-4 h-4" /> Keranjang
              </h3>
              {cartCount > 0 && (
                <span className="bg-blue-600 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">{cartCount}</span>
              )}
            </div>

            {cart.length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-sm">
                <ShoppingCart className="w-8 h-8 mx-auto mb-2 opacity-30" />
                Keranjang kosong
              </div>
            ) : (
              <>
                <div className="space-y-3 max-h-80 overflow-y-auto mb-4">
                  {cart.map(item => (
                    <div key={item.barang.id} className="flex items-start gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{(item.barang as any).nama_barang || item.barang.nama}</p>
                        <p className="text-xs text-gray-400">Rp {item.barang.harga.toLocaleString('id-ID')} × {item.qty}</p>
                        <p className="text-xs font-semibold text-blue-600">Rp {(item.barang.harga * item.qty).toLocaleString('id-ID')}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={() => updateQty(item.barang.id, item.qty - 1)} className="w-6 h-6 flex items-center justify-center bg-gray-100 rounded hover:bg-gray-200 transition">
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-5 text-center text-xs font-medium">{item.qty}</span>
                        <button onClick={() => updateQty(item.barang.id, item.qty + 1)} className="w-6 h-6 flex items-center justify-center bg-gray-100 rounded hover:bg-gray-200 transition">
                          <Plus className="w-3 h-3" />
                        </button>
                        <button onClick={() => setCart(cart.filter(i => i.barang.id !== item.barang.id))} className="w-6 h-6 flex items-center justify-center text-red-400 hover:bg-red-50 rounded transition ml-1">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <div className="flex justify-between text-sm mb-4">
                    <span className="text-gray-500">Total</span>
                    <span className="font-bold text-gray-900">Rp {total.toLocaleString('id-ID')}</span>
                  </div>
                  <button onClick={handleCheckout} disabled={checkoutLoading}
                    className="w-full py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 disabled:opacity-60 transition flex items-center justify-center gap-2">
                    {checkoutLoading ? (
                      <><svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Memproses...</>
                    ) : 'Checkout'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

