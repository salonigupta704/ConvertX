<?php

header("Content-Type: application/json");

require_once "config.php";


$sql = "SELECT
            id,
            conversion_type,
            from_unit,
            to_unit,
            input_value,
            result_value,
            created_at
        FROM conversion_history
        ORDER BY id DESC
        LIMIT 100";


$result = $conn->query($sql);


$history = [];


if ($result) {

    while ($row = $result->fetch_assoc()) {

        $history[] = $row;

    }

}


echo json_encode([
    "success" => true,
    "data" => $history
]);


$conn->close();

?>