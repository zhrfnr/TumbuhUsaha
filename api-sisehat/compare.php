<?php

// Mengizinkan frontend mengakses API.
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header(
    "Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With"
);
header("Content-Type: application/json; charset=utf-8");

// Mengirim respons JSON lalu menghentikan proses.
function sendComparisonResponse($httpCode, $data)
{
    http_response_code($httpCode);

    echo json_encode(
        $data,
        JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE
    );

    exit;
}

// Menangani pemeriksaan awal dari browser.
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

// API ini hanya digunakan untuk membaca data.
if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    header("Allow: GET, OPTIONS");

    sendComparisonResponse(405, [
        "status" => "error",
        "message" => "Gunakan metode GET."
    ]);
}

// Memeriksa kategori yang dikirim frontend.
$kategoriInput = $_GET["kategori"] ?? "Kuliner";

if (!is_string($kategoriInput)) {
    sendComparisonResponse(400, [
        "status" => "error",
        "message" => "Kategori usaha tidak valid."
    ]);
}

$kategori = trim($kategoriInput);

$kategoriDiizinkan = [
    "Kuliner",
    "Fashion",
    "Retail",
    "Jasa"
];

if (!in_array($kategori, $kategoriDiizinkan, true)) {
    sendComparisonResponse(400, [
        "status" => "error",
        "message" => "Pilih kategori Kuliner, Fashion, Retail, atau Jasa."
    ]);
}

// Membuka koneksi database dari konfigurasi aplikasi.
/** @var mysqli $conn */
require __DIR__ . "/config.php";

// Membulatkan hasil rata-rata.
// Nilai null tetap null karena berarti data belum tersedia.
function roundComparisonScore($value)
{
    return $value === null ? null : round((float) $value, 2);
}

try {
    /*
     * Mengambil satu asesmen terbaru untuk setiap pengguna.
     *
     * MAX(id_asesmen) mengikuti ID asesmen yang bertambah
     * setiap kali hasil baru disimpan.
     *
     * EXISTS memeriksa kategori usaha tanpa menggandakan
     * hasil apabila pengguna mempunyai beberapa baris usaha.
     *
     * Pada formulir saat ini, jawaban dimulai dari angka 1.
     * Karena itu, skor faktor yang diisi selalu lebih dari nol.
     * Angka 0 digunakan penyimpanan saat ini untuk faktor
     * yang tidak berlaku pada posisi pengguna.
     *
     * NULLIF mengeluarkan faktor yang tidak berlaku tersebut
     * dari perhitungan rata-rata.
     */
    $query = "
        SELECT
            COUNT(*) AS jumlah_pengguna,

            AVG(a.total_score) AS avg_total,

            AVG(NULLIF(a.ov_score, 0)) AS avg_ov,
            AVG(NULLIF(a.li_score, 0)) AS avg_li,
            AVG(NULLIF(a.ir_score, 0)) AS avg_ir,
            AVG(NULLIF(a.ep_score, 0)) AS avg_ep,
            AVG(NULLIF(a.os_score, 0)) AS avg_os,
            AVG(NULLIF(a.qw_score, 0)) AS avg_qw,

            COUNT(NULLIF(a.ov_score, 0)) AS count_ov,
            COUNT(NULLIF(a.li_score, 0)) AS count_li,
            COUNT(NULLIF(a.ir_score, 0)) AS count_ir,
            COUNT(NULLIF(a.ep_score, 0)) AS count_ep,
            COUNT(NULLIF(a.os_score, 0)) AS count_os,
            COUNT(NULLIF(a.qw_score, 0)) AS count_qw

        FROM asesmen AS a

        INNER JOIN (
            SELECT
                id_user,
                MAX(id_asesmen) AS id_terbaru
            FROM asesmen
            GROUP BY id_user
        ) AS terbaru
            ON a.id_asesmen = terbaru.id_terbaru
            AND a.id_user = terbaru.id_user

        WHERE EXISTS (
            SELECT 1
            FROM usaha AS u
            WHERE u.id_user = a.id_user
              AND u.kategori = ?
        )
    ";

    // Prepared statement memisahkan parameter dari perintah SQL.
    $stmt = mysqli_prepare($conn, $query);

    mysqli_stmt_bind_param(
        $stmt,
        "s",
        $kategori
    );

    mysqli_stmt_execute($stmt);

    // Mengambil hasil agregasi dari database.
    mysqli_stmt_bind_result(
        $stmt,
        $jumlahPengguna,
        $avgTotal,
        $avgOv,
        $avgLi,
        $avgIr,
        $avgEp,
        $avgOs,
        $avgQw,
        $countOv,
        $countLi,
        $countIr,
        $countEp,
        $countOs,
        $countQw
    );

    mysqli_stmt_fetch($stmt);
    mysqli_stmt_close($stmt);

    // Menyiapkan faktor beserta jumlah pengguna penyumbang skornya.
    $factorData = [
        ["OV", $avgOv, $countOv],
        ["LI", $avgLi, $countLi],
        ["IR", $avgIr, $countIr],
        ["EP", $avgEp, $countEp],
        ["OS", $avgOs, $countOs],
        ["QW", $avgQw, $countQw]
    ];

    $factors = [];

    foreach ($factorData as $factor) {
        [$code, $average, $count] = $factor;

        $factors[] = [
            "code" => $code,
            "name" => $code,
            "score" => roundComparisonScore($average),
            "jumlah_pengguna" => (int) $count
        ];
    }

    mysqli_close($conn);

    // Mengirim pembanding ke halaman React.
    sendComparisonResponse(200, [
        "status" => "success",
        "kategori" => $kategori,
        "jumlah_pengguna" => (int) $jumlahPengguna,
        "avg_total_score" => roundComparisonScore($avgTotal),
        "factors" => $factors,
        "sumber" => "Database aplikasi TumbuhUsaha",
        "metode" => "Rata-rata asesmen terbaru setiap pengguna pada kategori terpilih.",
        "cakupan" => "Pengguna dalam database aplikasi, bukan standar nasional."
    ]);
} catch (mysqli_sql_exception $error) {
    // Mencatat detail teknis di log server.
    error_log("Perbandingan asesmen gagal: " . $error->getMessage());

    // Mengirim pesan yang mudah dipahami pengguna.
    sendComparisonResponse(500, [
        "status" => "error",
        "message" => "Data pembanding gagal dimuat. Periksa koneksi dan struktur database."
    ]);
}