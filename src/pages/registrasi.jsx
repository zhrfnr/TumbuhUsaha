import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Leaf,
  ArrowLeft,
  ArrowRight,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
} from "lucide-react";

export default function Registrasi() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const focus =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600";

  const fields = [
    {
      key: "name",
      label: "Nama lengkap",
      type: "text",
      placeholder: "Masukkan nama lengkap",
      autoComplete: "name",
      icon: User,
    },
    {
      key: "email",
      label: "Email",
      type: "email",
      placeholder: "nama@email.com",
      autoComplete: "email",
      icon: Mail,
    },
    {
      key: "phone",
      label: "Nomor WhatsApp",
      type: "tel",
      placeholder: "Contoh: 081234567890",
      autoComplete: "tel",
      icon: Phone,
    },
  ];

  async function handleRegister(event) {
    event.preventDefault();
    if (loading) return;

    setError("");

    if (!form.name.trim() || !form.phone.trim()) {
      setError("Nama dan nomor WhatsApp wajib diisi.");
      return;
    }

    if (!form.password.trim()) {
      setError("Kata sandi tidak boleh hanya berisi spasi.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api-sisehat/register.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.name.trim(),
          email: form.email.trim(),
          whatsapp: form.phone.trim(),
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
          result.message || "Pendaftaran gagal. Silakan coba kembali."
        );
        return;
      }

      setForm({ name: "", email: "", phone: "", password: "" });
      setSuccess(true);
    } catch {
      setError(
        "Belum dapat terhubung ke layanan pendaftaran. Pastikan backend TumbuhUsaha sudah berjalan."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f8f2] text-[#143d30] lg:grid lg:grid-cols-2">
      {/* Panel desktop */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#123e30] p-12 text-white lg:flex xl:p-16">
        <div
          aria-hidden="true"
          className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full border-[60px] border-white/5"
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
            MULAI LANGKAH ANDA
          </span>

          <h1 className="mt-8 text-5xl font-extrabold leading-tight tracking-tight xl:text-6xl">
            Usaha Anda
            <br />
            punya banyak
            <br />
            <span className="text-lime-200">potensi.</span>
          </h1>

          <p className="mt-6 max-w-md text-lg leading-relaxed text-emerald-100/80">
            Buat akun untuk mengenali kondisi usaha dan menemukan
            langkah perbaikan yang lebih terarah.
          </p>

          <div className="mt-10 space-y-4">
            {[
              "Kenali kondisi usaha melalui penilaian.",
              "Pahami hasil dalam tampilan ringkas.",
              "Temukan rekomendasi untuk berkembang.",
            ].map((text) => (
              <div key={text} className="flex items-start gap-3">
                <CheckCircle2
                  size={20}
                  className="mt-0.5 shrink-0 text-lime-200"
                  aria-hidden="true"
                />
                <p className="text-sm leading-relaxed text-emerald-100">
                  {text}
                </p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-emerald-100/60">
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

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <div className="mb-7 flex items-center gap-3 lg:hidden">
            <span className="rounded-2xl bg-[#14543c] p-3 text-lime-200">
              <Leaf size={24} aria-hidden="true" />
            </span>
            <span className="text-2xl font-extrabold">TumbuhUsaha.</span>
          </div>

          <div className="rounded-[28px] border border-emerald-900/10 bg-white p-6 shadow-xl shadow-emerald-950/5 sm:p-9">
            {success ? (
              <div role="status" className="py-8 text-center">
                <CheckCircle2
                  size={52}
                  className="mx-auto text-emerald-600"
                  aria-hidden="true"
                />
                <h2 className="mt-5 text-2xl font-bold">
                  Akun berhasil dibuat!
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#526b60]">
                  Silakan masuk menggunakan email dan kata sandi
                  yang baru Anda daftarkan.
                </p>
                <Link
                  to="/login"
                  className={`mt-7 inline-flex items-center gap-3 rounded-2xl bg-[#14543c] px-6 py-4 font-semibold text-white hover:bg-emerald-800 ${focus}`}
                >
                  Lanjut ke Halaman Masuk
                  <ArrowRight size={19} aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                  Awal perjalanan Anda
                </span>

                <h2 className="mt-3 text-3xl font-extrabold tracking-tight">
                  Buat akun TumbuhUsaha
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-[#526b60]">
                  Isi data berikut untuk memulai.
                </p>

                <form
                  onSubmit={handleRegister}
                  className="mt-7 space-y-5"
                >
                  {fields.map((field) => {
                    const Icon = field.icon;

                    return (
                      <div key={field.key}>
                        <label
                          htmlFor={`register-${field.key}`}
                          className="text-sm font-semibold"
                        >
                          {field.label}
                        </label>

                        <div className="mt-2 flex items-center gap-3 rounded-2xl border border-emerald-900/15 bg-[#f8faf6] px-4 focus-within:ring-2 focus-within:ring-emerald-600">
                          <Icon
                            size={19}
                            className="shrink-0 text-emerald-700"
                            aria-hidden="true"
                          />
                          <input
                            id={`register-${field.key}`}
                            name={field.key}
                            type={field.type}
                            autoComplete={field.autoComplete}
                            required
                            placeholder={field.placeholder}
                            value={form[field.key]}
                            onChange={(event) =>
                              setForm({
                                ...form,
                                [field.key]: event.target.value,
                              })
                            }
                            className="min-w-0 w-full bg-transparent py-3.5 outline-none placeholder:text-slate-400"
                          />
                        </div>
                      </div>
                    );
                  })}

                  <div>
                    <label
                      htmlFor="register-password"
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
                        id="register-password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        required
                        minLength={8}
                        aria-describedby="password-hint"
                        placeholder="Buat kata sandi"
                        value={form.password}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            password: event.target.value,
                          })
                        }
                        className="min-w-0 w-full bg-transparent py-3.5 outline-none placeholder:text-slate-400"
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

                    <p
                      id="password-hint"
                      className="mt-2 text-xs text-[#526b60]"
                    >
                      Gunakan minimal 8 karakter.
                    </p>
                  </div>

                  <div className="flex items-start gap-3">
                    <input
                      id="register-terms"
                      name="terms"
                      type="checkbox"
                      required
                      className={`mt-1 h-4 w-4 shrink-0 accent-emerald-700 ${focus}`}
                    />
                    <div className="text-xs leading-relaxed text-[#526b60]">
                      <label htmlFor="register-terms">
                        Saya menyetujui{" "}
                      </label>
                      <Link
                        to="/syarat-ketentuan"
                        className={`rounded font-semibold text-emerald-700 underline ${focus}`}
                      >
                        Syarat & Ketentuan
                      </Link>{" "}
                      dan telah membaca{" "}
                      <Link
                        to="/privasi"
                        className={`rounded font-semibold text-emerald-700 underline ${focus}`}
                      >
                        Kebijakan Privasi
                      </Link>
                      .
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
                    {loading ? "Membuat akun..." : "Buat Akun"}
                    {!loading && (
                      <ArrowRight size={19} aria-hidden="true" />
                    )}
                  </button>
                </form>

                <p className="mt-6 text-center text-sm text-[#526b60]">
                  Sudah punya akun?{" "}
                  <Link
                    to="/login"
                    className={`rounded font-bold text-emerald-700 hover:underline ${focus}`}
                  >
                    Masuk di sini
                  </Link>
                </p>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}