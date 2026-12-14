<?php

header("Content-Type: application/json");

require_once "config.php";


$sql = "DELETE FROM conversion_history";


if ($conn->query($sql)) {

    echo json_encode([
        "success" => true,
        "message" => "History cleared successfully."
    ]);

} else {

    echo json_encode([
        "success" => false,
        "message" => "Unable to clear history."
    ]);

}


$conn->close();

?>