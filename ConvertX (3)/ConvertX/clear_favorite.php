<?php

header("Content-Type: application/json");

require_once "config.php";


$sql = "DELETE FROM favorites";


if ($conn->query($sql)) {

    echo json_encode([
        "success" => true,
        "message" => "Favorites cleared successfully."
    ]);

} else {

    echo json_encode([
        "success" => false,
        "message" => "Unable to clear favorites."
    ]);

}


$conn->close();

?>