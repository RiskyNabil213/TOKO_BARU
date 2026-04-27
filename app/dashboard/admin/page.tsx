'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  getBarang,
  getUsers,
  insertBarangWithFile,
  updateBarangWithFile,
  deleteBarang,
  registerUser,
} from '@/lib/api'
import {
  LayoutDashboard,
  Package,
  Users,
  Plus,
  Pencil,
  Trash2,
  Search,
  LogOut,
  X,
  Upload,
  ChevronRight,
  ShoppingBag,
  Layers,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Calendar,
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────

interface BarangItem {
  id: string
  nama_barang: string
  harga: number
  stok: number
  deskripsi: string
  image: string
}

interface UserItem {
  id: string
  name: string
  email: string
  role: string
  created_at: string
}

type Tab = 'overview' | 'barang' | 'pengguna' | 'form'
type FormMode = 'add-barang' | 'edit-barang' | 'add-user'

interface Toast {
  id: number
  message: string
  type: 'success' | 'error'
}

// ─── Toast Component ──────────────────────────────────────────────────────────

function ToastContainer({ toasts, onRemove }: { toasts: Toast[]; onRemove: (id: number) => void }) {
  return (
    <div className="fixed top-5 right-5 z-50 flex flex-col gap-3">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-3 px-4 py-3.5 rounded-xl shadow-xl text-white text-sm min-w-[280px] max-w-sm transition-all duration-300 ${
            t.type === 'success'
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
              : 'bg-gradient-to-r from-red-500 to-rose-500'
          }`}
        >
          {t.type === 'success' ? (
            <CheckCircle2 size={18} className="flex-shrink-0" />
          ) : (
            <XCircle size={18} className="flex-shrink-0" />
          )}
          <span className="flex-1 font-medium">{t.message}</span>
          <button
            onClick={() => onRemove(t.id)}
            className="opacity-70 hover:opacity-100 transition-opacity"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const router = useRouter()

  // Auth
  const [adminName, setAdminName] = useState('')

  // Data
  const [barangList, setBarangList] = useState<BarangItem[]>([])
  const [userList, setUserList] = useState<UserItem[]>([])
  const [loadingBarang, setLoadingBarang] = useState(false)
  const [loadingUsers, setLoadingUsers] = useState(false)

  // Tabs
  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [formMode, setFormMode] = useState<FormMode>('add-barang')

  // Search
  const [barangSearch, setBarangSearch] = useState('')
  const [userSearch, setUserSearch] = useState('')

  // Barang form
  const [editingBarang, setEditingBarang] = useState<BarangItem | null>(null)
  const [barangForm, setBarangForm] = useState({
    nama_barang: '',
    harga: '',
    stok: '',
    deskripsi: '',
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  // User form
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
  })

  // Loading submit
  const [submitting, setSubmitting] = useState(false)

  // Toasts
  const [toasts, setToasts] = useState<Toast[]>([])
  const toastCounter = useRef(0)

  // ── Helpers ────────────────────────────────────────────────────────────────

  const showToast = (message: string, type: 'success' | 'error') => {
    const id = ++toastCounter.current
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500)
  }

  const removeToast = (id: number) => setToasts((prev) => prev.filter((t) => t.id !== id))

  // ── Auth check ─────────────────────────────────────────────────────────────

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userRaw = localStorage.getItem('user')
    const savedRole = localStorage.getItem('userRole')

    if (!token) {
      router.replace('/login')
      return
    }

    if (savedRole && savedRole.toLowerCase() === 'admin') {
      if (userRaw) {
        try {
          const user = JSON.parse(userRaw)
          setAdminName(user.name || user.nama_user || 'Admin')
        } catch {}
      }
      return
    }

    if (userRaw) {
      try {
        const user = JSON.parse(userRaw)
        if (user.role?.toLowerCase() === 'admin') {
          setAdminName(user.name || user.nama_user || 'Admin')
          return
        }
      } catch {}
    }

    router.replace('/login')
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Fetch data ─────────────────────────────────────────────────────────────

  const fetchBarang = async () => {
    setLoadingBarang(true)
    const res = await getBarang()
    if (res.status && res.data) setBarangList(res.data)
    setLoadingBarang(false)
  }

  const fetchUsers = async () => {
    setLoadingUsers(true)
    const res = await getUsers()
    const list = res.user || res.data || []
    if (list.length > 0 || res.status) setUserList(list)
    setLoadingUsers(false)
  }

  useEffect(() => {
    fetchBarang()
    fetchUsers()
  }, [])

  // ── Computed ───────────────────────────────────────────────────────────────

  const totalStok = barangList.reduce((sum, b) => sum + Number(b.stok), 0)

  const filteredBarang = barangList.filter((b) =>
    b.nama_barang.toLowerCase().includes(barangSearch.toLowerCase())
  )

  const filteredUsers = userList.filter(
    (u) =>
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase())
  )

  // ── Image upload ───────────────────────────────────────────────────────────

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const allowed = ['image/jpeg', 'image/jpg', 'image/png']
    if (!allowed.includes(file.type)) {
      showToast('Hanya file JPG, JPEG, atau PNG yang diizinkan.', 'error')
      return
    }
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  // ── Open forms ─────────────────────────────────────────────────────────────

  const openAddBarang = () => {
    setFormMode('add-barang')
    setEditingBarang(null)
    setBarangForm({ nama_barang: '', harga: '', stok: '', deskripsi: '' })
    setImageFile(null)
    setImagePreview('')
    setActiveTab('form')
  }

  const openEditBarang = (b: BarangItem) => {
    setFormMode('edit-barang')
    setEditingBarang(b)
    setBarangForm({
      nama_barang: b.nama_barang,
      harga: String(b.harga),
      stok: String(b.stok),
      deskripsi: b.deskripsi || '',
    })
    setImageFile(null)
    setImagePreview(
      b.image ? `https://learn.smktelkom-mlg.sch.id/toko/${b.image}` : ''
    )
    setActiveTab('form')
  }

  const openAddUser = () => {
    setFormMode('add-user')
    setUserForm({ name: '', email: '', password: '', role: 'user' })
    setActiveTab('form')
  }

  // ── Submit barang ──────────────────────────────────────────────────────────

  const handleSubmitBarang = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!barangForm.nama_barang || !barangForm.harga || !barangForm.stok) {
      showToast('Nama, harga, dan stok wajib diisi.', 'error')
      return
    }
    setSubmitting(true)
    const fd = new FormData()
    fd.append('nama_barang', barangForm.nama_barang)
    fd.append('harga', barangForm.harga)
    fd.append('stok', barangForm.stok)
    fd.append('deskripsi', barangForm.deskripsi)
    if (imageFile) fd.append('image', imageFile)

    let res
    if (formMode === 'edit-barang' && editingBarang) {
      res = await updateBarangWithFile(editingBarang.id, fd)
    } else {
      res = await insertBarangWithFile(fd)
    }

    setSubmitting(false)
    if (res.status) {
      showToast(
        formMode === 'edit-barang' ? 'Barang berhasil diperbarui.' : 'Barang berhasil ditambahkan.',
        'success'
      )
      await fetchBarang()
      setActiveTab('barang')
    } else {
      const msg =
        typeof res.message === 'string'
          ? res.message
          : Object.values(res.message || {}).flat().join(', ')
      showToast(msg || 'Terjadi kesalahan.', 'error')
    }
  }

  // ── Submit user ────────────────────────────────────────────────────────────

  const handleSubmitUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userForm.name || !userForm.email || !userForm.password) {
      showToast('Nama, email, dan password wajib diisi.', 'error')
      return
    }
    setSubmitting(true)
    const res = await registerUser({
      name: userForm.name,
      email: userForm.email,
      password: userForm.password,
      role: userForm.role,
    })
    setSubmitting(false)
    if (res.status) {
      showToast('Pengguna berhasil ditambahkan.', 'success')
      await fetchUsers()
      setActiveTab('pengguna')
    } else {
      const msg =
        typeof res.message === 'string'
          ? res.message
          : Object.values(res.message || {}).flat().join(', ')
      showToast(msg || 'Terjadi kesalahan.', 'error')
    }
  }

  // ── Delete barang ──────────────────────────────────────────────────────────

  const handleDeleteBarang = async (id: string) => {
    if (!confirm('Yakin ingin menghapus barang ini?')) return
    const res = await deleteBarang(id)
    if (res.status) {
      showToast('Barang berhasil dihapus.', 'success')
      setBarangList((prev) => prev.filter((b) => b.id !== id))
    } else {
      showToast('Gagal menghapus barang.', 'error')
    }
  }

  // ── Logout ─────────────────────────────────────────────────────────────────

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('userId')
    localStorage.removeItem('user')
    router.replace('/login')
  }

  // ── Role badge ─────────────────────────────────────────────────────────────

  const roleBadge = (role: string) => {
    const map: Record<string, string> = {
      admin: 'bg-purple-100 text-purple-700 ring-1 ring-purple-200',
      kasir: 'bg-orange-100 text-orange-700 ring-1 ring-orange-200',
      user: 'bg-blue-100 text-blue-700 ring-1 ring-blue-200',
    }
    return (
      <span
        className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
          map[role] ?? 'bg-gray-100 text-gray-600'
        }`}
      >
        {role}
      </span>
    )
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  const formatRupiah = (n: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

  // ── Sidebar nav items ──────────────────────────────────────────────────────

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={18} /> },
    { id: 'barang', label: 'Barang', icon: <Package size={18} /> },
    { id: 'pengguna', label: 'Pengguna', icon: <Users size={18} /> },
  ]

  const pageTitles: Record<Tab, string> = {
    overview: 'Dashboard Overview',
    barang: 'Manajemen Barang',
    pengguna: 'Manajemen Pengguna',
    form:
      formMode === 'add-barang'
        ? 'Tambah Barang'
        : formMode === 'edit-barang'
        ? 'Edit Barang'
        : 'Tambah Pengguna',
  }

  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  // ── Avatar color per role ──────────────────────────────────────────────────

  const avatarColor = (role: string) => {
    const map: Record<string, string> = {
      admin: 'from-purple-500 to-violet-600',
      kasir: 'from-orange-400 to-amber-500',
      user: 'from-blue-400 to-indigo-500',
    }
    return map[role] ?? 'from-slate-400 to-slate-500'
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <ToastContainer toasts={toasts} onRemove={removeToast} />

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
              <p className="text-slate-400 text-xs">Admin Panel</p>
            </div>
          </div>
        </div>

        {/* Admin avatar */}
        <div className="px-6 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-md">
              {adminName?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            <div className="min-w-0">
              <p className="text-white text-sm font-semibold truncate">{adminName || 'Admin'}</p>
              <p className="text-slate-400 text-xs">Administrator</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-5 space-y-1">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-widest px-3 mb-3">
            Menu
          </p>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === item.id || (activeTab === 'form' && item.id === (formMode === 'add-user' ? 'pengguna' : 'barang'))
                  ? 'bg-white/10 text-white border-l-2 border-indigo-400 pl-[10px]'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              {item.icon}
              {item.label}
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

        {/* Top header bar */}
        <header className="bg-white border-b border-slate-200 shadow-sm px-8 py-4 flex items-center justify-between sticky top-0 z-10">
          <div>
            <h1 className="text-lg font-semibold text-slate-800">{pageTitles[activeTab]}</h1>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5">
              <span>TokoCP5</span>
              <ChevronRight size={12} />
              <span className="text-slate-600">{pageTitles[activeTab]}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
            <Calendar size={13} className="text-slate-400" />
            {today}
          </div>
        </header>

        <main className="flex-1 p-8">

          {/* ── OVERVIEW TAB ── */}
          {activeTab === 'overview' && (
            <div>
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-slate-800">
                  Selamat datang, {adminName} 👋
                </h2>
                <p className="text-slate-500 text-sm mt-1">
                  Berikut ringkasan data toko Anda hari ini.
                </p>
              </div>

              {/* Stat cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
                {/* Total Barang */}
                <div className="relative bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-md overflow-hidden">
                  <div className="absolute -right-4 -bottom-4 opacity-10">
                    <Package size={96} />
                  </div>
                  <div className="relative z-10">
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mb-4">
                      <Package size={20} className="text-white" />
                    </div>
                    <p className="text-3xl font-bold">{barangList.length}</p>
                    <p className="text-indigo-100 text-sm font-medium mt-1">Total Barang</p>
                  </div>
                </div>

                {/* Total Pengguna */}
                <div className="relative bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-6 text-white shadow-md overflow-hidden">
                  <div className="absolute -right-4 -bottom-4 opacity-10">
                    <Users size={96} />
                  </div>
                  <div className="relative z-10">
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mb-4">
                      <Users size={20} className="text-white" />
                    </div>
                    <p className="text-3xl font-bold">{userList.length}</p>
                    <p className="text-emerald-100 text-sm font-medium mt-1">Total Pengguna</p>
                  </div>
                </div>

                {/* Total Stok */}
                <div className="relative bg-gradient-to-br from-orange-500 to-amber-600 rounded-2xl p-6 text-white shadow-md overflow-hidden">
                  <div className="absolute -right-4 -bottom-4 opacity-10">
                    <Layers size={96} />
                  </div>
                  <div className="relative z-10">
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mb-4">
                      <Layers size={20} className="text-white" />
                    </div>
                    <p className="text-3xl font-bold">{totalStok}</p>
                    <p className="text-orange-100 text-sm font-medium mt-1">Total Stok</p>
                  </div>
                </div>
              </div>

              {/* Bottom row: Barang Terbaru + Pengguna Terbaru */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Barang Terbaru */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100">
                  <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <h3 className="font-semibold text-slate-700 flex items-center gap-2">
                      <ShoppingBag size={16} className="text-indigo-500" />
                      Barang Terbaru
                    </h3>
                    <button
                      onClick={() => setActiveTab('barang')}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 transition-colors"
                    >
                      Lihat semua <ChevronRight size={12} />
                    </button>
                  </div>
                  <div className="divide-y divide-slate-50">
                    {barangList.slice(0, 5).map((b) => (
                      <div key={b.id} className="flex items-center gap-4 px-6 py-3.5 hover:bg-slate-50 transition-colors">
                        <img
                          src={`https://learn.smktelkom-mlg.sch.id/toko/${b.image}`}
                          alt={b.nama_barang}
                          className="w-11 h-11 rounded-xl object-cover bg-slate-100 flex-shrink-0"
                          onError={(e) => {
                            ;(e.target as HTMLImageElement).src = 'https://placehold.co/44x44?text=?'
                          }}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-800 truncate">{b.nama_barang}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{formatRupiah(b.harga)}</p>
                        </div>
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            b.stok > 10
                              ? 'bg-emerald-100 text-emerald-700'
                              : b.stok > 0
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-red-100 text-red-600'
                          }`}
                        >
                          {b.stok} stok
                        </span>
                      </div>
                    ))}
                    {barangList.length === 0 && (
                      <p className="text-center text-slate-400 text-sm py-10">Belum ada data barang.</p>
                    )}
                  </div>
                </div>

                {/* Pengguna Terbaru */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100">
                  <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <h3 className="font-semibold text-slate-700 flex items-center gap-2">
                      <Users size={16} className="text-emerald-500" />
                      Pengguna Terbaru
                    </h3>
                    <button
                      onClick={() => setActiveTab('pengguna')}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 transition-colors"
                    >
                      Lihat semua <ChevronRight size={12} />
                    </button>
                  </div>
                  <div className="divide-y divide-slate-50">
                    {userList.slice(0, 5).map((u) => (
                      <div key={u.id} className="flex items-center gap-4 px-6 py-3.5 hover:bg-slate-50 transition-colors">
                        <div
                          className={`w-10 h-10 rounded-full bg-gradient-to-br ${avatarColor(u.role)} flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-sm`}
                        >
                          {u.name?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-800 truncate">{u.name}</p>
                          <p className="text-xs text-slate-400 truncate">{u.email}</p>
                        </div>
                        {roleBadge(u.role)}
                      </div>
                    ))}
                    {userList.length === 0 && (
                      <p className="text-center text-slate-400 text-sm py-10">Belum ada data pengguna.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── BARANG TAB ── */}
          {activeTab === 'barang' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">Manajemen Barang</h2>
                  <p className="text-slate-500 text-sm mt-0.5">
                    <span className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-600 text-xs font-semibold px-2.5 py-1 rounded-full">
                      {barangList.length} produk
                    </span>
                  </p>
                </div>
                <button
                  onClick={openAddBarang}
                  className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-md shadow-indigo-200 transition-all duration-200"
                >
                  <Plus size={16} /> Tambah Barang
                </button>
              </div>

              {/* Search */}
              <div className="relative mb-5">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari nama barang..."
                  value={barangSearch}
                  onChange={(e) => setBarangSearch(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white shadow-sm transition-all"
                />
              </div>

              {/* Table */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                {loadingBarang ? (
                  <div className="flex items-center justify-center py-20 text-slate-400 text-sm gap-3">
                    <div className="w-5 h-5 border-2 border-indigo-300 border-t-indigo-600 rounded-full animate-spin" />
                    Memuat data...
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-100">
                          <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Gambar</th>
                          <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Nama Produk</th>
                          <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Harga</th>
                          <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Stok</th>
                          <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Deskripsi</th>
                          <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredBarang.map((b, i) => (
                          <tr
                            key={b.id}
                            className={`hover:bg-slate-50 transition-all duration-150 border-b border-slate-50 ${
                              i % 2 === 0 ? '' : 'bg-slate-50/40'
                            }`}
                          >
                            <td className="px-5 py-3.5">
                              <img
                                src={`https://learn.smktelkom-mlg.sch.id/toko/${b.image}`}
                                alt={b.nama_barang}
                                className="w-12 h-12 rounded-xl object-cover bg-slate-100 shadow-sm"
                                onError={(e) => {
                                  ;(e.target as HTMLImageElement).src = 'https://placehold.co/48x48?text=?'
                                }}
                              />
                            </td>
                            <td className="px-5 py-3.5 font-semibold text-slate-800">{b.nama_barang}</td>
                            <td className="px-5 py-3.5 text-slate-600 font-medium">{formatRupiah(b.harga)}</td>
                            <td className="px-5 py-3.5">
                              <span
                                className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                  b.stok > 10
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : b.stok > 0
                                    ? 'bg-amber-100 text-amber-700'
                                    : 'bg-red-100 text-red-600'
                                }`}
                              >
                                {b.stok}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-slate-500 max-w-[200px] truncate">
                              {b.deskripsi || <span className="text-slate-300">—</span>}
                            </td>
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => openEditBarang(b)}
                                  className="p-2 rounded-lg text-indigo-500 hover:bg-indigo-50 hover:text-indigo-700 transition-all duration-150"
                                  title="Edit"
                                >
                                  <Pencil size={15} />
                                </button>
                                <button
                                  onClick={() => handleDeleteBarang(b.id)}
                                  className="p-2 rounded-lg text-red-400 hover:bg-red-50 hover:text-red-600 transition-all duration-150"
                                  title="Hapus"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                        {filteredBarang.length === 0 && (
                          <tr>
                            <td colSpan={6} className="text-center text-slate-400 py-14">
                              <Package size={36} className="mx-auto mb-3 text-slate-200" />
                              Tidak ada barang ditemukan.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── PENGGUNA TAB ── */}
          {activeTab === 'pengguna' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">Manajemen Pengguna</h2>
                  <p className="text-slate-500 text-sm mt-0.5">
                    <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-600 text-xs font-semibold px-2.5 py-1 rounded-full">
                      {userList.length} pengguna
                    </span>
                  </p>
                </div>
                <button
                  onClick={openAddUser}
                  className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-md shadow-emerald-200 transition-all duration-200"
                >
                  <Plus size={16} /> Tambah Pengguna
                </button>
              </div>

              {/* Search */}
              <div className="relative mb-5">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari nama atau email..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white shadow-sm transition-all"
                />
              </div>

              {/* Table */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                {loadingUsers ? (
                  <div className="flex items-center justify-center py-20 text-slate-400 text-sm gap-3">
                    <div className="w-5 h-5 border-2 border-emerald-300 border-t-emerald-600 rounded-full animate-spin" />
                    Memuat data...
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-100">
                          <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Pengguna</th>
                          <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Email</th>
                          <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Role</th>
                          <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Tanggal Bergabung</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsers.map((u, i) => (
                          <tr
                            key={u.id}
                            className={`hover:bg-slate-50 transition-all duration-150 border-b border-slate-50 ${
                              i % 2 === 0 ? '' : 'bg-slate-50/40'
                            }`}
                          >
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-3">
                                <div
                                  className={`w-10 h-10 rounded-full bg-gradient-to-br ${avatarColor(u.role)} flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-sm`}
                                >
                                  {u.name?.charAt(0)?.toUpperCase() || '?'}
                                </div>
                                <span className="font-semibold text-slate-800">{u.name}</span>
                              </div>
                            </td>
                            <td className="px-5 py-3.5 text-slate-500">{u.email}</td>
                            <td className="px-5 py-3.5">{roleBadge(u.role)}</td>
                            <td className="px-5 py-3.5 text-slate-500">{formatDate(u.created_at)}</td>
                          </tr>
                        ))}
                        {filteredUsers.length === 0 && (
                          <tr>
                            <td colSpan={4} className="text-center text-slate-400 py-14">
                              <Users size={36} className="mx-auto mb-3 text-slate-200" />
                              Tidak ada pengguna ditemukan.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── FORM TAB ── */}
          {activeTab === 'form' && (
            <div className="max-w-2xl">
              {/* Back button + title */}
              <div className="flex items-center gap-4 mb-8">
                <button
                  onClick={() => setActiveTab(formMode === 'add-user' ? 'pengguna' : 'barang')}
                  className="w-9 h-9 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-500 hover:text-slate-800 hover:border-slate-300 transition-all duration-200"
                >
                  <ArrowLeft size={17} />
                </button>
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">
                    {formMode === 'add-barang'
                      ? 'Tambah Barang'
                      : formMode === 'edit-barang'
                      ? 'Edit Barang'
                      : 'Tambah Pengguna'}
                  </h2>
                  <p className="text-slate-500 text-sm">
                    {formMode === 'add-user' ? 'Isi data pengguna baru' : 'Isi detail produk'}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
                {/* ── Barang Form ── */}
                {(formMode === 'add-barang' || formMode === 'edit-barang') && (
                  <form onSubmit={handleSubmitBarang} className="space-y-6">
                    {/* Image upload */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Gambar Produk
                      </label>
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-slate-200 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 transition-all duration-200 min-h-[160px] group"
                      >
                        {imagePreview ? (
                          <img
                            src={imagePreview}
                            alt="Preview"
                            className="max-h-36 rounded-xl object-contain shadow-sm"
                          />
                        ) : (
                          <>
                            <div className="w-12 h-12 rounded-xl bg-slate-100 group-hover:bg-indigo-100 flex items-center justify-center mb-3 transition-colors">
                              <Upload size={22} className="text-slate-400 group-hover:text-indigo-500 transition-colors" />
                            </div>
                            <p className="text-sm font-medium text-slate-500 group-hover:text-indigo-600 transition-colors">
                              Klik untuk upload gambar
                            </p>
                            <p className="text-xs text-slate-400 mt-1">JPG, JPEG, PNG</p>
                          </>
                        )}
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".jpg,.jpeg,.png"
                        className="hidden"
                        onChange={handleImageChange}
                      />
                      {imagePreview && (
                        <button
                          type="button"
                          onClick={() => {
                            setImageFile(null)
                            setImagePreview('')
                            if (fileInputRef.current) fileInputRef.current.value = ''
                          }}
                          className="mt-2 text-xs text-red-400 hover:text-red-600 font-medium transition-colors"
                        >
                          Hapus gambar
                        </button>
                      )}
                    </div>

                    {/* Nama */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Nama Barang <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        value={barangForm.nama_barang}
                        onChange={(e) => setBarangForm({ ...barangForm, nama_barang: e.target.value })}
                        placeholder="Masukkan nama barang"
                        className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-300 transition-all"
                      />
                    </div>

                    {/* Harga & Stok */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                          Harga <span className="text-red-400">*</span>
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={barangForm.harga}
                          onChange={(e) => setBarangForm({ ...barangForm, harga: e.target.value })}
                          placeholder="0"
                          className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-300 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                          Stok <span className="text-red-400">*</span>
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={barangForm.stok}
                          onChange={(e) => setBarangForm({ ...barangForm, stok: e.target.value })}
                          placeholder="0"
                          className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-300 transition-all"
                        />
                      </div>
                    </div>

                    {/* Deskripsi */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Deskripsi
                      </label>
                      <textarea
                        rows={3}
                        value={barangForm.deskripsi}
                        onChange={(e) => setBarangForm({ ...barangForm, deskripsi: e.target.value })}
                        placeholder="Deskripsi produk (opsional)"
                        className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-300 resize-none transition-all"
                      />
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab('barang')}
                        className="flex-1 px-4 py-3 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-all duration-200"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex-1 px-4 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 disabled:opacity-60 text-white rounded-xl text-sm font-semibold shadow-md shadow-indigo-200 transition-all duration-200"
                      >
                        {submitting
                          ? 'Menyimpan...'
                          : formMode === 'edit-barang'
                          ? 'Simpan Perubahan'
                          : 'Tambah Barang'}
                      </button>
                    </div>
                  </form>
                )}

                {/* ── User Form ── */}
                {formMode === 'add-user' && (
                  <form onSubmit={handleSubmitUser} className="space-y-6">
                    {/* Name */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Nama <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        value={userForm.name}
                        onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                        placeholder="Nama lengkap"
                        className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-300 transition-all"
                      />
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Email <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="email"
                        value={userForm.email}
                        onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                        placeholder="email@contoh.com"
                        className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-300 transition-all"
                      />
                    </div>

                    {/* Password */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Password <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="password"
                        value={userForm.password}
                        onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                        placeholder="Minimal 8 karakter"
                        className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-300 transition-all"
                      />
                    </div>

                    {/* Role */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">Role</label>
                      <select
                        value={userForm.role}
                        onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-300 bg-white transition-all"
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                        <option value="kasir">Kasir</option>
                      </select>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab('pengguna')}
                        className="flex-1 px-4 py-3 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-all duration-200"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex-1 px-4 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:opacity-60 text-white rounded-xl text-sm font-semibold shadow-md shadow-emerald-200 transition-all duration-200"
                      >
                        {submitting ? 'Menyimpan...' : 'Tambah Pengguna'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  )
}

