import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Leaf,
  ArrowLeft,
  ArrowRight,
  Mail,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  async function handleLogin(event) {
    event.preventDefault();
    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api-sisehat/login.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email.trim(),
          password: form.password,
        }),
      });

      const contentType = response.headers.get("content-type") || "";

      if (!contentType.includes("application/json")) {
        throw new Error("BACKEND_UNAVAILABLE");
      }

      const result = await response.json();

      if (!response.ok || result.status !== "success") {
        setError(
          result.message || "Gagal masuk. Periksa email dan kata sandi Anda."
        );
        return;
      }

      if (!result.user) {
        throw new Error("INVALID_RESPONSE");
      }

      localStorage.setItem("isLogin", "true");
      localStorage.setItem("user", JSON.stringify(result.user));
      localStorage.setItem(
        "profileComplete",
        result.profileComplete ? "true" : "false"
      );
      localStorage.setItem(
        "profileData",
        JSON.stringify({ nama: result.user.username })
      );

      navigate("/beranda");
    } catch {
      setError(
        "Belum dapat terhubung ke layanan masuk. Pastikan backend TumbuhUsaha sudah berjalan."
      );
    } finally {
      setLoading(false);
    }
  }

  const focus =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600";

  return (
    <main className="min-h-screen bg-[#f4f8f2] text-[#143d30] lg:grid lg:grid-cols-2">
      {/* Panel desktop */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#123e30] p-12 text-white lg:flex xl:p-16">
        <div
          aria-hidden="true"
          className="absolute -right-32 -top-32 h-96 w-96 rounded-full border-[60px] border-white/5"
        />

        <Link
          to="/"
          className={`relative flex w-fit items-center gap-3 rounded-lg ${focus}`}
        >
          <span className="rounded-2xl bg-lime-200 p-3 text-[#123e30]">
            <Leaf size={25} aria-hidden="true" />
          </span>
          <span className="text-2xl font-extrabold">TumbuhUsaha.</span>
        </Link>

        <div className="relative py-16">
          <span className="rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-lime-200">
            TEMAN BERTUMBUH UMKM
          </span>

          <h1 className="mt-8 text-5xl font-extrabold leading-tight tracking-tight xl:text-6xl">
            Langkah baik
            <br />
            dimulai dari
            <br />
            <span className="text-lime-200">usaha Anda.</span>
          </h1>

          <p className="mt-6 max-w-md text-lg leading-relaxed text-emerald-100/80">
            Kembali kenali kondisi usaha dan temukan peluang
            perbaikan untuk terus berkembang.
          </p>

          <div className="mt-10 rounded-3xl border border-white/10 bg-white/5 p-6">
            <p className="font-semibold text-lime-200">
              Kenali. Pahami. Kembangkan.
            </p>
            <p className="mt-2 text-sm leading-relaxed text-emerald-100/80">
              Penilaian sederhana untuk membantu Anda memahami
              kondisi usaha secara lebih terarah.
            </p>
          </div>
        </div>

        <p className="text-xs text-emerald-100/60">
          TumbuhUsaha · Teman bertumbuh UMKM
        </p>
      </aside>

      {/* Form desktop dan HP */}
      <section className="flex min-h-screen flex-col px-6 py-8 sm:px-12">
        <Link
          to="/"
          className={`inline-flex w-fit items-center gap-2 rounded text-sm text-emerald-800 ${focus}`}
        >
          <ArrowLeft size={17} aria-hidden="true" />
          Kembali ke beranda
        </Link>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="rounded-2xl bg-[#14543c] p-3 text-lime-200">
              <Leaf size={24} aria-hidden="true" />
            </span>
            <span className="text-2xl font-extrabold">TumbuhUsaha.</span>
          </div>

          <div className="rounded-[28px] border border-emerald-900/10 bg-white p-6 shadow-xl shadow-emerald-950/5 sm:p-9">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              Selamat datang kembali
            </span>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight">
              Masuk ke TumbuhUsaha
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[#526b60]">
              Lanjutkan langkah Anda untuk membangun usaha yang
              lebih sehat.
            </p>

            <form onSubmit={handleLogin} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="login-email"
                  className="text-sm font-semibold"
                >
                  Email
                </label>

                <div className="mt-2 flex items-center gap-3 rounded-2xl border border-emerald-900/15 bg-[#f8faf6] px-4 focus-within:ring-2 focus-within:ring-emerald-600">
                  <Mail
                    size={19}
                    className="shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    required
                    placeholder="nama@email.com"
                    value={form.email}
                    onChange={(event) =>
                      setForm({ ...form, email: event.target.value })
                    }
                    className="min-w-0 w-full bg-transparent py-4 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="text-sm font-semibold"
                >
                  Kata sandi
                </label>

                <div className="mt-2 flex items-center gap-3 rounded-2xl border border-emerald-900/15 bg-[#f8faf6] px-4 focus-within:ring-2 focus-within:ring-emerald-600">
                  <Lock
                    size={19}
                    className="shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    placeholder="Masukkan kata sandi"
                    value={form.password}
                    onChange={(event) =>
                      setForm({ ...form, password: event.target.value })
                    }
                    className="min-w-0 w-full bg-transparent py-4 outline-none placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword
                        ? "Sembunyikan kata sandi"
                        : "Tampilkan kata sandi"
                    }
                    aria-pressed={showPassword}
                    className={`shrink-0 rounded-lg p-2 text-emerald-800 ${focus}`}
                  >
                    {showPassword ? (
                      <EyeOff size={19} aria-hidden="true" />
                    ) : (
                      <Eye size={19} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-relaxed text-red-700"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`flex w-full items-center justify-center gap-3 rounded-2xl bg-[#14543c] px-5 py-4 font-semibold text-white shadow-lg shadow-emerald-900/10 transition hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60 ${focus}`}
              >
                {loading ? "Sedang masuk..." : "Masuk ke Akun"}
                {!loading && (
                  <ArrowRight size={19} aria-hidden="true" />
                )}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-[#526b60]">
              Belum punya akun?{" "}
              <Link
                to="/registrasi"
                className={`rounded font-bold text-emerald-700 hover:underline ${focus}`}
              >
                Daftar sekarang
              </Link>
            </p>
          </div>

          <p className="mt-6 text-center text-xs text-[#526b60]">
            Usaha sehat dimulai dari memahami kondisinya.
          </p>
        </div>
      </section>
    </main>
  );
}