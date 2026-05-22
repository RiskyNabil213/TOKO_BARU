'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { ShoppingBag, LayoutDashboard, LogOut, Menu, X, User } from 'lucide-react'

export default function Navbar() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userRole, setUserRole] = useState<string | null>(null)
  const [userName, setUserName] = useState<string>('')
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('token')
    const role = localStorage.getItem('userRole')
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    setIsLoggedIn(!!token)
    setUserRole(role)
    setUserName(user?.name || user?.nama_user || '')
  }, [pathname])

  const handleLogout = () => {
    localStorage.clear()
    router.push('/')
  }

  const dashboardPath = userRole === 'admin' ? '/dashboard/admin' : '/dashboard/user'
  const isDashboard = pathname.includes('/dashboard')
  const isLogin = pathname === '/login'
  const isRegister = pathname === '/register'

  // Hide navbar on auth pages and dashboard (dashboard has its own sidebar)
  if (isLogin || isRegister || isDashboard) return null

  return (
    <>
      <nav className="bg-white border-b border-slate-200 fixed w-full top-0 z-50">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 font-bold text-blue-600 text-xl">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <ShoppingBag className="w-4.5 h-4.5 text-white w-5 h-5" />
            </div>
            XynnnStore
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            <Link href="/" className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${pathname === '/' ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}`}>
              Beranda
            </Link>

            {isLoggedIn ? (
              <>
                <Link href={dashboardPath} className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isDashboard ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}`}>
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>
                <div className="flex items-center gap-2 ml-3 pl-3 border-l border-slate-200">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg">
                    <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">{userName.charAt(0).toUpperCase()}</span>
                    </div>
                    <span className="text-sm font-medium text-slate-700">{userName}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${userRole === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'}`}>
                      {userRole}
                    </span>
                  </div>
                  <button onClick={handleLogout} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 transition-colors">
                    <LogOut className="w-4 h-4" />
                    Keluar
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link href="/login" className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors">
                  Masuk
                </Link>
                <Link href="/register" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                  Daftar Gratis
                </Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-50" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden py-3 border-t border-slate-100 space-y-1 pb-4">
            <Link href="/" onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 rounded-lg text-sm text-slate-700 hover:bg-slate-50">Beranda</Link>
            {isLoggedIn ? (
              <>
                <div className="px-3 py-2 text-sm text-slate-500">Halo, <span className="font-semibold text-slate-700">{userName}</span></div>
                <Link href={dashboardPath} onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 rounded-lg text-sm text-slate-700 hover:bg-slate-50">Dashboard</Link>
                <button onClick={handleLogout} className="w-full text-left px-3 py-2.5 rounded-lg text-sm text-red-500 hover:bg-red-50">Keluar</button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 rounded-lg text-sm text-slate-700 hover:bg-slate-50">Masuk</Link>
                <Link href="/register" onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 rounded-lg text-sm font-medium text-blue-600 hover:bg-blue-50">Daftar Gratis</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
    <div className="h-16" />
    </>
  )
}
