import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Leaf, Menu, X, LogOut, User } from "lucide-react";

function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
}

export default function NavbarDashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notice, setNotice] = useState(null);
  const [, refreshProfile] = useState(0);

  const user = readStorage("user");
  const profile = readStorage("profileData");
  const userId = user?.id_user;
  const name = profile?.nama || user?.username || user?.name || "Pengguna";

  const menu = [
    { name: "Ringkasan", path: "/beranda" },
    { name: "Evaluasi Usaha", path: "/asesmen" },
    { name: "Tolok Ukur", path: "/perbandingan" },
    { name: "Langkah Pengembangan", path: "/rekomendasi" },
    { name: "Jelajah UMKM", path: "/eksplorasi" },
  ];

  const focus =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600";

  useEffect(() => {
    if (!userId) return;

    const controller = new AbortController();

    async function syncProfile() {
      try {
        const response = await fetch(
          `/api-sisehat/get_profile.php?id_user=${encodeURIComponent(userId)}`,
          { signal: controller.signal }
        );

        if (!response.ok) return;

        const result = await response.json();

        if (controller.signal.aborted) return;

        if (result.status === "success" && result.data) {
          localStorage.setItem("profileData", JSON.stringify(result.data));
          localStorage.setItem("profileComplete", "true");
          refreshProfile((value) => value + 1);
        } else if (result.status === "error") {
          localStorage.setItem("profileComplete", "false");
        }
      } catch {
        // Jika koneksi gagal, pertahankan data profil lokal.
      }
    }

    syncProfile();
    return () => controller.abort();
  }, [userId, location.pathname]);

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setNotice(null);
      }
    }

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  function openPage(item) {
    setMobileOpen(false);
    setNotice(null);

    const currentProfile = readStorage("profileData");

    const profileReady =
      localStorage.getItem("profileComplete") === "true" ||
      Boolean(
        (currentProfile?.namaUsaha || currentProfile?.nama_usaha) &&
          (currentProfile?.jenisUsaha || currentProfile?.jenis_usaha) &&
          currentProfile?.kategori &&
          (currentProfile?.lamaUsaha || currentProfile?.lama_usaha) &&
          (currentProfile?.usia || currentProfile?.usia_pemilik) &&
          (currentProfile?.role || currentProfile?.posisi)
      );

    const assessment = readStorage("hasilAnalisis");

    const assessmentReady =
      localStorage.getItem("assessmentComplete") === "true" ||
      Boolean(assessment?.factors?.length);

    const needsProfile = [
      "/asesmen",
      "/perbandingan",
      "/rekomendasi",
    ].includes(item.path);

    if (needsProfile && !profileReady) {
      setNotice({
        title: "Lengkapi profil usaha dulu",
        text: "Isi profil usaha Anda sebelum melanjutkan ke fitur ini.",
        path: "/profil",
        button: "Lengkapi Profil",
      });
      return;
    }

    if (
      ["/perbandingan", "/rekomendasi"].includes(item.path) &&
      !assessmentReady
    ) {
      setNotice({
        title: "Isi asesmen terlebih dahulu",
        text: "Hasil penilaian diperlukan untuk melihat perbandingan dan rekomendasi.",
        path: "/asesmen",
        button: "Isi Asesmen",
      });
      return;
    }

    navigate(item.path);
  }

  function logout() {
    if (!window.confirm("Keluar dari akun TumbuhUsaha?")) return;

    [
      "isLogin",
      "user",
      "profileData",
      "profileComplete",
      "assessmentComplete",
      "hasilAnalisis",
      "lastAssessmentDate",
    ].forEach((key) => localStorage.removeItem(key));

    setMobileOpen(false);
    navigate("/");
  }

  function renderMenuItem(item) {
    const active = location.pathname === item.path;

    return (
      <button
        key={item.path}
        type="button"
        onClick={() => openPage(item)}
        aria-current={active ? "page" : undefined}
        className={`rounded-xl px-4 py-3 text-left text-sm transition ${focus} ${
          active
            ? "bg-[#14543c] font-semibold text-white shadow-sm"
            : "text-[#526b60] hover:bg-emerald-50 hover:text-emerald-900"
        }`}
      >
        {item.name}
      </button>
    );
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-emerald-900/10 bg-[#f4f8f2]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-8">
          <Link
            to="/beranda"
            onClick={() => {
              setMobileOpen(false);
              setNotice(null);
            }}
            className={`flex shrink-0 items-center gap-2.5 rounded-lg ${focus}`}
          >
            <span className="rounded-xl bg-[#14543c] p-2.5 text-lime-200">
              <Leaf size={21} aria-hidden="true" />
            </span>
            <span className="text-xl font-extrabold tracking-tight text-emerald-950">
              TumbuhUsaha<span className="text-emerald-600">.</span>
            </span>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-1 xl:flex"
          >
            {menu.map(renderMenuItem)}
          </nav>

          <div className="hidden items-center gap-3 xl:flex">
            <Link
              to="/profil"
              className={`flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white px-3 py-2 text-sm text-emerald-950 hover:bg-emerald-50 ${focus}`}
            >
              <User size={17} aria-hidden="true" />
              <span className="max-w-[100px] truncate">{name}</span>
            </Link>

            <button
              type="button"
              onClick={logout}
              aria-label="Keluar dari akun"
              className={`rounded-xl p-3 text-[#526b60] hover:bg-red-50 hover:text-red-700 ${focus}`}
            >
              <LogOut size={19} aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(!mobileOpen);
              setNotice(null);
            }}
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileOpen}
            aria-controls="dashboard-mobile-menu"
            className={`rounded-xl border border-emerald-900/10 bg-white p-2.5 text-emerald-900 xl:hidden ${focus}`}
          >
            {mobileOpen ? (
              <X size={23} aria-hidden="true" />
            ) : (
              <Menu size={23} aria-hidden="true" />
            )}
          </button>
        </div>

        {mobileOpen && (
          <nav
            id="dashboard-mobile-menu"
            aria-label="Navigasi utama"
            className="max-h-[70vh] overflow-y-auto border-t border-emerald-900/10 bg-white px-5 py-4 xl:hidden"
          >
            <p className="mb-3 truncate px-4 text-sm font-semibold text-emerald-900">
              Halo, {name}
            </p>

            <div className="grid gap-1">
              {menu.map(renderMenuItem)}

              <Link
                to="/profil"
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-4 py-3 text-sm text-[#526b60] hover:bg-emerald-50 ${focus}`}
              >
                Profil Saya
              </Link>

              <button
                type="button"
                onClick={logout}
                className={`rounded-xl px-4 py-3 text-left text-sm text-red-700 hover:bg-red-50 ${focus}`}
              >
                Keluar
              </button>
            </div>
          </nav>
        )}
      </header>

      {notice && (
        <section
          role="alert"
          aria-label={notice.title}
          className="border-b border-emerald-200 bg-emerald-50"
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 lg:px-8">
            <div>
              <h2 className="font-bold text-emerald-950">
                {notice.title}
              </h2>
              <p className="mt-1 text-sm text-emerald-800">
                {notice.text}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <Link
                to={notice.path}
                onClick={() => setNotice(null)}
                className={`rounded-xl bg-[#14543c] px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800 ${focus}`}
              >
                {notice.button}
              </Link>

              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Tutup pemberitahuan"
                className={`rounded-lg p-2 text-emerald-800 ${focus}`}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      )}
    </>
  );
}