"use client";

import Image from "next/image";
import Link from "next/link";

const CheckIcon = () => (
  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

const ArrowRightIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <line x1="5" y1="12" x2="19" y2="12"/>
    <polyline points="12 5 19 12 12 19"/>
  </svg>
);

const UsersIcon = () => (
  <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);

const ClipboardIcon = () => (
  <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
    <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
  </svg>
);

const BarChartIcon = () => (
  <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <line x1="12" y1="20" x2="12" y2="10"/>
    <line x1="18" y1="20" x2="18" y2="4"/>
    <line x1="6" y1="20" x2="6" y2="16"/>
  </svg>
);

export default function LandingPage() {
  const features = [
    {
      icon: <UsersIcon />,
      title: "Manajemen Siswa",
      desc: "Data siswa terpusat, rapi, dan mudah diakses kapan saja dengan sistem berbasis cloud.",
      gradientClass: "bg-gradient-to-br from-blue-500 to-cyan-500",
    },
    {
      icon: <ClipboardIcon />,
      title: "Nilai & Absensi",
      desc: "Input nilai dan kehadiran secara realtime dengan validasi otomatis dan laporan lengkap.",
      gradientClass: "bg-gradient-to-br from-purple-500 to-pink-500",
    },
    {
      icon: <BarChartIcon />,
      title: "Dashboard Analytics",
      desc: "Pantau seluruh aktivitas sekolah dengan visualisasi data yang interaktif dan mudah dipahami.",
      gradientClass: "bg-gradient-to-br from-orange-500 to-red-500",
    },
  ];

  const benefits = [
    "Akses 24/7 dari mana saja",
    "Keamanan data tingkat enterprise",
    "Update realtime otomatis",
    "Interface yang mudah digunakan",
    "Support teknis responsif",
    "Integrasi dengan sistem lain",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-blue-50">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-black/30 backdrop-blur-md shadow-lg border-b border-white/20">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-4 lg:px-6 py-3">
          {/* Logo & Text - More compact, closer to left edge */}
          <div className="flex items-center gap-2 group cursor-pointer">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center overflow-hidden shadow-lg bg-white/90 transform transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
              <Image
                src="/logo smkn2 baleendah remove bg.png"
                alt="SMKN 2 Baleendah Logo"
                width={36}
                height={36}
                className="object-contain"
              />
            </div>
            <span className="text-lg font-bold text-white drop-shadow-lg whitespace-nowrap">
              Sistem Informasi Sekolah
            </span>
          </div>

          {/* Navigation - Centered */}
          <nav className="hidden md:flex items-center gap-8">
            <a href="#fitur" className="text-white/90 hover:text-white font-medium transition-colors duration-200 drop-shadow-md">
              Fitur
            </a>
            <a href="#keunggulan" className="text-white/90 hover:text-white font-medium transition-colors duration-200 drop-shadow-md">
              Keunggulan
            </a>
          </nav>

          {/* Login Button - Right edge */}
          <Link
            href="/login"
            className="rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 px-5 py-2 text-white font-semibold hover:bg-white/30 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95"
          >
            Login
          </Link>
        </div>
      </header>

      {/* Hero Section + Features Section with Background */}
      <div className="relative">
        {/* Background Image - Extended to cover hero + features intro */}
        <div className="absolute inset-0 z-0" style={{ height: '150vh' }}>
          <Image
            src="/landing page baleendah.jpeg"
            alt="SMKN 2 Baleendah"
            fill
            className="object-cover"
            priority
          />
          {/* Dark Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/80"></div>
        </div>

        {/* Hero Section */}
        <main className="relative overflow-hidden">
          {/* Background decorative elements */}
          <div className="absolute top-20 left-0 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob z-10"></div>
          <div className="absolute top-40 right-0 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000 z-10"></div>
          
          <div className="relative z-20 max-w-7xl mx-auto flex flex-col items-center justify-center text-center px-6 lg:px-10 py-24 lg:py-32 min-h-screen gap-12">
            <div className="max-w-4xl space-y-8 animate-fadeInUp">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-sm font-medium text-white">
                <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></span>
                Platform Manajemen Sekolah Terpadu
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-7xl font-extrabold text-white leading-tight drop-shadow-2xl">
                SMKN 2 BALEENDAH
                <span className="block bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent mt-4">
                  Sistem Informasi Sekolah
                </span>
              </h1>

              <p className="text-xl md:text-2xl text-white/90 leading-relaxed drop-shadow-lg max-w-3xl mx-auto">
                We care: <span className="font-bold">Ability, Responsibility, For Quality</span>
              </p>

              <p className="text-lg md:text-xl text-white/80 leading-relaxed max-w-2xl mx-auto">
                Sistem informasi sekolah modern yang membantu mengelola data siswa, nilai, absensi, dan administrasi dengan cepat, aman, dan terintegrasi.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 pt-4 justify-center">
                <Link
                  href="/login"
                  className="group flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-700 px-8 py-4 text-white font-bold shadow-2xl shadow-blue-500/50 hover:shadow-blue-600/60 transition-all duration-300 transform hover:scale-105 active:scale-95"
                >
                  Masuk Sekarang
                  <ArrowRightIcon />
                </Link>

                <a
                  href="#fitur"
                  className="flex items-center justify-center gap-2 rounded-xl border-2 border-white bg-white/10 backdrop-blur-md px-8 py-4 text-white font-bold hover:bg-white/20 transition-all duration-300 transform hover:scale-105 active:scale-95"
                >
                  Lihat Fitur
                </a>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-6 pt-8 max-w-2xl mx-auto">
                <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6">
                  <div className="text-4xl font-bold text-white drop-shadow-lg">500+</div>
                  <div className="text-sm text-white/80 mt-1">Sekolah</div>
                </div>
                <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6">
                  <div className="text-4xl font-bold text-white drop-shadow-lg">50K+</div>
                  <div className="text-sm text-white/80 mt-1">Pengguna</div>
                </div>
                <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6">
                  <div className="text-4xl font-bold text-white drop-shadow-lg">99.9%</div>
                  <div className="text-sm text-white/80 mt-1">Uptime</div>
                </div>
              </div>
            </div>

            {/* Scroll Down Indicator */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
              <div className="flex flex-col items-center gap-2 text-white/60">
                <span className="text-sm font-medium">Scroll Down</span>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </div>
            </div>
          </div>
        </main>

        {/* Features Section Intro - Still on background */}
        <section className="relative py-20 lg:py-28 z-20">
          <div className="max-w-7xl mx-auto px-6 lg:px-10">
            <div className="text-center max-w-3xl mx-auto mb-16 animate-fadeInUp">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-sm font-medium text-white mb-4">
                ✨ Fitur Unggulan
              </div>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-white mb-4 drop-shadow-2xl">
                Solusi Lengkap untuk Sekolah Modern
              </h2>
              <p className="text-lg text-white/90 drop-shadow-lg">
                Fitur-fitur canggih yang dirancang untuk mempermudah pengelolaan sekolah Anda
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Features Section - White Background */}
      <section id="fitur" className="relative py-12 lg:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((item, i) => (
              <div
                key={i}
                className="group relative bg-white rounded-2xl border-2 border-gray-100 p-8 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 animate-fadeInUp"
                style={{ animationDelay: `${i * 150}ms` }}
              >
                <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity duration-500" 
                     style={{ backgroundImage: `linear-gradient(to bottom right, var(--tw-gradient-stops))` }}></div>
                
                <div className={`inline-flex p-4 ${item.gradientClass} rounded-2xl mb-6 shadow-lg transform transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                  <div className="text-white">
                    {item.icon}
                  </div>
                </div>

                <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors duration-300">
                  {item.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {item.desc}
                </p>

                <div className="mt-6 flex items-center text-blue-600 font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  Pelajari lebih lanjut
                  <svg className="w-4 h-4 ml-2 transform group-hover:translate-x-2 transition-transform duration-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <line x1="5" y1="12" x2="19" y2="12"/>
                    <polyline points="12 5 19 12 12 19"/>
                  </svg>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="keunggulan" className="relative py-20 lg:py-28 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 animate-fadeInLeft">
              <div>
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-full text-sm font-medium text-blue-700 mb-4">
                  🚀 Keunggulan
                </div>
                <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">
                  Mengapa Memilih Platform Kami?
                </h2>
                <p className="text-lg text-gray-600">
                  Kami menyediakan solusi terbaik dengan teknologi terkini untuk membantu sekolah Anda berkembang.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {benefits.map((benefit, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 p-4 bg-white rounded-xl border border-gray-100 hover:border-blue-200 hover:shadow-md transition-all duration-300 animate-fadeInUp"
                    style={{ animationDelay: `${i * 100}ms` }}
                  >
                    <div className="flex-shrink-0 mt-0.5">
                      <CheckIcon />
                    </div>
                    <span className="text-gray-700 font-medium">{benefit}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-700 px-8 py-4 text-white font-bold shadow-xl shadow-blue-500/40 hover:shadow-2xl hover:shadow-blue-600/50 transition-all duration-300 transform hover:scale-105 active:scale-95"
                >
                  Mulai Sekarang
                  <ArrowRightIcon />
                </Link>
              </div>
            </div>

            <div className="relative animate-fadeInRight">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 rounded-3xl blur-3xl opacity-20"></div>
              <div className="relative bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-semibold text-gray-700">Kepuasan Pengguna</span>
                      <span className="text-2xl font-bold text-gray-900">98%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full animate-progressBar" style={{ width: '98%' }}></div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-semibold text-gray-700">Kecepatan Sistem</span>
                      <span className="text-2xl font-bold text-gray-900">95%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full animate-progressBar" style={{ width: '95%', animationDelay: '200ms' }}></div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-semibold text-gray-700">Keamanan Data</span>
                      <span className="text-2xl font-bold text-gray-900">99%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-purple-500 to-purple-600 rounded-full animate-progressBar" style={{ width: '99%', animationDelay: '400ms' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-20 bg-gradient-to-r from-blue-600 via-indigo-700 to-purple-700 overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMSIgb3BhY2l0eT0iMC4xIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20"></div>
        
        <div className="relative max-w-4xl mx-auto text-center px-6 lg:px-10 space-y-8">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-white">
            Siap Meningkatkan Efisiensi Sekolah Anda?
          </h2>
          <p className="text-xl text-blue-100">
            Bergabunglah dengan ratusan sekolah yang telah merasakan manfaatnya
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-8 py-4 text-blue-600 font-bold shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95"
            >
              Mulai Gratis
              <ArrowRightIcon />
            </Link>
            <a
              href="#fitur"
              className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-white px-8 py-4 text-white font-bold hover:bg-white/10 transition-all duration-300 transform hover:scale-105 active:scale-95"
            >
              Pelajari Lebih Lanjut
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden">
                  <Image
                    src="/logo smkn2 baleendah remove bg.png"
                    alt="SMKN 2 Baleendah Logo"
                    width={40}
                    height={40}
                    className="object-contain"
                  />
                </div>
                <span className="text-xl font-bold text-white">
                  SMKN 2 Baleendah
                </span>
              </div>
              <p className="text-sm text-gray-400">
                Platform manajemen sekolah modern untuk pendidikan yang lebih baik.
              </p>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-4">Produk</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-blue-400 transition-colors">Fitur</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Harga</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Demo</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-4">Perusahaan</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-blue-400 transition-colors">Tentang Kami</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Karir</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-4">Dukungan</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-blue-400 transition-colors">Bantuan</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Dokumentasi</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Kontak</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-400">
              © {new Date().getFullYear()} Sistem Informasi Sekolah. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm">
              <a href="#" className="hover:text-blue-400 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-blue-400 transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>

      <style jsx>{`
        @keyframes fadeInUp {
          0% { opacity: 0; transform: translateY(30px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes fadeInLeft {
          0% { opacity: 0; transform: translateX(-30px); }
          100% { opacity: 1; transform: translateX(0); }
        }
        
        @keyframes fadeInRight {
          0% { opacity: 0; transform: translateX(30px); }
          100% { opacity: 1; transform: translateX(0); }
        }
        
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }

        @keyframes progressBar {
          from { width: 0; }
        }
        
        .animate-fadeInUp { 
          animation: fadeInUp 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; 
        }
        
        .animate-fadeInLeft { 
          animation: fadeInLeft 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; 
        }
        
        .animate-fadeInRight { 
          animation: fadeInRight 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; 
        }
        
        .animate-blob {
          animation: blob 7s infinite;
        }
        
        .animation-delay-2000 {
          animation-delay: 2s;
        }

        .animate-progressBar {
          animation: progressBar 1.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
}