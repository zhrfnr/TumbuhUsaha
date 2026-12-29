import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, ClipboardList } from "lucide-react";
import NavbarDashboard from "../components/NavbarDashboard";

const ownerSections = [
  {
    title: "Organizational Values",
    label: "Nilai Organisasi",
    max: 5,
    questions: [
      "Saya tidak ragu untuk menyampaikan kesulitan kerja kepada tim.",
      "Terdapat suasana kekeluargaan dalam lingkungan usaha.",
      "Semangat kerja dalam usaha tinggi.",
      "Kerja sama tim berjalan baik.",
      "Terdapat rasa saling percaya dalam usaha.",
      "Saya memandang usaha sebagai bentuk ibadah.",
    ],
  },
  {
    title: "Institutional Resources",
    label: "Sumber Daya Kelembagaan",
    max: 3,
    questions: [
      "Usaha memiliki Nomor Induk Berusaha (NIB).",
      "Usaha mendapatkan bantuan pendanaan dari pemerintah.",
      "Usaha berpartisipasi dalam kegiatan pemerintah.",
      "Usaha menjalin kerja sama dengan pelaku usaha lain.",
      "Usaha memanfaatkan pemasaran digital.",
      "Usaha memiliki sumber keuangan yang jelas.",
    ],
  },
  {
    title: "Operational Stability",
    label: "Stabilitas Operasional",
    max: 5,
    questions: [
      "Gaji karyawan dibayarkan tepat waktu.",
      "Peralatan usaha memadai.",
      "Ketersediaan bahan baku stabil.",
      "Permintaan produk stabil.",
      "Usaha memiliki hubungan jangka panjang dengan pelanggan.",
    ],
  },
  {
    title: "Economic Performance",
    label: "Kinerja Ekonomi",
    max: 5,
    questions: [
      "Jangkauan pasar usaha berkembang.",
      "Penjualan usaha meningkat.",
      "Utang usaha terkendali.",
      "Arus kas usaha berjalan baik.",
    ],
  },
];

const employeeSections = [
  {
    title: "Organizational Values",
    label: "Nilai Organisasi",
    max: 5,
    questions: [
      "Saya merasa nyaman bekerja di lingkungan ini.",
      "Karyawan saling membantu satu sama lain.",
      "Hubungan antar rekan kerja berjalan baik.",
      "Saya merasa dihargai di tempat kerja.",
    ],
  },
  {
    title: "Quality of Workplace",
    label: "Kualitas Tempat Kerja",
    max: 5,
    questions: [
      "Lingkungan kerja nyaman.",
      "Jam kerja sesuai.",
      "Risiko kecelakaan kerja rendah.",
      "Beban kerja sesuai kemampuan.",
    ],
  },
  {
    title: "Leader Involvement",
    label: "Keterlibatan Pemimpin",
    max: 5,
    questions: [
      "Pemimpin bersikap adil.",
      "Pemimpin mendengarkan masukan karyawan.",
      "Pemimpin dekat dengan karyawan.",
    ],
  },
];

function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
}

