<!DOCTYPE html>
<html lang="en">

<head>

    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

    <title>Favorites - ConvertX</title>

    <link rel="stylesheet"
          href="css/style.css">

    <link rel="manifest" href="manifest.webmanifest">
    <meta name="theme-color" content="#4f46e5">
    <link rel="icon" href="icons/icon-192.png">
    <link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-title" content="ConvertX">
</head>

<body>

<!-- NAVBAR -->

<nav class="navbar">

    <div class="logo">
        Convert<span>X</span>
    </div>

    <div class="nav-links">

        <a href="index.php">Home</a>

        <a href="converter.php">Converter</a>
        <a href="calculators.php">Calculators</a>

        <a href="history.php">History</a>

        <a href="favorites.php"
           class="active">
            Favorites
        </a>

        <a href="about.php">About</a>

        <button
            id="themeBtn"
            class="theme-btn"
            onclick="toggleTheme()">
            🌙
        </button>

    </div>

</nav>


<!-- PAGE -->

<section class="section">

    <div class="section-title">

        <span class="badge">
            ⭐ SAVED CONVERSIONS
        </span>

        <h1>
            My Favorites
        </h1>

        <p>
            Save your frequently used conversions
            and use them again with one click.
        </p>

    </div>


    <!-- STATISTICS -->

    <div class="feature-grid">

        <div class="card stat-card">

            <div class="feature-icon">
                ⭐
            </div>

            <h3 id="totalFavorites">
                0
            </h3>

            <p>
                Saved Favorites
            </p>

        </div>


        <div class="card stat-card">

            <div class="feature-icon">
                🔄
            </div>

            <h3>
                One Click
            </h3>

            <p>
                Use Again
            </p>

        </div>


        <div class="card stat-card">

            <div class="feature-icon">
                🗄️
            </div>

            <h3>
                MySQL
            </h3>

            <p>
                Database Storage
            </p>

        </div>

    </div>


    <!-- SEARCH + CLEAR -->

    <div class="favorite-toolbar">

        <input
            type="text"
            id="favoriteSearch"
            placeholder="🔎 Search favorites...">

        <button
            class="btn btn-secondary"
            onclick="clearFavorites()">

            🗑️ Clear All

        </button>

    </div>


    <!-- FAVORITES -->

    <div
        id="favoritesContainer"
        class="favorites-container">

        <div class="loading">
            Loading favorites...
        </div>

    </div>

</section>


<!-- FOOTER -->

<footer>

    <p>
        © 2026 ConvertX — Smart Unit & Currency Converter
    </p>

</footer>


<script src="js/favorites.js"></script>
<script src="js/theme.js"></script>

<script src="js/i18n.js"></script>
<script src="js/motion.js"></script>
<script src="js/pwa.js"></script>
</body>

</html>