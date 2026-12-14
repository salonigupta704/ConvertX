<?php

header("Content-Type: application/json");

require_once "config.php";

$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    echo json_encode([
        "success" => false,
        "message" => "No data received."
    ]);
    exit;
}

$type = trim($data["type"] ?? "");
$from = trim($data["from"] ?? "");
$to = trim($data["to"] ?? "");

if ($type === "" || $from === "" || $to === "") {

    echo json_encode([
        "success" => false,
        "message" => "Incomplete favorite data."
    ]);

    exit;
}


/* Check database connection */

if ($conn->connect_error) {

    echo json_encode([
        "success" => false,
        "message" => "Database connection failed: " . $conn->connect_error
    ]);

    exit;
}


/* Check whether favorite already exists */

$checkSql = "
    SELECT id
    FROM favorites
    WHERE conversion_type = ?
    AND from_unit = ?
    AND to_unit = ?
";

$checkStmt = $conn->prepare($checkSql);

if (!$checkStmt) {

    echo json_encode([
        "success" => false,
        "message" => "Prepare error: " . $conn->error
    ]);

    exit;
}

$checkStmt->bind_param(
    "sss",
    $type,
    $from,
    $to
);

$checkStmt->execute();

$checkStmt->store_result();


/* Already exists */

if ($checkStmt->num_rows > 0) {

    echo json_encode([
        "success" => true,
        "message" => "Already in Favorites."
    ]);

    $checkStmt->close();
    $conn->close();

    exit;
}

$checkStmt->close();


/* Insert favorite */

$sql = "
    INSERT INTO favorites
    (conversion_type, from_unit, to_unit)
    VALUES (?, ?, ?)
";

$stmt = $conn->prepare($sql);

if (!$stmt) {

    echo json_encode([
        "success" => false,
        "message" => "SQL prepare error: " . $conn->error
    ]);

    exit;
}

$stmt->bind_param(
    "sss",
    $type,
    $from,
    $to
);


if ($stmt->execute()) {

    echo json_encode([
        "success" => true,
        "message" => "Added to Favorites!"
    ]);

} else {

    echo json_encode([
        "success" => false,
        "message" => "MySQL error: " . $stmt->error
    ]);
}


$stmt->close();
$conn->close();

?>