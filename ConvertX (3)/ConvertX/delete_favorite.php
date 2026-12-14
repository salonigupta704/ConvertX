<?php

header("Content-Type: application/json");

require_once "config.php";

$id = intval($_POST["id"] ?? 0);

if ($id <= 0) {

    echo json_encode([
        "success" => false,
        "message" => "Invalid favorite ID."
    ]);

    exit;
}


$stmt = $conn->prepare(
    "DELETE FROM favorites WHERE id = ?"
);

$stmt->bind_param("i", $id);


if ($stmt->execute()) {

    echo json_encode([
        "success" => true,
        "message" => "Favorite removed successfully."
    ]);

} else {

    echo json_encode([
        "success" => false,
        "message" => "Database error."
    ]);

}


$stmt->close();

$conn->close();

?>