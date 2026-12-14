<?php

header("Content-Type: application/json");

require_once "config.php";

$sql = "SELECT
            id,
            conversion_type,
            from_unit,
            to_unit,
            created_at
        FROM favorites
        ORDER BY id DESC";

$result = $conn->query($sql);

$favorites = [];

if ($result) {
    while ($row = $result->fetch_assoc()) {
        $favorites[] = $row;
    }

    echo json_encode([
        "success" => true,
        "data" => $favorites
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Unable to retrieve favorites.",
        "error" => $conn->error
    ]);
}

$conn->close();
