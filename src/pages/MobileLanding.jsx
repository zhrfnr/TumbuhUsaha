import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  ClipboardList,
  Leaf,
  Lightbulb,
} from "lucide-react";

export default function MobileLanding() {
  const steps = [
    {
      icon: ClipboardList,
      title: "Isi Penilaian",
      description: "Ceritakan kondisi usaha melalui pertanyaan sederhana.",
    },
    {
      icon: BarChart3,
      title: "Pahami Hasilnya",
      description: "Kenali kekuatan dan hal yang perlu diperbaiki.",
    },
    {
      icon: Lightbulb,
      title: "Ambil Langkah",
      description: "Temukan saran untuk membantu usaha berkembang.",
    },
  ];

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#f4f8f2] text-[#143d30]">
      {/* Dekorasi latar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-16 -z-10 h-72 w-72 rounded-full bg-lime-200/60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-[500px] -z-10 h-80 w-80 rounded-full bg-emerald-200/40 blur-3xl"
      />

      <div className="mx-auto max-w-2xl px-6 pb-8 pt-7 sm:px-10">
        {/* Logo */}
        <header className="flex items-center justify-between gap-4">
          <Link
            to="/"
            aria-label="TumbuhUsaha, halaman utama"
            className="flex items-center gap-2.5 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#14543c] text-lime-200 shadow-sm">
              <Leaf size={22} aria-hidden="true" />
            </span>
            <span className="text-xl font-extrabold tracking-tight">
              TumbuhUsaha<span className="text-emerald-600">.</span>
            </span>
          </Link>

          <span className="rounded-full border border-emerald-900/10 bg-white/70 px-3 py-1.5 text-xs font-medium text-emerald-800">
            Untuk UMKM
          </span>
        </header>

        {/* Bagian utama */}
        <section className="pt-14 sm:pt-20">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-800/10 bg-white/80 px-3 py-2 text-xs font-semibold text-emerald-800">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-emerald-500"
            />
            Langkah kecil, usaha lebih sehat
          </div>

          <h1 className="mt-6 text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-6xl">
            Usaha sehat.
            <br />
            <span className="text-emerald-600">Tumbuh lebih</span>
            <br />
            percaya diri.
          </h1>

          <p className="mt-5 max-w-md text-base leading-relaxed text-[#526b60]">
            Kenali kondisi usaha Anda lewat penilaian sederhana.
            Pahami hasilnya dan temukan langkah perbaikan yang tepat.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <Link
              to="/registrasi"
              className="flex items-center justify-center gap-3 rounded-2xl bg-[#14543c] px-6 py-4 font-semibold text-white shadow-lg shadow-emerald-900/15 transition hover:bg-[#0d402d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
            >
              Daftar & Mulai
              <ArrowRight size={19} aria-hidden="true" />
            </Link>

            <Link
              to="/login"
              className="flex items-center justify-center rounded-2xl border border-emerald-900/15 bg-white/80 px-6 py-4 font-semibold text-[#14543c] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
            >
              Masuk ke Akun
            </Link>
          </div>

          {/* Kartu ilustrasi */}
          <div className="relative mt-10 overflow-hidden rounded-[28px] bg-[#123e30] p-6 text-white shadow-xl shadow-emerald-950/10 sm:p-8">
            <div
              aria-hidden="true"
              className="absolute -right-12 -top-12 h-44 w-44 rounded-full border-[28px] border-white/5"
            />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-emerald-200">
                  Kenali usaha Anda
                </p>
                <h2 className="mt-2 text-2xl font-bold leading-tight">
                  Lihat potensinya.
                  <br />
                  Tentukan langkahnya.
                </h2>
              </div>

              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-lime-200 text-[#123e30]">
                <BarChart3 size={24} aria-hidden="true" />
              </span>
            </div>

            <div
              aria-hidden="true"
              className="relative mt-7 flex h-24 items-end gap-3 rounded-2xl bg-white/5 px-4 pt-4"
            >
              {[30, 48, 38, 65, 56, 82, 100].map((height, index) => (
                <div
                  key={index}
                  style={{ height: `${height}%` }}
                  className={`flex-1 rounded-t-lg ${
                    index === 6 ? "bg-lime-200" : "bg-emerald-400/50"
                  }`}
                />
              ))}
            </div>

            <p className="mt-4 text-xs leading-relaxed text-emerald-100/75">
              Ilustrasi pertumbuhan. Hasil penilaian akan mengikuti
              kondisi usaha Anda.
            </p>
          </div>
        </section>

        {/* Penjelasan alur */}
        <section className="mt-12">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
            Mulai dengan mudah
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight">
            Kenali. Pahami. Kembangkan.
          </h2>

          <div className="mt-5 space-y-3">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.title}
                  className="flex items-start gap-4 rounded-2xl border border-emerald-900/5 bg-white/80 p-4"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eaf3e5] text-emerald-800">
                    <Icon size={21} aria-hidden="true" />
                  </span>

                  <div className="flex-1">
                    <h3 className="font-bold">{step.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#526b60]">
                      {step.description}
                    </p>
                  </div>

                  <span
                    aria-hidden="true"
                    className="pt-1 text-xs font-semibold text-emerald-800/40"
                  >
                    0{index + 1}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <footer className="mt-10 border-t border-emerald-900/10 pt-5 text-center text-xs text-[#526b60]">
          TumbuhUsaha · Teman bertumbuh UMKM
        </footer>
      </div>
    </main>
  );
}