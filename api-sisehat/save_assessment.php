<?php

header("Content-Type: application/json; charset=utf-8");
date_default_timezone_set("Asia/Jakarta");

function respond($code, $data)
{
    http_response_code($code);

    echo json_encode(
        $data,
        JSON_UNESCAPED_UNICODE
    );

    exit;
}

/* Endpoint ini menerima jawaban dari formulir. */
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Allow: POST");

    respond(405, [
        "status" => "error",
        "message" => "Gunakan metode POST."
    ]);
}

$data = json_decode(
    file_get_contents("php://input"),
    true
);

if (!is_array($data)) {
    respond(400, [
        "status" => "error",
        "message" => "Data JSON tidak valid."
    ]);
}

$idUser = filter_var(
    $data["id_user"] ?? null,
    FILTER_VALIDATE_INT,
    ["options" => ["min_range" => 1]]
);

$role = $data["role"] ?? "";
$answers = $data["answers"] ?? null;

if (
    $idUser === false ||
    $idUser === null ||
    !is_array($answers) ||
    !in_array($role, ["Pemilik", "Karyawan"], true)
) {
    respond(400, [
        "status" => "error",
        "message" => "Data akun, posisi, atau jawaban tidak lengkap."
    ]);
}

/*
 * Alamat ini untuk PHP di XAMPP pada laptop yang sama
 * dengan Docker/n8n. Jangan dipakai untuk PHP di hosting.
 */
$webhookUrl =
    "http://localhost:5678/webhook/tumbuhusaha-evaluasi";

if (!function_exists("curl_init")) {
    respond(500, [
        "status" => "error",
        "message" => "Ekstensi cURL PHP belum aktif."
    ]);
}

/* Kirim jawaban mentah agar n8n memvalidasi dan menghitung. */
$payload = [
    "id_user" => (int) $idUser,
    "role" => $role,
    "answers" => $answers
];

$curl = curl_init($webhookUrl);

curl_setopt_array($curl, [
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => json_encode($payload),
    CURLOPT_HTTPHEADER => [
        "Content-Type: application/json"
    ],
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CONNECTTIMEOUT => 5,
    CURLOPT_TIMEOUT => 20
]);

$response = curl_exec($curl);
$httpCode = (int) curl_getinfo(
    $curl,
    CURLINFO_HTTP_CODE
);

curl_close($curl);

if ($response === false) {
    respond(502, [
        "status" => "error",
        "message" =>
            "Tidak dapat terhubung ke n8n. Pastikan Docker dan n8n menyala."
    ]);
}

$result = json_decode($response, true);

if (!is_array($result)) {
    respond(502, [
        "status" => "error",
        "message" => "Balasan n8n bukan JSON yang valid."
    ]);
}

if ($httpCode === 400) {
    respond(400, [
        "status" => "error",
        "message" => is_string($result["message"] ?? null)
            ? $result["message"]
            : "Jawaban ditolak oleh validasi n8n."
    ]);
}

if (
    $httpCode < 200 ||
    $httpCode >= 300 ||
    ($result["status"] ?? "") !== "success"
) {
    respond(502, [
        "status" => "error",
        "message" =>
            "Perhitungan n8n gagal. Periksa Publish dan tab Executions di n8n."
    ]);
}

/* Pastikan hasil berasal dari proses untuk pengguna ini. */
if (
    ($result["calculated_by"] ?? "") !== "n8n" ||
    ($result["id_user"] ?? null) !== (int) $idUser ||
    ($result["role"] ?? "") !== $role
) {
    respond(502, [
        "status" => "error",
        "message" => "Identitas hasil perhitungan n8n tidak sesuai."
    ]);
}

/* Periksa kelengkapan hasil sebelum menyimpannya. */
function validScore($value)
{
    return (
        (is_int($value) || is_float($value)) &&
        is_finite((float) $value) &&
        $value >= 0 &&
        $value <= 100
    );
}

$total = $result["calculated_total"] ?? null;
$status = $result["health_status"] ?? null;
$scores = $result["scores"] ?? null;

if (
    !validScore($total) ||
    !is_array($scores) ||
    !in_array(
        $status,
        ["Optimal", "Stabil", "Perlu Perhatian"],
        true
    )
) {
    respond(502, [
        "status" => "error",
        "message" => "Hasil perhitungan n8n tidak lengkap."
    ]);
}

foreach (["OV", "LI", "IR", "EP", "OS", "QW"] as $code) {
    if (!validScore($scores[$code] ?? null)) {
        respond(502, [
            "status" => "error",
            "message" => "Skor dimensi dari n8n tidak valid."
        ]);
    }
}

$ov = $scores["OV"];
$li = $scores["LI"];
$ir = $scores["IR"];
$ep = $scores["EP"];
$os = $scores["OS"];
$qw = $scores["QW"];

/* Simpan skor dari n8n menggunakan query berparameter. */
mysqli_report(
    MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT
);

try {
    require __DIR__ . "/config.php";

    $stmt = mysqli_prepare(
        $conn,
        "INSERT INTO asesmen
        (
            id_user, total_score, status,
            ov_score, li_score, ir_score,
            ep_score, os_score, qw_score
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
    );

    mysqli_stmt_bind_param(
        $stmt,
        "idsdddddd",
        $idUser,
        $total,
        $status,
        $ov,
        $li,
        $ir,
        $ep,
        $os,
        $qw
    );

    mysqli_stmt_execute($stmt);

    $assessmentId = mysqli_insert_id($conn);

    mysqli_stmt_close($stmt);
    mysqli_close($conn);
} catch (mysqli_sql_exception $error) {
    respond(500, [
        "status" => "error",
        "message" =>
            "Skor sudah dihitung n8n, tetapi gagal disimpan ke database."
    ]);
}

/* Kirim hasil ke halaman React setelah penyimpanan berhasil. */
respond(200, [
    "status" => "success",
    "message" => "Hasil evaluasi berhasil disimpan.",
    "id_asesmen" => $assessmentId,
    "calculated_total" => $total,
    "health_status" => $status,
    "scores" => $scores,
    "factors" => $result["factors"] ?? [],
    "calculated_by" => "n8n",
    "tanggal_simpan" => date("d F Y, H:i"),
    "n8n_sent" => true
]);