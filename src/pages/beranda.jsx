import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import rawData from "../data/raw_data.json";

function bacaPenyimpanan(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    return {};
  }
}

const dimensi = [
  { kode: "OV", nama: "Dimensi OV", mulai: 1, akhir: 9 },
  { kode: "LI", nama: "Dimensi LI", mulai: 10, akhir: 15 },
  { kode: "IR", nama: "Dimensi IR", mulai: 16, akhir: 21 },
  { kode: "OS", nama: "Dimensi OS", mulai: 22, akhir: 26 },
  { kode: "QW", nama: "Dimensi QW", mulai: 27, akhir: 31 },
  { kode: "EP", nama: "Dimensi EP", mulai: 32, akhir: 35 },
];

const menu = [
  { nama: "Ringkasan", path: "/beranda", ikon: "◈" },
  { nama: "Evaluasi Usaha", path: "/asesmen", ikon: "✓" },
  { nama: "Tolok Ukur", path: "/perbandingan", ikon: "⇄" },
  { nama: "Rencana Pengembangan", path: "/rekomendasi", ikon: "↗" },
  { nama: "Jelajah UMKM", path: "/eksplorasi", ikon: "◎" },
];

function hitungRataRata(mulai, akhir) {
  let jumlah = 0;
  let banyak = 0;

  rawData.forEach((responden) => {
    for (let nomor = mulai; nomor <= akhir; nomor++) {
      const nilaiMentah = responden[`OH${nomor}`];

      if (
        nilaiMentah === null ||
        nilaiMentah === undefined ||
        nilaiMentah === ""
      ) {
        continue;
      }

      const nilai = Number(nilaiMentah);

      if (Number.isFinite(nilai)) {
        jumlah += nilai;
        banyak++;
      }
    }
  });

  return banyak ? jumlah / banyak : null;
}

const ringkasan = dimensi.map((item) => ({
  ...item,
  nilai: hitungRataRata(item.mulai, item.akhir),
}));

const tersedia = ringkasan.filter((item) => item.nilai !== null);

const tertinggi = tersedia.reduce(
  (hasil, item) => (!hasil || item.nilai > hasil.nilai ? item : hasil),
  null
);

const terendah = tersedia.reduce(
  (hasil, item) => (!hasil || item.nilai < hasil.nilai ? item : hasil),
  null
);

const rataRata = tersedia.length
  ? tersedia.reduce((jumlah, item) => jumlah + item.nilai, 0) /
    tersedia.length
  : null;

