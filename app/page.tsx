import Link from 'next/link'
import { ShoppingBag, Truck, Shield, Star, ArrowRight, Tag, Headphones } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="pt-16 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white">
        <div className="max-w-6xl mx-auto px-4 py-20 flex flex-col lg:flex-row items-center gap-12">
          <div className="flex-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm px-4 py-1.5 rounded-full text-sm font-medium mb-6">
              <Star className="w-3.5 h-3.5 text-yellow-300 fill-yellow-300" />
              Toko Online Terpercaya #1
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-5">
              Belanja Online<br />
              <span className="text-yellow-300">Mudah & Hemat</span>
            </h1>
            <p className="text-blue-100 text-lg mb-8 max-w-lg">
              Temukan ribuan produk pilihan dengan harga terbaik. Pengiriman cepat, aman, dan terpercaya ke seluruh Indonesia.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              <Link href="/register" className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-yellow-400 text-gray-900 rounded-xl font-semibold hover:bg-yellow-300 transition-colors shadow-lg">
                Mulai Belanja <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/login" className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-white/15 backdrop-blur-sm text-white border border-white/30 rounded-xl font-medium hover:bg-white/25 transition-colors">
                Masuk ke Akun
              </Link>
            </div>
          </div>

          {/* Hero visual */}
          <div className="flex-1 flex justify-center">
            <div className="relative w-72 h-72">
              <div className="absolute inset-0 bg-white/10 rounded-3xl rotate-6"></div>
              <div className="absolute inset-0 bg-white/10 rounded-3xl -rotate-3"></div>
              <div className="relative bg-white/15 backdrop-blur-sm rounded-3xl p-8 flex flex-col items-center justify-center gap-4 border border-white/20">
                <ShoppingBag className="w-20 h-20 text-yellow-300" />
                <div className="text-center">
                  <div className="text-2xl font-bold">10.000+</div>
                  <div className="text-blue-200 text-sm">Produk Tersedia</div>
                </div>
                <div className="flex gap-3 text-center">
                  <div className="bg-white/15 rounded-xl px-4 py-2">
                    <div className="font-bold text-lg">500+</div>
                    <div className="text-blue-200 text-xs">Pelanggan</div>
                  </div>
                  <div className="bg-white/15 rounded-xl px-4 py-2">
                    <div className="font-bold text-lg">4.9★</div>
                    <div className="text-blue-200 text-xs">Rating</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Wave */}
        <div className="h-12 bg-white" style={{ clipPath: 'ellipse(55% 100% at 50% 100%)' }}></div>
      </section>

      {/* Stats */}
      <section className="max-w-6xl mx-auto px-4 -mt-1 pb-12">
        <div className="grid grid-cols-3 gap-4">
          {[
            { value: '10K+', label: 'Produk', color: 'text-blue-600', bg: 'bg-blue-50' },
            { value: '24/7', label: 'Layanan', color: 'text-green-600', bg: 'bg-green-50' },
            { value: '100%', label: 'Aman', color: 'text-purple-600', bg: 'bg-purple-50' },
          ].map(s => (
            <div key={s.label} className={`${s.bg} rounded-2xl p-5 text-center`}>
              <div className={`text-2xl md:text-3xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-slate-500 text-sm mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-3">Kenapa Pilih TokoCP5?</h2>
          <p className="text-slate-500 max-w-md mx-auto">Kami hadir untuk memberikan pengalaman belanja online yang menyenangkan dan terpercaya</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: ShoppingBag, title: 'Produk Lengkap', desc: 'Ribuan produk dari berbagai kategori pilihan', color: 'bg-blue-100 text-blue-600' },
            { icon: Truck, title: 'Kirim Cepat', desc: 'Pengiriman 1–3 hari ke seluruh Indonesia', color: 'bg-green-100 text-green-600' },
            { icon: Tag, title: 'Harga Terbaik', desc: 'Harga kompetitif dengan promo menarik setiap hari', color: 'bg-orange-100 text-orange-600' },
            { icon: Shield, title: 'Transaksi Aman', desc: 'Pembayaran terenkripsi & garansi uang kembali', color: 'bg-purple-100 text-purple-600' },
          ].map(f => (
            <div key={f.title} className="bg-white rounded-2xl p-6 border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-200">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${f.color}`}>
                <f.icon className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">{f.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="max-w-6xl mx-auto px-4 pb-16">
        <div className="relative bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-10 md:p-14 text-white overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/4"></div>
          <div className="relative text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">Siap Mulai Belanja?</h2>
            <p className="text-blue-100 mb-7 max-w-md mx-auto">Daftar sekarang gratis dan nikmati kemudahan berbelanja online bersama ribuan pelanggan kami.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/register" className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-yellow-400 text-gray-900 rounded-xl font-semibold hover:bg-yellow-300 transition-colors">
                Daftar Gratis <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/login" className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-white/15 text-white border border-white/30 rounded-xl font-medium hover:bg-white/25 transition-colors">
                Sudah Punya Akun
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-10">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-white font-bold text-lg">
            <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
              <ShoppingBag className="w-4 h-4 text-white" />
            </div>
            TokoCP5
          </div>
          <p className="text-sm">© 2024 TokoCP5. Semua hak dilindungi.</p>
          <div className="flex items-center gap-1.5 text-sm">
            <Headphones className="w-4 h-4" />
            Layanan 24/7
          </div>
        </div>
      </footer>
    </div>
  )
}
