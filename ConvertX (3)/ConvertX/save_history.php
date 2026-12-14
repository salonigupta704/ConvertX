<?php
header("Content-Type: application/json");
require_once "config.php";

$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    echo json_encode(["success" => false, "message" => "No data received."]);
    exit;
}

$type   = trim($data["type"] ?? "");
$from   = trim($data["from"] ?? "");
$to     = trim($data["to"] ?? "");
$input  = floatval($data["input"] ?? 0);
$result = floatval($data["result"] ?? 0);

// === "" instead of empty(): empty("0") is true
if ($type === "" || $from === "" || $to === "") {
    echo json_encode(["success" => false, "message" => "Incomplete conversion data."]);
    exit;
}

$stmt = $conn->prepare(
    "INSERT INTO conversion_history
     (conversion_type, from_unit, to_unit, input_value, result_value)
     VALUES (?, ?, ?, ?, ?)"
);

if (!$stmt) {
    echo json_encode(["success" => false, "message" => "Prepare error: " . $conn->error]);
    exit;
}

$stmt->bind_param("sssdd", $type, $from, $to, $input, $result);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Conversion saved successfully."]);
} else {
    echo json_encode(["success" => false, "message" => "Failed to save: " . $stmt->error]);
}

$stmt->close();
$conn->close();
