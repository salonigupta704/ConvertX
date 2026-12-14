<?php
// Every file that includes this one is an API endpoint that answers in JSON,
// so a connection failure must also be JSON (a plain die() text breaks the JS).
mysqli_report(MYSQLI_REPORT_OFF);

$host     = "127.0.0.1";
$user     = "root";
$password = "";
$database = "convertx_db";
$port     = 3307;   // XAMPP default is 3306. Keep 3307 ONLY if your MySQL really runs on it.

$conn = @new mysqli($host, $user, $password, $database, $port);

if ($conn->connect_error) {
    header("Content-Type: application/json");
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Database connection failed: " . $conn->connect_error
    ]);
    exit;
}

$conn->set_charset("utf8mb4");
