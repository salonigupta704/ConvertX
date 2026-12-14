<?php

require_once "config.php";

$type = "length";
$from = "Meter";
$to = "Kilometer";

$stmt = $conn->prepare(
    "INSERT INTO favorites
    (conversion_type, from_unit, to_unit)
    VALUES (?, ?, ?)"
);

$stmt->bind_param(
    "sss",
    $type,
    $from,
    $to
);

if ($stmt->execute()) {

    echo "SUCCESS - Favorite inserted!";

} else {

    echo "ERROR - " . $stmt->error;

}

$stmt->close();
$conn->close();

?>