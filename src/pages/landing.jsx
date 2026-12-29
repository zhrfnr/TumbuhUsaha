import { Link } from "react-router-dom";

const manfaat = [
  {
    nomor: "01",
    judul: "Kenali kondisi usaha",
    isi: "Pelajari kekuatan dan bagian yang perlu dikembangkan melalui evaluasi enam dimensi usaha.",
  },
  {
    nomor: "02",
    judul: "Lihat dari sudut baru",
    isi: "Bandingkan hasil usaha dengan data acuan UMKM untuk memperoleh gambaran yang lebih luas.",
  },
  {
    nomor: "03",
    judul: "Tentukan langkah tumbuh",
    isi: "Jadikan hasil evaluasi sebagai bahan pertimbangan dalam menyusun prioritas pengembangan.",
  },
];

const langkah = [
  ["Buat akun", "Daftar dan lengkapi informasi profil usaha Anda."],
  ["Evaluasi usaha", "Isi pertanyaan sesuai kondisi usaha saat ini."],
  ["Pelajari hasil", "Baca ringkasan dan saran pengembangan usaha."],
];

export default function Landing() {
  return (
    <div className="tumbuh-page">
      <header className="tumbuh-header">
        <Link to="/" className="tumbuh-logo">
          <span aria-hidden="true">↗</span>
          TumbuhUsaha
        </Link>

        <nav className="tumbuh-nav" aria-label="Navigasi utama">
          <a href="#manfaat">Manfaat</a>
          <a href="#cara-mulai">Cara memulai</a>
          <Link to="/login" className="tumbuh-button">
            Masuk ↗
          </Link>
        </nav>
      </header>

      <main>
        <section className="tumbuh-hero">
          <div>
            <p className="tumbuh-label">
              RUANG ANALISIS & PENGEMBANGAN UMKM
            </p>

            <h1>
              Usaha punya cerita.
              <br />
              <span>Saatnya tumbuh</span>
              <br />
              lebih terarah.
            </h1>

            <p className="tumbuh-description">
              Kenali kondisi usaha, temukan potensi, dan susun langkah
              berikutnya. Mulai perjalanan Anda bersama data yang lebih
              mudah dipahami.
            </p>

            <div className="tumbuh-actions">
              <Link to="/registrasi" className="tumbuh-button">
                Mulai perjalanan ↗
              </Link>

              <a
                href="#manfaat"
                className="tumbuh-button tumbuh-button-light"
              >
                Kenali platform
              </a>
            </div>

            <p className="tumbuh-note">
              Profil usaha · Evaluasi mandiri · Arah pengembangan
            </p>
          </div>

          <div className="tumbuh-visual">
            <div className="tumbuh-visual-header">
              <span>CATATAN PERTUMBUHAN</span>
              <span aria-hidden="true">✦</span>
            </div>

            <h2>Satu langkah lebih dekat.</h2>

            <p>
              Setiap keputusan dimulai dari memahami usaha Anda hari ini.
            </p>

            <div
              className="tumbuh-chart"
              aria-label="Ilustrasi langkah mengenali, memahami, dan mengembangkan usaha"
            >
              <div className="tumbuh-bar tumbuh-bar-one">Kenali</div>
              <div className="tumbuh-bar tumbuh-bar-two">Pahami</div>
              <div className="tumbuh-bar tumbuh-bar-three">Tumbuh ↗</div>
            </div>

            <div className="tumbuh-visual-footer">
              <span>Perjalanan Anda</span>
              <p>Dimulai dari satu evaluasi.</p>
            </div>
          </div>
        </section>

        <section className="tumbuh-section" id="manfaat">
          <p className="tumbuh-label">DARI DATA MENJADI ARAH</p>

          <h2>
            Lebih kenal usaha.
            <br />
            Lebih jelas langkahnya.
          </h2>

          <p className="tumbuh-section-description">
            Ruang sederhana untuk memahami kondisi usaha dan mempersiapkan
            langkah pengembangan berikutnya.
          </p>

          <div className="tumbuh-grid">
            {manfaat.map((item) => (
              <article className="tumbuh-card" key={item.nomor}>
                <span className="tumbuh-number">{item.nomor}</span>
                <h3>{item.judul}</h3>
                <p>{item.isi}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="tumbuh-section" id="cara-mulai">
          <p className="tumbuh-label">CARA MEMULAI</p>
          <h2>Tiga langkah, satu arah baru.</h2>

          <div className="tumbuh-grid">
            {langkah.map(([judul, isi], index) => (
              <article className="tumbuh-card" key={judul}>
                <span className="tumbuh-number">0{index + 1}</span>
                <h3>{judul}</h3>
                <p>{isi}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="tumbuh-cta">
          <div>
            <p className="tumbuh-label">MULAI DARI HARI INI</p>
            <h2>Langkah berikutnya milik Anda.</h2>
            <p>Kenali potensi dan tentukan arah usaha Anda.</p>
          </div>

          <Link to="/registrasi" className="tumbuh-button">
            Buat akun ↗
          </Link>
        </section>
      </main>

      <footer className="tumbuh-footer">
        <p>© {new Date().getFullYear()} TumbuhUsaha</p>

        <div>
          <Link to="/privasi">Privasi</Link>
          <Link to="/syarat-ketentuan">Ketentuan</Link>
          <Link to="/kontak">Hubungi kami</Link>
        </div>
      </footer>
    </div>
  );
}