export default function Asesmen() {
  const navigate = useNavigate();
  const headingRef = useRef(null);
  const submitting = useRef(false);

  const user = readStorage("user");
  const profile = readStorage("profileData");
  const role = profile?.role || profile?.posisi;

  const sections =
    role === "Karyawan" ? employeeSections : ownerSections;

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const current = sections[step];

  const totalQuestions = sections.reduce(
    (total, section) => total + section.questions.length,
    0
  );

  const answered = Object.keys(answers).length;
  const progress = Math.round((answered / totalQuestions) * 100);

  const focus =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600";

  function moveStep(nextStep) {
    setError("");
    setStep(nextStep);

    requestAnimationFrame(() => {
      headingRef.current?.focus();
      headingRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting.current) return;

    const currentComplete = current.questions.every(
      (_, index) => answers[`${step}-${index}`] !== undefined
    );

    if (!currentComplete) {
      setError("Jawab semua pertanyaan pada bagian ini terlebih dahulu.");
      return;
    }

    if (step < sections.length - 1) {
      moveStep(step + 1);
      return;
    }

    const allComplete = sections.every((section, sectionIndex) =>
      section.questions.every(
        (_, questionIndex) =>
          answers[`${sectionIndex}-${questionIndex}`] !== undefined
      )
    );

    if (!allComplete) {
      setError("Masih ada pertanyaan yang belum dijawab.");
      return;
    }

    setError("");
    submitting.current = true;
    setLoading(true);

    try {
      const response = await fetch(
        "/api-sisehat/save_assessment.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id_user: user.id_user,
            role,
            answers,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || result.status !== "success") {
        setError(result.message || "Penilaian belum berhasil disimpan.");
        return;
      }

      const factors = sections.map((section, sectionIndex) => {
        const sum = section.questions.reduce(
          (total, _, questionIndex) =>
            total + answers[`${sectionIndex}-${questionIndex}`],
          0
        );

        return {
          name: section.title,
          score: Number(
            (
              (sum / (section.questions.length * section.max)) *
              100
            ).toFixed(2)
          ),
        };
      });

      const serverTotal = Number(result.calculated_total);
      const fallbackTotal =
        factors.reduce((sum, factor) => sum + factor.score, 0) /
        factors.length;

      const payload = {
        factors,
        total:
          result.calculated_total != null &&
          Number.isFinite(serverTotal)
            ? serverTotal
            : Number(fallbackTotal.toFixed(2)),
        role,
      };

      localStorage.setItem("hasilAnalisis", JSON.stringify(payload));
      localStorage.setItem("assessmentComplete", "true");

      if (result.tanggal_simpan) {
        localStorage.setItem(
          "lastAssessmentDate",
          result.tanggal_simpan
        );
      }

      navigate("/hasil", { state: payload });
    } catch {
      setError(
        "Belum dapat menyimpan ke server. Jawaban Anda masih tersedia di halaman ini; silakan coba lagi."
      );
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  if (
    !user?.id_user ||
    !["Pemilik", "Karyawan"].includes(role)
  ) {
    return (
      <div className="min-h-screen bg-[#f4f8f2] text-[#143d30]">
        <NavbarDashboard />
        <main className="mx-auto max-w-xl px-5 py-16">
          <div className="rounded-3xl border border-emerald-900/10 bg-white p-8">
            <h1 className="text-2xl font-bold">
              {!user?.id_user
                ? "Masuk ke akun terlebih dahulu"
                : "Lengkapi profil Anda dulu"}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#526b60]">
              Akun dan posisi dalam usaha diperlukan untuk
              menampilkan pertanyaan yang sesuai.
            </p>
            <Link
              to={!user?.id_user ? "/login" : "/profile"}
              className={`mt-6 inline-block rounded-2xl bg-[#14543c] px-6 py-3 font-semibold text-white ${focus}`}
            >
              {!user?.id_user ? "Masuk" : "Lengkapi Profil"}
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f8f2] text-[#143d30]">
      <NavbarDashboard />

      <main className="mx-auto max-w-3xl px-5 py-8 sm:px-8 sm:py-12">
        <div className="flex items-center gap-3">
          <span className="rounded-2xl bg-[#14543c] p-3 text-lime-200">
            <ClipboardList size={24} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              Penilaian untuk {role}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
              Kenali kondisi usaha.
            </h1>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#526b60]">
          Jawab sesuai kondisi sebenarnya. Pilihan nilai mengikuti
          skala pada setiap bagian.
        </p>

        {/* Progres */}
        <section
          aria-label="Kemajuan pengisian"
          className="mt-6 rounded-2xl border border-emerald-900/10 bg-white p-5"
        >
          <div className="flex justify-between gap-3 text-sm">
            <span className="text-[#526b60]">
              {answered} dari {totalQuestions} pertanyaan terisi
            </span>
            <span className="font-bold text-emerald-800">
              {progress}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Pertanyaan terjawab"
            aria-valuemin={0}
            aria-valuemax={totalQuestions}
            aria-valuenow={answered}
            className="mt-3 h-2 overflow-hidden rounded-full bg-emerald-50"
          >
            <div
              style={{ width: `${progress}%` }}
              className="h-full rounded-full bg-emerald-600 transition-all"
            />
          </div>
        </section>

        <form onSubmit={handleSubmit} className="mt-6">
          <div className="rounded-t-[28px] bg-[#123e30] p-6 text-white">
            <p className="text-xs font-semibold uppercase tracking-widest text-lime-200">
              Bagian {step + 1} dari {sections.length}
            </p>
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="mt-2 text-2xl font-bold"
            >
              {current.label}
            </h2>
            <p className="mt-3 text-sm text-emerald-100">
              Pilih satu nilai antara 1–{current.max} pada
              setiap pernyataan.
            </p>
          </div>

          <div className="rounded-b-[28px] border border-t-0 border-emerald-900/10 bg-white p-5 sm:p-7">
            <div className="space-y-5">
              {current.questions.map((question, index) => {
                const key = `${step}-${index}`;

                return (
                  <fieldset
                    key={key}
                    className="min-w-0 rounded-2xl border border-emerald-900/10 p-4 sm:p-5"
                  >
                    <legend className="px-2 text-sm font-semibold leading-relaxed">
                      {index + 1}. {question}
                    </legend>

                    <div className="mt-2 flex gap-2">
                      {Array.from(
                        { length: current.max },
                        (_, i) => i + 1
                      ).map((value) => (
                        <label
                          key={value}
                          className="min-w-0 flex-1 cursor-pointer"
                        >
                          <input
                            type="radio"
                            name={`answer-${key}`}
                            value={value}
                            checked={answers[key] === value}
                            disabled={loading}
                            required
                            onChange={() => {
                              setAnswers((previous) => ({
                                ...previous,
                                [key]: value,
                              }));
                              setError("");
                            }}
                            className="peer sr-only"
                          />
                          <span className="flex h-12 items-center justify-center rounded-xl border border-emerald-900/15 bg-[#f8faf6] font-bold text-emerald-900 transition peer-checked:border-emerald-800 peer-checked:bg-[#14543c] peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-600 peer-focus-visible:ring-offset-2 peer-disabled:opacity-60">
                            {value}
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                );
              })}
            </div>

            {error && (
              <p
                role="alert"
                className="mt-5 rounded-xl bg-red-50 p-4 text-sm leading-relaxed text-red-700"
              >
                {error}
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={step === 0 || loading}
                onClick={() => moveStep(step - 1)}
                className={`inline-flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold text-[#526b60] disabled:cursor-not-allowed disabled:opacity-40 ${focus}`}
              >
                <ArrowLeft size={17} aria-hidden="true" />
                Sebelumnya
              </button>

              <button
                type="submit"
                disabled={loading}
                className={`inline-flex items-center gap-2 rounded-2xl bg-[#14543c] px-5 py-4 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60 ${focus}`}
              >
                {loading
                  ? "Menyimpan..."
                  : step === sections.length - 1
                    ? "Simpan & Lihat Hasil"
                    : "Selanjutnya"}
                {!loading && (
                  <ArrowRight size={17} aria-hidden="true" />
                )}
              </button>
            </div>

            <p className="mt-5 text-xs leading-relaxed text-[#526b60]">
              Jawaban dikirim ke server pada bagian terakhir.
              Hindari memuat ulang halaman sebelum selesai.
            </p>
          </div>
        </form>
      </main>
    </div>
  );
}