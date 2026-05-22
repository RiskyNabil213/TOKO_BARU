'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { getBarang, postTransaction, getHistory } from '@/lib/api'
import {
  ShoppingCart, History, Plus, Minus, Trash2, ShoppingBag,
  Package, Search, LogOut, Star, Tag, CheckCircle2, Clock,
  XCircle, ChevronRight, LayoutDashboard
} from 'lucide-react'

type CartItem = { barang: any; qty: number }
const IMG_BASE = 'https://learn.smktelkom-mlg.sch.id/toko/'
const formatRp = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

export default function UserDashboard() {
  const [tab, setTab] = useState<'shop' | 'history' | 'cart'>('shop')
  const [barangList, setBarangList] = useState<any[]>([])
  const [transactions, setTransactions] = useState<any[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [userName, setUserName] = useState('Pengguna')
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) { router.push('/login'); return }
    const role = localStorage.getItem('userRole') || ''
    if (role.toLowerCase() === 'admin') { router.replace('/dashboard/admin'); return }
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

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text })
    setTimeout(() => setToast(null), 3000)
  }

  const addToCart = (b: any) => {
    const existing = cart.find(i => i.barang.id === b.id)
    if (existing) {
      if (existing.qty >= Number(b.stok)) { showToast('error', 'Stok tidak mencukupi'); return }
      setCart(cart.map(i => i.barang.id === b.id ? { ...i, qty: i.qty + 1 } : i))
    } else {
      if (Number(b.stok) === 0) { showToast('error', 'Stok habis'); return }
      setCart([...cart, { barang: b, qty: 1 }])
    }
    showToast('success', 'Ditambahkan ke keranjang')
  }

  const updateQty = (id: string, qty: number) => {
    if (qty < 1) { setCart(cart.filter(i => i.barang.id !== id)); return }
    const b = barangList.find(b => b.id === id)
    if (b && qty > Number(b.stok)) { showToast('error', `Stok hanya ${b.stok} unit`); return }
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
        showToast('success', 'Transaksi berhasil! Terima kasih.')
        setCart([])
        setTab('history')
        fetchData()
      } else {
        showToast('error', 'Transaksi gagal, coba lagi.')
      }
    } catch {
      showToast('error', 'Terjadi kesalahan')
    } finally {
      setCheckoutLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.clear()
    router.push('/')
  }

  const total = cart.reduce((s, i) => s + i.barang.harga * i.qty, 0)
  const cartCount = cart.reduce((s, i) => s + i.qty, 0)
  const filtered = barangList.filter(b =>
    (b.nama_barang || '').toLowerCase().includes(search.toLowerCase())
  )

  const pageTitles: Record<string, string> = {
    shop: 'Belanja Produk',
    history: 'Riwayat Transaksi',
    cart: 'Keranjang Belanja',
  }

  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

  const statusBadge = (status: string) => {
    const map: Record<string, { cls: string; icon: React.ReactNode; label: string }> = {
      completed: { cls: 'bg-emerald-100 text-emerald-700', icon: <CheckCircle2 size={12} />, label: 'Selesai' },
      cancelled: { cls: 'bg-red-100 text-red-600', icon: <XCircle size={12} />, label: 'Dibatalkan' },
      pending: { cls: 'bg-amber-100 text-amber-700', icon: <Clock size={12} />, label: 'Menunggu' },
    }
    const s = map[status] ?? map.pending
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${s.cls}`}>
        {s.icon}{s.label}
      </span>
    )
  }

  const navItems = [
    { key: 'shop', label: 'Belanja', icon: <ShoppingBag size={18} /> },
    { key: 'history', label: 'Riwayat', icon: <History size={18} /> },
    {
      key: 'cart', label: 'Keranjang', icon: <ShoppingCart size={18} />,
      badge: cartCount > 0 ? cartCount : null
    },
  ]

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50">
      <div className="text-center">
        <div className="w-10 h-10 border-2 border-indigo-300 border-t-indigo-600 rounded-full animate-spin mx-auto mb-3" />
        <p className="text-slate-400 text-sm">Memuat produk...</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl text-white text-sm font-medium transition-all ${toast.type === 'success' ? 'bg-gradient-to-r from-emerald-500 to-teal-500' : 'bg-gradient-to-r from-red-500 to-rose-500'}`}>
          {toast.type === 'success' ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
          {toast.text}
        </div>
      )}

      {/* ── SIDEBAR ── */}
      <aside className="w-64 bg-slate-900 flex flex-col fixed h-full z-20 shadow-2xl">

        {/* Logo */}
        <div className="px-6 py-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center shadow-lg">
              <ShoppingBag size={20} className="text-white" />
            </div>
            <div>
              <p className="text-white font-bold text-base leading-tight">TokoCP5</p>
              <p className="text-slate-400 text-xs">Customer Panel</p>
            </div>
          </div>
        </div>

        {/* User avatar */}
        <div className="px-6 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-md">
              {userName?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className="text-white text-sm font-semibold truncate">{userName}</p>
              <p className="text-slate-400 text-xs">Customer</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-5 space-y-1">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-widest px-3 mb-3">Menu</p>
          {navItems.map(item => (
            <button
              key={item.key}
              onClick={() => setTab(item.key as any)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                tab === item.key
                  ? 'bg-white/10 text-white border-l-2 border-indigo-400 pl-[10px]'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              {item.icon}
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge && (
                <span className="w-5 h-5 bg-indigo-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-3 py-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all duration-200"
          >
            <LogOut size={18} />
            Keluar
          </button>
        </div>
      </aside>

      {/* ── MAIN CONTENT ── */}
      <div className="ml-64 flex-1 flex flex-col min-h-screen">

        {/* Top header */}
        <header className="bg-white border-b border-slate-200 shadow-sm px-8 py-4 flex items-center justify-between sticky top-0 z-10">
          <div>
            <h1 className="text-lg font-semibold text-slate-800">{pageTitles[tab]}</h1>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5">
              <span>TokoCP5</span>
              <ChevronRight size={12} />
              <span className="text-slate-600">{pageTitles[tab]}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
            <Clock size={13} className="text-slate-400" />
            {today}
          </div>
        </header>

        <main className="flex-1 p-8">

          {/* ── SHOP TAB ── */}
          {tab === 'shop' && (
            <div>
              {/* Hero */}
              <div className="relative bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 rounded-2xl p-8 mb-8 overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute top-4 right-8 w-32 h-32 rounded-full bg-white" />
                  <div className="absolute -bottom-8 right-24 w-48 h-48 rounded-full bg-white" />
                </div>
                <div className="relative z-10">
                  <span className="inline-flex items-center gap-1.5 bg-white/20 text-white text-xs font-semibold px-3 py-1.5 rounded-full mb-3">
                    <Star size={12} /> Produk Pilihan
                  </span>
                  <h2 className="text-2xl font-bold text-white mb-1">Selamat Datang, {userName}!</h2>
                  <p className="text-indigo-100 text-sm">Temukan produk terbaik dengan harga spesial hari ini.</p>
                </div>
              </div>

              {/* Search + count */}
              <div className="flex items-center gap-4 mb-6">
                <div className="relative flex-1 max-w-md">
                  <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Cari produk..."
                    className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 shadow-sm"
                  />
                </div>
                <span className="text-sm text-slate-500 bg-white border border-slate-200 px-3 py-2 rounded-xl shadow-sm">
                  <span className="font-semibold text-slate-700">{filtered.length}</span> produk
                </span>
              </div>

              {/* Product grid */}
              {filtered.length === 0 ? (
                <div className="text-center py-20">
                  <Package size={48} className="mx-auto text-slate-200 mb-4" />
                  <p className="text-slate-400 font-medium">Produk tidak ditemukan</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {filtered.map((b: any) => {
                    const inCart = cart.find(i => i.barang.id === b.id)
                    const stok = Number(b.stok)
                    return (
                      <div key={b.id} className="bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 group">
                        <div className="relative h-44 bg-slate-50 overflow-hidden">
                          {b.image ? (
                            <img
                              src={`${IMG_BASE}${b.image}`}
                              alt={b.nama_barang}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              onError={e => { (e.target as HTMLImageElement).src = 'https://placehold.co/300x176?text=No+Image' }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package size={40} className="text-slate-200" />
                            </div>
                          )}
                          {stok === 0 && (
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                              <span className="bg-white text-slate-700 text-xs font-bold px-3 py-1.5 rounded-full">Stok Habis</span>
                            </div>
                          )}
                          {stok > 0 && stok <= 5 && (
                            <span className="absolute top-2 right-2 bg-amber-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">Sisa {stok}</span>
                          )}
                        </div>
                        <div className="p-4">
                          <h3 className="font-semibold text-slate-800 mb-1 line-clamp-1">{b.nama_barang}</h3>
                          <p className="text-xs text-slate-400 mb-3 line-clamp-2 min-h-[2rem]">{b.deskripsi || 'Produk berkualitas terbaik untuk Anda.'}</p>
                          <div className="flex items-center justify-between mb-3">
                            <span className="font-bold text-indigo-600 text-base">{formatRp(Number(b.harga))}</span>
                            <span className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${stok > 10 ? 'bg-emerald-100 text-emerald-700' : stok > 0 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-600'}`}>
                              <Tag size={10} /> {stok > 0 ? `${stok} stok` : 'Habis'}
                            </span>
                          </div>
                          {inCart ? (
                            <div className="flex items-center gap-2 bg-slate-50 rounded-xl p-1">
                              <button onClick={() => updateQty(b.id, inCart.qty - 1)} className="w-8 h-8 flex items-center justify-center bg-white rounded-lg shadow-sm hover:bg-red-50 hover:text-red-500 transition-colors">
                                <Minus size={14} />
                              </button>
                              <span className="flex-1 text-center text-sm font-bold text-slate-800">{inCart.qty}</span>
                              <button onClick={() => updateQty(b.id, inCart.qty + 1)} className="w-8 h-8 flex items-center justify-center bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
                                <Plus size={14} />
                              </button>
                            </div>
                          ) : (
                            <button onClick={() => addToCart(b)} disabled={stok === 0}
                              className="w-full py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-xl text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm shadow-indigo-200">
                              + Keranjang
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── HISTORY TAB ── */}
          {tab === 'history' && (
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-800">Riwayat Transaksi</h2>
                <p className="text-slate-500 text-sm mt-0.5">{transactions.length} transaksi tercatat</p>
              </div>
              {transactions.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm text-center py-20">
                  <History size={48} className="mx-auto text-slate-200 mb-4" />
                  <p className="text-slate-500 font-semibold">Belum ada transaksi</p>
                  <p className="text-slate-400 text-sm mt-1 mb-6">Mulai belanja dan transaksi Anda akan muncul di sini.</p>
                  <button onClick={() => setTab('shop')} className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors">
                    <ShoppingBag size={16} /> Mulai Belanja
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {transactions.map((t: any) => (
                    <div key={t.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-bold text-slate-800">Transaksi #{t.id}</span>
                            {statusBadge(t.status || 'pending')}
                          </div>
                          <p className="text-xs text-slate-400 flex items-center gap-1">
                            <Clock size={11} />
                            {new Date(t.created_at || t.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-slate-400 mb-0.5">Total</p>
                          <p className="text-lg font-bold text-indigo-600">{formatRp(Number(t.total))}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── CART TAB ── */}
          {tab === 'cart' && (
            <div className="max-w-2xl">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-800">Keranjang Belanja</h2>
                <p className="text-slate-500 text-sm mt-0.5">{cartCount} item dipilih</p>
              </div>
              {cart.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm text-center py-20">
                  <ShoppingCart size={48} className="mx-auto text-slate-200 mb-4" />
                  <p className="text-slate-500 font-semibold">Keranjang masih kosong</p>
                  <p className="text-slate-400 text-sm mt-1 mb-6">Tambahkan produk dari halaman belanja.</p>
                  <button onClick={() => setTab('shop')} className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors">
                    <ShoppingBag size={16} /> Lihat Produk
                  </button>
                </div>
              ) : (
                <div>
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden mb-4">
                    <div className="divide-y divide-slate-50">
                      {cart.map(item => (
                        <div key={item.barang.id} className="flex items-center gap-4 p-5">
                          <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-50 flex-shrink-0">
                            {item.barang.image ? (
                              <img src={`${IMG_BASE}${item.barang.image}`} alt={item.barang.nama_barang} className="w-full h-full object-cover"
                                onError={e => { (e.target as HTMLImageElement).src = 'https://placehold.co/64x64?text=?' }} />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center"><Package size={24} className="text-slate-200" /></div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-slate-800 truncate">{item.barang.nama_barang}</p>
                            <p className="text-sm text-indigo-600 font-medium">{formatRp(item.barang.harga)}</p>
                          </div>
                          <div className="flex items-center gap-2 bg-slate-50 rounded-xl p-1">
                            <button onClick={() => updateQty(item.barang.id, item.qty - 1)} className="w-8 h-8 flex items-center justify-center bg-white rounded-lg shadow-sm hover:bg-red-50 hover:text-red-500 transition-colors">
                              <Minus size={14} />
                            </button>
                            <span className="w-8 text-center text-sm font-bold text-slate-800">{item.qty}</span>
                            <button onClick={() => updateQty(item.barang.id, item.qty + 1)} className="w-8 h-8 flex items-center justify-center bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
                              <Plus size={14} />
                            </button>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="text-sm font-bold text-slate-800">{formatRp(item.barang.harga * item.qty)}</p>
                            <button onClick={() => setCart(cart.filter(i => i.barang.id !== item.barang.id))} className="text-xs text-red-400 hover:text-red-600 mt-1 transition-colors flex items-center gap-0.5 ml-auto">
                              <Trash2 size={11} /> Hapus
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <h3 className="font-semibold text-slate-800 mb-4">Ringkasan Pesanan</h3>
                    <div className="space-y-2 mb-4">
                      {cart.map(item => (
                        <div key={item.barang.id} className="flex justify-between text-sm">
                          <span className="text-slate-500 truncate max-w-[200px]">{item.barang.nama_barang} × {item.qty}</span>
                          <span className="text-slate-700 font-medium flex-shrink-0 ml-4">{formatRp(item.barang.harga * item.qty)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-slate-100 pt-4 flex justify-between items-center mb-5">
                      <span className="font-semibold text-slate-800">Total</span>
                      <span className="text-xl font-bold text-indigo-600">{formatRp(total)}</span>
                    </div>
                    <button onClick={handleCheckout} disabled={checkoutLoading}
                      className="w-full py-3.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-xl font-semibold text-sm shadow-md shadow-indigo-200 disabled:opacity-60 transition-all flex items-center justify-center gap-2">
                      {checkoutLoading ? (
                        <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Memproses...</>
                      ) : (
                        <><CheckCircle2 size={16} />Bayar Sekarang — {formatRp(total)}</>
                      )}
                    </button>
                    <button onClick={() => setTab('shop')} className="w-full mt-3 py-2.5 text-slate-500 text-sm font-medium hover:text-slate-700 flex items-center justify-center gap-1 transition-colors">
                      <ChevronRight size={14} className="rotate-180" /> Lanjut Belanja
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

        </main>
      </div>
    </div>
  )
}