const formatNilai = (nilai) =>
  nilai === null
    ? "—"
    : nilai.toLocaleString("id-ID", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

export default function Beranda() {
  const navigate = useNavigate();
  const [pesan, setPesan] = useState(null);

  const user = bacaPenyimpanan("user");
  const profil = bacaPenyimpanan("profileData");

  const nama =
    profil.nama || user.username || user.name || "Teman Usaha";

  function bukaHalaman(path) {
    const profilLengkap =
      localStorage.getItem("profileComplete") === "true";

    const hasil = bacaPenyimpanan("hasilAnalisis");

    const asesmenLengkap =
      localStorage.getItem("assessmentComplete") === "true" ||
      hasil.factors?.length > 0;

    const butuhProfil = [
      "/asesmen",
      "/perbandingan",
      "/rekomendasi",
    ].includes(path);

    const butuhAsesmen = [
      "/perbandingan",
      "/rekomendasi",
    ].includes(path);

    if (butuhProfil && !profilLengkap) {
      setPesan({
        judul: "Kenalkan usaha Anda dahulu",
        isi: "Lengkapi profil usaha sebelum melanjutkan evaluasi dan membaca hasil analisis.",
        tombol: "Lengkapi profil",
        tujuan: "/profil",
      });
      return;
    }

    if (butuhAsesmen && !asesmenLengkap) {
      setPesan({
        judul: "Mulai dari evaluasi usaha",
        isi: "Isi evaluasi terlebih dahulu agar hasil perbandingan dan saran pengembangan dapat ditampilkan.",
        tombol: "Mulai evaluasi",
        tujuan: "/asesmen",
      });
      return;
    }

    navigate(path);
  }

  return (
    <div className="ruang-app">
      <style>{`
        .ruang-app {
          --hijau: #204e43;
          --gelap: #193a32;
          --krem: #f5f2e9;
          --garis: #e5e4da;
          --teks: #263e35;
          --redup: #6d796e;
          min-height: 100vh;
          display: grid;
          grid-template-columns: 250px minmax(0, 1fr);
          background: var(--krem);
          color: var(--teks);
          font-family: "Segoe UI", Arial, sans-serif;
        }

        .ruang-app * { box-sizing: border-box; }
        .ruang-app a { text-decoration: none; }
        .ruang-app button { font: inherit; cursor: pointer; }
        .ruang-app button:focus-visible,
        .ruang-app a:focus-visible {
          outline: 3px solid #b58a38;
          outline-offset: 4px;
        }

        .ruang-sidebar {
          position: sticky;
          top: 0;
          height: 100vh;
          padding: 32px 22px;
          display: flex;
          flex-direction: column;
          background: var(--hijau);
          color: white;
        }

        .ruang-brand {
          color: white;
          font-size: 23px;
          font-weight: 750;
          letter-spacing: -1px;
        }

        .ruang-brand span { color: #e3d28c; }

        .ruang-caption {
          margin: 9px 0 40px;
          color: #c4d5c7;
          font-size: 12px;
          line-height: 1.7;
        }

        .ruang-menu {
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .ruang-menu button {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 14px 12px;
          border: 0;
          border-radius: 12px;
          background: transparent;
          color: #e3ece3;
          text-align: left;
          font-size: 13px;
        }

        .ruang-menu button:hover { background: #356355; }

        .ruang-menu button.aktif {
          background: #e8dda8;
          color: #244b3d;
          font-weight: 700;
        }

        .ruang-menu button span {
          width: 20px;
          text-align: center;
          font-size: 20px;
        }

        .ruang-sidebar-bottom {
          margin-top: auto;
          padding-top: 28px;
        }

        .ruang-sidebar-bottom a {
          display: block;
          margin-top: 14px;
          color: #e4ece3;
          font-size: 13px;
        }

        .ruang-sidebar-bottom p {
          margin-top: 24px;
          color: #b8cdbd;
          font-size: 11px;
        }

        .ruang-content {
          min-width: 0;
          padding: 30px 40px 50px;
        }

        .ruang-topbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          padding-bottom: 24px;
          border-bottom: 1px solid var(--garis);
        }

        .ruang-small {
          color: var(--redup);
          font-size: 12px;
          line-height: 1.7;
        }

        .ruang-account {
          display: flex;
          align-items: center;
          gap: 10px;
          color: var(--teks);
          font-size: 13px;
        }

        .ruang-avatar {
          display: grid;
          place-items: center;
          width: 39px;
          height: 39px;
          border-radius: 50%;
          background: #dce5cc;
          color: var(--hijau);
          font-weight: 750;
        }

        .ruang-welcome { padding: 32px 0 24px; }

        .ruang-eyebrow {
          margin-bottom: 10px;
          color: #67794d;
          font-size: 10px;
          font-weight: 750;
          letter-spacing: 2px;
        }

        .ruang-welcome h1 {
          margin: 0 0 10px;
          color: var(--gelap);
          font-size: clamp(26px, 3vw, 38px);
          font-weight: 750;
          line-height: 1.2;
          overflow-wrap: anywhere;
        }

        .ruang-banner {
          position: relative;
          overflow: hidden;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 28px;
          padding: 30px;
          border-radius: 24px;
          background: #e4e9d6;
        }

        .ruang-banner h2 {
          margin: 0 0 12px;
          color: #244d3c;
          font-size: 25px;
          font-weight: 700;
          line-height: 1.25;
        }

        .ruang-banner p {
          max-width: 530px;
          color: #5e705c;
          font-size: 14px;
          line-height: 1.8;
        }

        .ruang-primary {
          flex-shrink: 0;
          border: none;
          border-radius: 100px;
          padding: 14px 22px;
          background: var(--hijau);
          color: white;
          font-size: 13px;
          font-weight: 650;
        }

        .ruang-primary:hover { background: #326653; }

        .ruang-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
          margin: 24px 0;
        }

        .ruang-stat {
          padding: 22px;
          border: 1px solid var(--garis);
          border-radius: 20px;
          background: #fffefa;
        }

        .ruang-stat strong {
          display: block;
          margin: 13px 0 7px;
          color: var(--hijau);
          font-size: 33px;
          font-weight: 750;
          line-height: 1;
        }

        .ruang-columns {
          display: grid;
          grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
          gap: 22px;
        }

        .ruang-panel {
          padding: 26px;
          border: 1px solid var(--garis);
          border-radius: 22px;
          background: #fffefa;
        }

        .ruang-panel h2 {
          margin: 0 0 8px;
          font-size: 21px;
          font-weight: 700;
          color: var(--gelap);
        }

        .ruang-bars {
          display: flex;
          flex-direction: column;
          gap: 21px;
          margin-top: 26px;
        }

        .ruang-bar-label {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 9px;
          font-size: 12px;
        }

        .ruang-track {
          height: 12px;
          overflow: hidden;
          border-radius: 100px;
          background: #eef0e6;
        }

        .ruang-fill {
          height: 100%;
          border-radius: 100px;
          background: #638865;
        }

        .ruang-insight {
          margin-top: 21px;
          padding: 18px;
          border-radius: 15px;
          background: #f1edda;
        }

        .ruang-insight strong {
          display: block;
          margin-bottom: 7px;
          font-size: 14px;
        }

        .ruang-insight p {
          color: #65705c;
          font-size: 13px;
          line-height: 1.8;
        }

        .ruang-text-button {
          margin-top: 22px;
          padding: 0;
          border: 0;
          background: transparent;
          color: var(--hijau);
          font-size: 13px;
          font-weight: 700;
        }

        .ruang-next { margin-top: 25px; }

        .ruang-next-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 15px;
          margin-top: 20px;
        }

        .ruang-next-grid button {
          padding: 20px;
          border: 1px solid var(--garis);
          border-radius: 17px;
          background: #faf9f3;
          color: var(--teks);
          text-align: left;
        }

        .ruang-next-grid button:hover {
          background: #edf0e3;
          border-color: #a5b493;
        }

        .ruang-next-grid b {
          display: block;
          margin-bottom: 9px;
          font-size: 14px;
        }

        .ruang-next-grid p {
          color: var(--redup);
          font-size: 12px;
          line-height: 1.8;
        }

        .ruang-footer {
          margin-top: 26px;
          color: var(--redup);
          font-size: 11px;
          line-height: 1.8;
        }

        .ruang-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: grid;
          place-items: center;
          padding: 20px;
          background: rgb(17 36 29 / 55%);
        }

        .ruang-modal {
          width: min(430px, 100%);
          padding: 30px;
          border-radius: 24px;
          background: #fffefa;
        }

        .ruang-modal h2 {
          margin-bottom: 14px;
          color: var(--hijau);
          font-size: 24px;
          font-weight: 700;
        }

        .ruang-modal p {
          margin-bottom: 22px;
          color: var(--redup);
          font-size: 14px;
          line-height: 1.8;
        }

        .ruang-modal-actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 18px;
        }

        .ruang-close {
          border: 0;
          background: transparent;
          color: #657063;
          font-size: 13px;
        }

        @media (min-width: 1500px) {
          .ruang-content {
            width: 100%;
            max-width: 1450px;
            margin-inline: auto;
          }
        }

        @media (max-width: 1100px) {
          .ruang-app { grid-template-columns: 210px minmax(0, 1fr); }
          .ruang-content { padding: 25px; }
          .ruang-columns { grid-template-columns: 1fr; }
          .ruang-brand { font-size: 20px; }
        }

        @media (max-width: 760px) {
          .ruang-app { grid-template-columns: 1fr; }

          .ruang-sidebar {
            position: static;
            height: auto;
            padding: 20px;
          }

          .ruang-caption { margin: 6px 0 20px; }

          .ruang-menu {
            flex-direction: row;
            overflow-x: auto;
            padding-bottom: 5px;
          }

          .ruang-menu button {
            width: auto;
            flex-shrink: 0;
            padding: 10px 13px;
            font-size: 12px;
          }

          .ruang-sidebar-bottom { display: none; }
          .ruang-content { padding: 22px 18px; }
          .ruang-banner { align-items: flex-start; flex-direction: column; }
          .ruang-stats { grid-template-columns: 1fr; gap: 12px; }
          .ruang-stat { padding: 20px; }
          .ruang-stat strong { font-size: 29px; }
          .ruang-next-grid { grid-template-columns: 1fr; }
          .ruang-panel { padding: 22px; }
          .ruang-topbar { align-items: flex-start; }
          .ruang-account > span:last-child { display: none; }
        }
      `}</style>

      <aside className="ruang-sidebar">
        <Link to="/beranda" className="ruang-brand">
          <span>↗</span> TumbuhUsaha
        </Link>

        <p className="ruang-caption">
          Ruang memahami usaha,
          <br />
          merancang langkah berikutnya.
        </p>

        <nav className="ruang-menu" aria-label="Menu aplikasi">
          {menu.map((item) => (
            <button
              key={item.path}
              className={item.path === "/beranda" ? "aktif" : ""}
              aria-current={
                item.path === "/beranda" ? "page" : undefined
              }
              onClick={() => bukaHalaman(item.path)}
            >
              <span aria-hidden="true">{item.ikon}</span>
              {item.nama}
            </button>
          ))}
        </nav>

        <div className="ruang-sidebar-bottom">
          <Link to="/profil">○ Kelola profil usaha</Link>
          <Link to="/settings">⚙ Pengaturan akun</Link>
          <Link to="/kontak">↗ Bantuan & kontak</Link>
          <p>Setiap usaha punya ruang untuk tumbuh.</p>
        </div>
      </aside>

      <main className="ruang-content">
        <header className="ruang-topbar">
          <div>
            <p className="ruang-small">Ruang usaha / Ringkasan</p>
            <p className="ruang-small">
              {new Date().toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>

          <Link to="/profil" className="ruang-account">
            <span className="ruang-avatar">
              {nama.charAt(0).toUpperCase()}
            </span>
            <span>{nama}</span>
          </Link>
        </header>

        <section className="ruang-welcome">
          <p className="ruang-eyebrow">LANGKAH KECIL, ARAH BARU</p>
          <h1>Selamat bertumbuh, {nama}.</h1>
          <p className="ruang-small">
            Kenali gambaran data acuan sebelum menyusun langkah usaha Anda.
          </p>
        </section>

        <section className="ruang-banner">
          <div>
            <h2>Sudah kenal potensi usaha Anda?</h2>
            <p>
              Mulai dari evaluasi sederhana. Pahami kekuatan usaha dan
              temukan bagian yang bisa dikembangkan lebih lanjut.
            </p>
          </div>

          <button
            className="ruang-primary"
            onClick={() => bukaHalaman("/asesmen")}
          >
            Evaluasi usaha saya ↗
          </button>
        </section>

        <section className="ruang-stats" aria-label="Ringkasan data acuan">
          <article className="ruang-stat">
            <p className="ruang-small">Responden dalam data acuan</p>
            <strong>{rawData.length.toLocaleString("id-ID")}</strong>
            <p className="ruang-small">Berasal dari dataset proyek</p>
          </article>

          <article className="ruang-stat">
            <p className="ruang-small">Dimensi yang dianalisis</p>
            <strong>{dimensi.length}</strong>
            <p className="ruang-small">OV · LI · IR · OS · QW · EP</p>
          </article>

          <article className="ruang-stat">
            <p className="ruang-small">Rerata enam dimensi</p>
            <strong>{formatNilai(rataRata)}</strong>
            <p className="ruang-small">
              Nilai data acuan, bukan skor pribadi
            </p>
          </article>
        </section>

        <div className="ruang-columns">
          <section className="ruang-panel">
            <h2>Peta dimensi usaha</h2>
            <p className="ruang-small">
              Rerata setiap dimensi pada dataset, ditampilkan pada skala 0–5.
            </p>

            <div className="ruang-bars">
              {ringkasan.map((item, index) => (
                <div key={item.kode}>
                  <div className="ruang-bar-label">
                    <span>{item.nama}</span>
                    <b>{formatNilai(item.nilai)} / 5</b>
                  </div>

                  <div className="ruang-track">
                    <div
                      className="ruang-fill"
                      style={{
                        width: `${
                          item.nilai === null
                            ? 0
                            : Math.min(100, Math.max(0, item.nilai * 20))
                        }%`,
                        backgroundColor:
                          index % 2 === 0 ? "#638865" : "#b39b53",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="ruang-panel">
            <p className="ruang-eyebrow">CATATAN DATA</p>
            <h2>Apa yang bisa dipelajari?</h2>

            <div className="ruang-insight">
              <strong>Dimensi dengan rerata tertinggi</strong>
              <p>
                {tertinggi
                  ? `${tertinggi.kode} memiliki rerata ${formatNilai(
                      tertinggi.nilai
                    )} pada data acuan.`
                  : "Data belum tersedia."}
              </p>
            </div>

            <div className="ruang-insight">
              <strong>Dimensi dengan rerata terendah</strong>
              <p>
                {terendah
                  ? `${terendah.kode} memiliki rerata ${formatNilai(
                      terendah.nilai
                    )} pada data acuan.`
                  : "Data belum tersedia."}
              </p>
            </div>

            <p className="ruang-small" style={{ marginTop: 20 }}>
              Kondisi usaha Anda bisa berbeda. Isi evaluasi untuk melihat
              hasil yang sesuai dengan jawaban Anda.
            </p>

            <button
              className="ruang-text-button"
              onClick={() => bukaHalaman("/perbandingan")}
            >
              Pelajari tolok ukur →
            </button>
          </section>
        </div>

        <section className="ruang-panel ruang-next">
          <h2>Rancang langkah berikutnya</h2>
          <p className="ruang-small">
            Pilih aktivitas yang ingin Anda lanjutkan.
          </p>

          <div className="ruang-next-grid">
            <button onClick={() => navigate("/profil")}>
              <b>01 / Kenalkan usaha</b>
              <p>Periksa dan lengkapi informasi profil usaha Anda.</p>
            </button>

            <button onClick={() => bukaHalaman("/rekomendasi")}>
              <b>02 / Tentukan prioritas</b>
              <p>Baca saran pengembangan berdasarkan hasil evaluasi.</p>
            </button>

            <button onClick={() => bukaHalaman("/eksplorasi")}>
              <b>03 / Perluas wawasan</b>
              <p>Jelajahi informasi UMKM yang tersedia di platform.</p>
            </button>
          </div>
        </section>

        <footer className="ruang-footer">
          © {new Date().getFullYear()} TumbuhUsaha · Ringkasan ini memakai
          data acuan proyek dan bukan hasil evaluasi pribadi.
        </footer>
      </main>

      {pesan && (
        <div
          className="ruang-overlay"
          onClick={() => setPesan(null)}
        >
          <section
            className="ruang-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="judul-pesan"
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              if (event.key === "Escape") setPesan(null);
            }}
          >
            <h2 id="judul-pesan">{pesan.judul}</h2>
            <p>{pesan.isi}</p>

            <div className="ruang-modal-actions">
              <button
                className="ruang-primary"
                autoFocus
                onClick={() => navigate(pesan.tujuan)}
              >
                {pesan.tombol}
              </button>

              <button
                className="ruang-close"
                onClick={() => setPesan(null)}
              >
                Nanti dulu
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}