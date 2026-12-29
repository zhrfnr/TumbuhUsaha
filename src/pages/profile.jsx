import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Briefcase, ArrowRight } from "lucide-react";
import NavbarDashboard from "../components/NavbarDashboard";

const fields = [
  {
    key: "namaUsaha",
    label: "Nama usaha",
    type: "text",
    placeholder: "Contoh: Kedai Kopi Senja",
  },
  {
    key: "jenisUsaha",
    label: "Jenis usaha",
    type: "text",
    placeholder: "Contoh: Kedai kopi",
  },
  {
    key: "lamaUsaha",
    label: "Lama usaha berjalan (tahun)",
    type: "number",
    placeholder: "Contoh: 2",
    min: 0,
  },
  {
    key: "usia",
    label: "Usia Anda (tahun)",
    type: "number",
    placeholder: "Contoh: 25",
    min: 1,
  },
];

export default function Profil() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    namaUsaha: "",
    jenisUsaha: "",
    kategori: "",
    lamaUsaha: "",
    usia: "",
    role: "",
    gender: "",
  });

  const inputStyle =
    "mt-2 w-full rounded-2xl border border-emerald-900/15 bg-[#f8faf6] px-4 py-3.5 text-[#143d30] outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-600";

  const focus =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600";

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;

    setError("");

    if (!form.namaUsaha.trim() || !form.jenisUsaha.trim()) {
      setError("Nama dan jenis usaha wajib diisi.");
      return;
    }

    let user;

    try {
      user = JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      user = null;
    }

    if (!user?.id_user) {
      setError("Sesi akun tidak ditemukan. Silakan masuk kembali.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api-sisehat/save_profile.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_user: user.id_user,
          nama_usaha: form.namaUsaha.trim(),
          jenis_usaha: form.jenisUsaha.trim(),
          kategori: form.kategori,
          lama_usaha: Number(form.lamaUsaha),
          usia_pemilik: Number(form.usia),
          posisi: form.role,
          jenis_kelamin: form.gender,
        }),
      });

      const result = await response.json();

      if (!response.ok || result.status !== "success") {
        setError(result.message || "Profil belum berhasil disimpan.");
        return;
      }

      localStorage.setItem(
        "profileData",
        JSON.stringify({
          ...form,
          nama: user.username || user.name || "",
          namaUsaha: form.namaUsaha.trim(),
          jenisUsaha: form.jenisUsaha.trim(),
        })
      );
      localStorage.setItem("profileComplete", "true");

      navigate("/asesmen");
    } catch {
      setError(
        "Belum dapat terhubung ke layanan penyimpanan. Periksa Apache, MySQL, dan koneksi backend."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f4f8f2] text-[#143d30]">
      <NavbarDashboard />

      <main className="mx-auto max-w-4xl px-5 py-8 sm:px-8 sm:py-12">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
          Sebelum mulai penilaian
        </p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Kenalan dengan usaha Anda.
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#526b60]">
          Lengkapi informasi berikut agar penilaian sesuai dengan
          posisi Anda di dalam usaha.
        </p>

        <section className="mt-8 overflow-hidden rounded-[28px] border border-emerald-900/10 bg-white shadow-xl shadow-emerald-950/5">
          <div className="flex items-center gap-4 border-b border-emerald-900/10 bg-[#edf4e8] p-6 sm:px-8">
            <span className="rounded-2xl bg-[#14543c] p-3 text-lime-200">
              <Briefcase size={24} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-bold">Profil Usaha</h2>
              <p className="mt-1 text-sm text-[#526b60]">
                Semua kolom wajib diisi.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid gap-6 p-6 sm:grid-cols-2 sm:p-8">
              {fields.map((field) => (
                <div key={field.key} className="min-w-0">
                  <label
                    htmlFor={`profile-${field.key}`}
                    className="text-sm font-semibold"
                  >
                    {field.label}
                  </label>
                  <input
                    id={`profile-${field.key}`}
                    name={field.key}
                    type={field.type}
                    min={field.min}
                    step={field.type === "number" ? 1 : undefined}
                    required
                    placeholder={field.placeholder}
                    value={form[field.key]}
                    onChange={handleChange}
                    className={inputStyle}
                  />
                  {field.key === "lamaUsaha" && (
                    <p className="mt-2 text-xs text-[#526b60]">
                      Isi 0 jika usaha berjalan kurang dari satu tahun.
                    </p>
                  )}
                </div>
              ))}

              <div>
                <label
                  htmlFor="profile-category"
                  className="text-sm font-semibold"
                >
                  Kategori usaha
                </label>
                <select
                  id="profile-category"
                  name="kategori"
                  required
                  value={form.kategori}
                  onChange={handleChange}
                  className={inputStyle}
                >
                  <option value="">Pilih kategori usaha</option>
                  {[
                    "Kuliner",
                    "Fashion",
                    "Retail",
                    "Jasa",
                    "Kerajinan",
                    "Teknologi",
                    "Lainnya",
                  ].map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="profile-gender"
                  className="text-sm font-semibold"
                >
                  Jenis kelamin
                </label>
                <select
                  id="profile-gender"
                  name="gender"
                  required
                  value={form.gender}
                  onChange={handleChange}
                  className={inputStyle}
                >
                  <option value="">Pilih jenis kelamin</option>
                  <option value="Perempuan">Perempuan</option>
                  <option value="Laki-laki">Laki-laki</option>
                </select>
              </div>

              <fieldset className="sm:col-span-2">
                <legend className="text-sm font-semibold">
                  Posisi Anda dalam usaha
                </legend>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {["Pemilik", "Karyawan"].map((role) => (
                    <label
                      key={role}
                      className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition ${
                        form.role === role
                          ? "border-emerald-700 bg-emerald-50"
                          : "border-emerald-900/15 hover:bg-[#f8faf6]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="role"
                        value={role}
                        checked={form.role === role}
                        onChange={handleChange}
                        required
                        className={`h-4 w-4 shrink-0 accent-emerald-700 ${focus}`}
                      />
                      <span>
                        <span className="block text-sm font-bold">
                          {role}
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-[#526b60]">
                          {role === "Pemilik"
                            ? "Menilai kondisi dan pengelolaan usaha."
                            : "Menilai lingkungan kerja dan kepemimpinan."}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-700 sm:col-span-2"
                >
                  {error}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-emerald-900/10 p-6 sm:px-8">
              <Link
                to="/beranda"
                className={`rounded text-sm font-medium text-[#526b60] hover:text-emerald-900 ${focus}`}
              >
                Kembali ke beranda
              </Link>

              <button
                type="submit"
                disabled={loading}
                className={`inline-flex items-center justify-center gap-3 rounded-2xl bg-[#14543c] px-6 py-4 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60 ${focus}`}
              >
                {loading ? "Menyimpan..." : "Simpan & Mulai Asesmen"}
                {!loading && (
                  <ArrowRight size={18} aria-hidden="true" />
                )}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}