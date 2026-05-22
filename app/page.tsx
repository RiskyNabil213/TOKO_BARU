import Link from 'next/link'
import { ShoppingBag, Truck, Shield, Tag } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50">
 {/* Hero */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 py-20 text-center">
          <p className="text-sm font-medium text-indigo-600 mb-4">Toko Online Terpercaya</p>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 leading-tight mb-5">
            Belanja Online Lebih Mudah
          </h1>
          <p className="text-slate-500 text-lg max-w-xl mx-auto mb-8">
            Temukan ribuan produk pilihan dengan harga terbaik. Pengiriman cepat dan aman ke seluruh Indonesia.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/register" className="inline-flex items-center justify-center px-6 py-3 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 transition-colors">
              Mulai Belanja
            </Link>
            <Link href="/login" className="inline-flex items-center justify-center px-6 py-3 bg-white text-slate-700 text-sm font-semibold rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors">
              Masuk ke Akun
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Kenapa Pilih TokoCP5?</h2>
          <p className="text-slate-500 text-sm">Pengalaman belanja yang mudah, aman, dan menyenangkan</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: ShoppingBag,
              title: 'Produk Lengkap',
              desc: 'Ribuan produk dari berbagai kategori pilihan tersedia untuk Anda.',
              color: 'text-indigo-600 bg-indigo-50',
            },
            {
              icon: Truck,
              title: 'Kirim Cepat',
              desc: 'Pengiriman 1–3 hari ke seluruh Indonesia dengan aman.',
              color: 'text-emerald-600 bg-emerald-50',
            },
            {
              icon: Shield,
              title: 'Transaksi Aman',
              desc: 'Pembayaran terenkripsi dengan garansi keamanan penuh.',
              color: 'text-indigo-600 bg-indigo-50',
            },
          ].map((f) => (
            <div key={f.title} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 ${f.color}`}>
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-1">{f.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <div className="w-6 h-6 bg-indigo-600 rounded-md flex items-center justify-center">
              <ShoppingBag className="w-3.5 h-3.5 text-white" />
            </div>
            TokoCP5
          </div>
          <p className="text-sm text-slate-400">© 2024 TokoCP5. Semua hak dilindungi.</p>
        </div>
      </footer>
    </div>
  )
}
